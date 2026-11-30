import { home } from "@/lib/content";

/** The site's words, each with its plain meaning and an example. */
export function Terms() {
  const terms = home.terms;
  return (
    <section className="section lp-terms" id="terms" aria-labelledby="terms-h">
      <div className="wrap">
        <h2 id="terms-h" className="lp-terms__title">
          {terms.title}
        </h2>
        <p className="lp-terms__lede">{terms.lede}</p>
        <dl className="lp-terms__grid">
          {terms.items.map((item) => (
            <div key={item.term} className="lp-terms__item">
              <dt className="lp-terms__term">{item.term}</dt>
              <dd className="lp-terms__meaning">{item.meaning}</dd>
              <dd className="lp-terms__example">{item.example}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
