import { useRef } from 'react';
import { testimonials } from '../data/content';
import { gsap, MQ, useGSAP } from '../lib/motion';

export default function Testimonials() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>('.quote', root.current).forEach((quote) => {
          const st = { trigger: quote, start: 'top 82%', end: 'bottom 52%', scrub: true };
          gsap.fromTo(quote.querySelectorAll('.w'), { opacity: 0.13 }, { opacity: 1, stagger: 0.12, ease: 'none', scrollTrigger: st });
          gsap.fromTo(
            quote.querySelector('figcaption'),
            { autoAlpha: 0, x: -16 },
            { autoAlpha: 1, x: 0, ease: 'power1.out', scrollTrigger: { trigger: quote, start: 'bottom 70%', end: 'bottom 52%', scrub: true } },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="avis" data-palette="lait" aria-labelledby="avis-title" className="px-gutter py-28 md:py-40">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-3">
          <h2 id="avis-title" className="text-base font-sans font-normal md:sticky md:top-28">
            Ce qu'en disent les gens qui s'en servent tous les jours.
          </h2>
        </div>
        <div className="flex flex-col gap-24 md:col-span-9 md:gap-36">
          {testimonials.map((t) => (
            <figure key={t.name} className="quote">
              <blockquote className="font-serif text-[clamp(1.75rem,4.2vw,3.75rem)] leading-[1.12] tracking-[-0.015em]">
                <p>
                  {t.quote.split(' ').map((w, i) => (
                    <span key={i} className="w">
                      {w}{' '}
                    </span>
                  ))}
                </p>
              </blockquote>
              <figcaption className="mt-6 text-base">
                {t.name}, <span className="opacity-70">{t.place}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
