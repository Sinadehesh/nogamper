"use client";

import { useEffect, useId, useState } from "react";

import "@/components/ask.css";
import { home } from "@/lib/content";

/**
 * "Do you like what we do?": tell others, and buy me a coffee. It sits inside
 * the page, never as a pop-up and never over anything.
 *
 * How to use it:
 *
 *   <Ask donateUrl={DONATE_URL} />                       the front page's section
 *   <Ask variant="compact" donateUrl={DONATE_URL} path={`/articles/${slug}`} />
 *                                                        the end of a guide, after a prediction
 *
 * `donateUrl` is `DONATE_URL` from lib/content.ts, read where the page is
 * built (a server page, or a server page passing it down), because the
 * browser never sees the environment. Empty or missing, there is no coffee
 * button and the ask is the share alone. `path` is what a share carries (the
 * site's address by default, a guide's own address at its end).
 *
 * The share button is the browser's own share sheet where there is one, and
 * "Copy the link" where there is not. What it did is said in words beside it
 * and announced to a screen reader (a polite live region).
 */
export function Ask({
  variant = "full",
  donateUrl = "",
  path = "/",
  headingLevel = 2,
}: {
  variant?: "full" | "compact";
  donateUrl?: string;
  path?: string;
  /** The full variant's heading. The front page's sections are h2. */
  headingLevel?: 2 | 3;
}) {
  const ask = home.ask;
  const titleId = useId();
  // Until the browser is known, the label is the share's: it is the common
  // case on a phone, and a link is copied the same way where there is no sheet.
  const [canShare, setCanShare] = useState<boolean | null>(null);
  const [status, setStatus] = useState("");
  const donations = donateUrl !== "";

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  async function copyLink(address: string) {
    try {
      await navigator.clipboard.writeText(address);
      setStatus(ask.copied);
    } catch {
      setStatus(ask.copyFailed);
    }
  }

  async function onShare() {
    const address = new URL(path, window.location.origin).toString();
    if (canShare) {
      try {
        await navigator.share({ title: ask.shareTitle, text: ask.shareText, url: address });
        setStatus(ask.shared);
      } catch (error) {
        // Closing the share sheet is not an error and says nothing.
        if (!(error instanceof DOMException && error.name === "AbortError")) await copyLink(address);
      }
      return;
    }
    await copyLink(address);
  }

  const shareButton = (
    <button type="button" className="btn btn--secondary" onClick={onShare}>
      {canShare === false ? ask.copy : ask.share}
    </button>
  );
  const coffee = donations ? (
    <a
      href={donateUrl}
      className={variant === "full" ? "btn btn--primary" : "btn btn--secondary"}
      rel="noopener noreferrer"
      target="_blank"
    >
      {ask.donate}
    </a>
  ) : null;
  const live = (
    <p className="ask__status" role="status" aria-live="polite">
      {status}
    </p>
  );

  if (variant === "compact") {
    return (
      <section className="ask ask--compact" aria-label={ask.title}>
        <p className="ask__line">{donations ? ask.compactLine : ask.compactLineShareOnly}</p>
        <div className="ask__actions">
          {shareButton}
          {coffee}
        </div>
        {live}
      </section>
    );
  }

  const Heading = headingLevel === 3 ? "h3" : "h2";
  return (
    <section className="ask" aria-labelledby={titleId}>
      <Heading id={titleId} className="ask__title">
        {ask.title}
      </Heading>
      <p className="ask__body">{ask.body}</p>
      <ul className="ask__reasons">
        {ask.reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
      {donations ? <p className="ask__lead">{ask.donateLead}</p> : null}
      <div className="ask__actions">
        {coffee}
        {shareButton}
      </div>
      {live}
      {donations ? <p className="ask__fine">{ask.donateNote}</p> : null}
    </section>
  );
}
