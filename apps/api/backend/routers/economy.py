"""Player-facing economy: the free daily top-up and the leaderboard."""

from __future__ import annotations

import hashlib
import hmac
from typing import Annotated

from fastapi import APIRouter, Depends, Query

from .. import db
from ..config import Settings, get_settings
from ..schemas import (
    ClaimResponse,
    ErrorResponse,
    LeaderboardPage,
    LeaderboardRow,
    Money,
    StandingsPage,
)
from ..security.dependencies import CurrentUser
from ..services import economy

_CODE_LENGTH = 4

router = APIRouter(prefix="/v1/economy", tags=["economy"])


@router.post(
    "/claim",
    response_model=ClaimResponse,
    responses={409: {"model": ErrorResponse}, 403: {"model": ErrorResponse}},
    summary="Claim today's free top-up",
)
async def claim(
    user: CurrentUser,
    settings: Annotated[Settings, Depends(get_settings)],
) -> ClaimResponse:
    async with db.transaction() as conn:
        result = await economy.claim_daily_topup(conn, user_id=user["id"], settings=settings)

    return ClaimResponse(
        claim_date=result.claim_date.isoformat(),
        amount=Money.of(result.amount_minor),
        balance=Money.of(result.balance_after_minor),
        next_claim_at=result.next_claim_at,
    )


_LEADERBOARD = """
SELECT e.rank, e.user_id, e.slips_settled, e.slips_won, e.total_staked,
       e.total_returned, e.net_profit, e.best_odds, e.score,
       u.first_name
  FROM leaderboard_entries e
  JOIN users u ON u.id = e.user_id
 WHERE e.season_id = $1 AND e.rank IS NOT NULL
 ORDER BY e.rank
 LIMIT $2
"""

_RANKED = "SELECT count(*) FROM leaderboard_entries WHERE season_id = $1 AND rank IS NOT NULL"


def _display_name(first_name: str | None, user_id: object, season: str, settings: Settings) -> str:
    """A label for the leaderboard that never carries the player's own name.

    An initial, then a short code: "S \u00b7 4F2A". The initial alone tells a
    reader nothing, because three players called Sam are three rows of "S.".
    The code is what tells them apart, and it is made so that it cannot be
    used to find anybody. It is a keyed hash of the player and the season:
    the key is the server's own secret, so nobody can compute the code of a
    player they know, and the season is part of the input, so the same
    player has a different code next month and a code cannot be followed
    from one table to another.

    Whoever reaches rank 1 is the most-viewed row on this page, and a display
    name is free text a stranger typed, so it is never printed here: not the
    name, not the address. A player finds themselves by `is_me`, not by
    reading their label.
    """
    initial = (first_name or "?").strip()[:1].upper() or "?"
    key = (settings.jwt_secret or "standings").encode()
    digest = hmac.new(key, f"standings:{season}:{user_id}".encode(), hashlib.sha256).hexdigest()
    return f"{initial} \u00b7 {digest[:_CODE_LENGTH].upper()}"


def _to_row(row, *, season: str, settings: Settings, me: object | None = None) -> LeaderboardRow:
    return LeaderboardRow(
        rank=row["rank"],
        player=_display_name(row["first_name"], row["user_id"], season, settings),
        slips_settled=row["slips_settled"],
        slips_won=row["slips_won"],
        total_staked=Money.of(row["total_staked"]),
        net_profit=Money.of(row["net_profit"]),
        best_odds=str(row["best_odds"]) if row["best_odds"] is not None else None,
        is_me=me is not None and row["user_id"] == me,
    )


@router.get(
    "/standings",
    response_model=StandingsPage,
    summary="This season's standings, for anybody",
)
async def standings(
    settings: Annotated[Settings, Depends(get_settings)],
    limit: Annotated[int, Query(ge=1, le=50)] = 10,
) -> StandingsPage:
    """Read-only and public, like the question routes: no account, nothing
    written, and no row marked as anybody's. A month nobody has settled
    anything in has no season row yet; it is described from the calendar
    instead of being created by a visitor's page view."""
    code, _start, end = economy.season_bounds(settings, economy.economy_date(settings))
    async with db.acquire() as conn:
        season = await conn.fetchrow(
            "SELECT id, code, ends_at FROM leaderboard_seasons WHERE code = $1", code
        )
        rows = []
        ranked = 0
        if season is not None:
            rows = await conn.fetch(_LEADERBOARD, season["id"], limit)
            ranked = await conn.fetchval(_RANKED, season["id"])

    return StandingsPage(
        season=code,
        ends_at=season["ends_at"] if season is not None else end,
        min_volume_to_rank=Money.of(settings.leaderboard_min_volume_minor),
        ranked_players=ranked,
        rows=[_to_row(row, season=code, settings=settings) for row in rows],
    )


@router.get(
    "/leaderboard",
    response_model=LeaderboardPage,
    summary="This season's standings, with the reader's own row",
)
async def leaderboard(
    user: CurrentUser,
    settings: Annotated[Settings, Depends(get_settings)],
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
) -> LeaderboardPage:
    async with db.acquire() as conn:
        season = await economy.ensure_current_season(conn, settings)
        rows = await conn.fetch(_LEADERBOARD, season["id"], limit)
        ranked = await conn.fetchval(_RANKED, season["id"])
        mine = await conn.fetchrow(
            "SELECT e.rank, e.user_id, e.slips_settled, e.slips_won, e.total_staked,"
            "       e.net_profit, e.best_odds, u.first_name"
            "  FROM leaderboard_entries e JOIN users u ON u.id = e.user_id"
            " WHERE e.season_id = $1 AND e.user_id = $2",
            season["id"],
            user["id"],
        )

    code = season["code"]
    return LeaderboardPage(
        season=code,
        ends_at=season["ends_at"],
        min_volume_to_rank=Money.of(settings.leaderboard_min_volume_minor),
        ranked_players=ranked,
        rows=[_to_row(row, season=code, settings=settings, me=user["id"]) for row in rows],
        me=_to_row(mine, season=code, settings=settings, me=user["id"]) if mine else None,
        my_rank=mine["rank"] if mine else None,
        my_net_profit=Money.of(mine["net_profit"]) if mine else Money.of(0),
        my_total_staked=Money.of(mine["total_staked"]) if mine else Money.of(0),
    )
