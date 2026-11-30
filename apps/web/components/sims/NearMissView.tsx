import type { CSSProperties, Ref } from "react";

import { Figure } from "@/components/viz/Figure";
import { home } from "@/lib/content";
import { count, money, spinField, type SpinKind } from "@/lib/sims";

import { Arrow, cx, Figures, Table } from "./parts";

/**
 * A near miss is a loss: the 60 spins of the cited study as a field of
 * marks (where the symbol stopped, against the line), what each kind paid,
 * and how the study's volunteers answered a near miss compared with a clear
 * miss. Nothing spins. A reader can point at a spin or pick out one kind.
 */

const brain = home.brain;
const n = brain.sims.nearMiss;

export const KINDS: SpinKind[] = ["win", "nearMiss", "miss"];
export const TOTAL = n.spins.win + n.spins.nearMiss + n.spins.miss;
/** One fixed order for the study's spins. */
export const FIELD = spinField(n.spins, 7);

const paid = (kind: SpinKind) => (kind === "win" ? money(n.winPays, "£") : n.nothing);
const at = (steps: number, side: number) => ({ "--sm-at": steps * side }) as CSSProperties;

export function NearMissView({
  kind,
  pointed,
  onKind,
  onPoint,
  picRef,
  motion,
}: {
  /** The kind picked out, or null for all three. */
  kind: SpinKind | null;
  /** The spin a reader is pointing at. */
  pointed: number | null;
  onKind?: (kind: SpinKind) => void;
  onPoint?: (index: number | null) => void;
  picRef?: Ref<HTMLDivElement>;
  motion?: "armed" | "seen";
}) {
  const total = count(TOTAL);
  const shares = n.shares(count(n.spins.win), count(n.spins.nearMiss), count(n.spins.miss), total);
  const spin = pointed === null ? undefined : FIELD[pointed];
  const readout =
    spin && pointed !== null
      ? n.cellPaid(n.cell(pointed + 1, n.legend[spin.kind]), paid(spin.kind))
      : kind
        ? n.kind(count(n.spins[kind]), total, n.plural[kind], paid(kind))
        : shares;

  return (
    <div className="sm-view">
      <div className="sm-main">
        <div className="sm-result">
          <p className="sm-hero">
            <Figure text={money(0, "£")} />
          </p>
          <p className="sm-lead">{n.pays}</p>
        </div>
      </div>

      <div className="sm-side">
        <div className="sm-after">
          <p className="sm-label">{n.after}</p>
          <ul className="sm-resp">
            {n.responses.map((response) => (
              <li key={response.what} className="sm-resp__row">
                <span className="sm-resp__what">{response.what}</span>
                <span className="sm-resp__val">
                  <Arrow up={response.direction === "up"} />
                  {response.result}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div ref={picRef} className={cx("sm-pic", motion && `is-${motion}`)}>
        <p className="sm-text">{n.intro(count(n.volunteers), total)}</p>
        <div
          className="sm-field"
          role="img"
          aria-label={`${shares} ${n.pays}`}
          data-kind={kind ?? undefined}
          data-live={onKind ? "" : undefined}
          onPointerLeave={onPoint ? () => onPoint(null) : undefined}
        >
          {FIELD.map((each, index) => (
            <span
              key={index}
              className={cx("sm-cell", `sm-cell--${each.kind}`)}
              data-point={index === pointed || undefined}
              style={{ ...at(each.steps, each.side), "--i": index } as CSSProperties}
              onPointerEnter={onPoint ? () => onPoint(index) : undefined}
              onClick={onKind ? () => onKind(each.kind) : undefined}
            />
          ))}
        </div>
        <div className="sm-kinds">
          {KINDS.map((each) => {
            const body = (
              <>
                <span className={cx("sm-cell", "sm-kind__mark", `sm-cell--${each}`)} style={at(each === "win" ? 0 : each === "nearMiss" ? 1 : 2, 1)} />
                <span className="sm-kind__name">{n.legend[each]}</span>{" "}
                <span className="sm-kind__where">{n.where[each]}</span>{" "}
                <span className="sm-kind__n">{n.of(count(n.spins[each]), total)}</span>
              </>
            );
            return onKind ? (
              <button key={each} type="button" className="sm-kind" aria-pressed={kind === each} onClick={() => onKind(each)}>
                {body}
              </button>
            ) : (
              <div key={each} className="sm-kind" data-on={kind === each}>
                {body}
              </div>
            );
          })}
        </div>
        <p className="sm-readout" aria-live="polite">
          {readout}
        </p>
      </div>

      <div className="sm-more">
        <p className="sm-small">{n.ratingsNote}</p>
        <p className="sm-text">{n.machines}</p>
        <p className="sm-text">{n.debate}</p>
        <div className="sm-more__item">
          <p className="sm-small">{brain.simplified}</p>
          <a className="sm-link sm-link--row" href={brain.guideHref}>
            {brain.guideCta}
          </a>
        </div>
        <Figures>
          <Table
            caption={brain.figuresCaption(n.title)}
            head={[n.table.outcome, n.table.where, n.table.spins(total), n.table.paid]}
            rows={KINDS.map((each) => [n.legend[each], n.where[each], count(n.spins[each]), paid(each)])}
          />
          <Table
            caption={n.after}
            head={[n.table.measure, n.table.direction, n.table.reported]}
            rows={n.responses.map((response) => [response.what, response.result, response.reported])}
          />
        </Figures>
      </div>
    </div>
  );
}
