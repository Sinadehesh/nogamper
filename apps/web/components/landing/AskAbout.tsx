import { Ask } from "@/components/Ask";
import { DONATE_URL, home } from "@/lib/content";

/** The owner's photograph (public/), 640 by 640 as it was given. */
const PHOTO = { src: "/sina-dehesh.jpg", width: 640, height: 640 };

/**
 * "Do you like what we do?", and who is asking. The ask (the placements
 * builder's component, its full variant, set on the page's ground with this
 * section's heading) on the left: tell others, and buy me a coffee where
 * donations are open. On the right the person the coffee is for: the owner's
 * photograph, their own words in the first person, and their other work.
 * Inside the page, never a pop-up.
 */
export function AskAbout() {
  const about = home.about;
  return (
    <section className="section lp-ask" id="ask">
      <div className="wrap grid grid--top lp-ask__grid">
        <div className="span-5 lp-ask__ask">
          <Ask donateUrl={DONATE_URL} />
        </div>
        <article className="span-6 start-7 card lp-about" aria-labelledby="about-h">
          {/* A plain image: one small file, far down the page, asked for only
              when a reader gets near it. */}
          <img
            className="lp-about__photo"
            src={PHOTO.src}
            width={PHOTO.width}
            height={PHOTO.height}
            alt={about.photoAlt}
            loading="lazy"
            decoding="async"
          />
          <div className="lp-about__words">
            <h3 id="about-h">{about.title}</h3>
            {about.body.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
          <div className="lp-about__more">
            <h4 className="t-label">{about.linksTitle}</h4>
            <ul className="lp-about__links">
              {about.links.map((link) => (
                <li key={link.href}>
                  <a className="lp-about__link" href={link.href} rel="noopener noreferrer">
                    <span className="lp-about__name">{link.label}</span>
                    <span className="lp-about__what">{link.note}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </section>
  );
}
