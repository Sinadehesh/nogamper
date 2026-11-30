import { Ask } from "@/components/Ask";
import { DONATE_URL, home } from "@/lib/content";

/** The owner's photograph (public/), 640 by 640 as it was given. */
const PHOTO = { src: "/sina-dehesh.jpg", width: 640, height: 640 };

/**
 * Who made this and why, set large: the owner's photograph beside their own
 * story, and their other work as cards. Comes straight after the stop-gambling
 * messages, so the reason for the site follows its argument.
 */
export function About() {
  const about = home.about;
  return (
    <section className="section lp-me" id="about" aria-labelledby="about-h">
      <div className="wrap lp-me__grid">
        <img
          className="lp-me__photo"
          src={PHOTO.src}
          width={PHOTO.width}
          height={PHOTO.height}
          alt={about.photoAlt}
          loading="lazy"
          decoding="async"
        />
        <div className="lp-me__words">
          <p className="t-label lp-me__kicker">{about.title}</p>
          <h2 id="about-h" className="lp-me__name">
            {about.name}
          </h2>
          {about.body.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="lp-me__p">
              {paragraph}
            </p>
          ))}
          <p className="lp-me__guide">
            <a className="link" href={about.readGuideHref}>
              {about.readGuide}
            </a>
          </p>
          <p className="lp-me__more-title">{about.linksIntro}</p>
          <ul className="lp-me__links">
            {about.links.map((link) => (
              <li key={link.href}>
                <a className="lp-me__link" href={link.href} rel="noopener noreferrer">
                  <span className="lp-me__link-name">{link.label}</span>
                  <span className="lp-me__link-note">{link.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** "Do you like what we do?": tell others, and buy me a coffee. A band of its own. */
export function AskBand() {
  return (
    <section className="section lp-askband" id="ask">
      <div className="wrap lp-askband__inner">
        <Ask donateUrl={DONATE_URL} />
      </div>
    </section>
  );
}
