import { useRef } from 'react';
import { materials } from '../data/content';
import { gsap, MQ, paletteSources, useGSAP } from '../lib/motion';

export default function Senses() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const items = q<HTMLElement>('.mat');
        const swatches = q<HTMLElement>('.mat-swatch');

        items.forEach((item, i) => {
          if (i === 0) return;
          gsap.set(item.querySelectorAll('.mat-line'), { yPercent: 130, y: 0 });
          gsap.set(item.querySelectorAll('.mat-meta'), { autoAlpha: 0 });
          gsap.set(swatches[i], { autoAlpha: 0 });
        });

        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: 'top top', end: `+=${materials.length * 90}%`, pin: true, scrub: true },
        });

        materials.forEach((_, i) => {
          const t = i;
          if (i > 0) {
            const prev = items[i - 1];
            tl.to(prev.querySelectorAll('.mat-line'), { yPercent: -130, duration: 0.35, ease: 'power2.in', stagger: 0.04 }, t - 0.25)
              .to(prev.querySelectorAll('.mat-meta'), { autoAlpha: 0, duration: 0.2 }, t - 0.25)
              .to(swatches[i - 1], { scale: 0.6, autoAlpha: 0, rotation: '+=40', duration: 0.35, ease: 'power2.in' }, t - 0.25)
              .fromTo(items[i].querySelectorAll('.mat-line'), { yPercent: 130, y: 0 }, { yPercent: 0, duration: 0.4, ease: 'power2.out', stagger: 0.05 }, t)
              .fromTo(items[i].querySelectorAll('.mat-meta'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out', stagger: 0.05 }, t + 0.1)
              .fromTo(swatches[i], { scale: 1.35, autoAlpha: 0, rotation: -30 }, { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.45, ease: 'power2.out' }, t);
          }
          // Slow turn of the cut face while the material holds the screen.
          tl.to(swatches[i], { rotation: '+=22', duration: 0.75 }, t + 0.2);
        });

        // Palette shifts at each material change (times t-0.2 → t+0.2 of the timeline).
        const source = () => {
          const st = tl.scrollTrigger!;
          const toPx = (time: number) => st.start + (time / tl.duration()) * (st.end - st.start);
          return materials.slice(1).map((m, k) => ({ a: toPx(k + 0.8), b: toPx(k + 1.2), to: m.palette }));
        };
        paletteSources.add(source);
        return () => {
          paletteSources.delete(source);
        };
      });

      // Without motion the materials are a plain list: shift palette as each one arrives.
      mm.add(MQ.reduce, () => {
        const items = gsap.utils.toArray<HTMLElement>('.mat', root.current);
        const source = () =>
          items.slice(1).map((item, k) => {
            const top = item.getBoundingClientRect().top + window.scrollY;
            return { a: top - window.innerHeight * 0.6, b: top - window.innerHeight * 0.3, to: materials[k + 1].palette };
          });
        paletteSources.add(source);
        return () => {
          paletteSources.delete(source);
        };
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="matieres"
      data-palette={materials[0].palette}
      data-palette-exit={materials[materials.length - 1].palette}
      aria-labelledby="mat-title"
      className="relative px-gutter motion-safe:h-svh motion-safe:min-h-[600px] motion-safe:overflow-hidden"
    >
      <h2 id="mat-title" className="absolute top-24 left-[var(--gutter)] z-10 max-w-[22ch] text-base font-sans font-normal md:top-28 motion-reduce:static motion-reduce:pt-24">
        Quatre matières, à reconnaître les yeux fermés.
      </h2>

      {materials.map((m) => (
        <article
          key={m.name}
          className="mat grid h-full grid-cols-1 items-center gap-6 pt-36 pb-12 md:grid-cols-12 md:gap-10 md:pt-24 motion-safe:absolute motion-safe:inset-0 motion-safe:px-gutter motion-reduce:py-12"
          aria-label={m.name}
        >
          <div className="md:col-span-7">
            <h3 className="serif-display text-[clamp(3.5rem,11vw,10.5rem)]">
              {m.name.split(' ').map((w) => (
                <span key={w} className="block overflow-hidden pb-[0.06em]">
                  <span className="mat-line block">
                    {w}
                  </span>
                </span>
              ))}
            </h3>
            <dl className="mt-8 grid max-w-[40rem] grid-cols-3 gap-4 text-sm md:mt-12 md:text-base">
              {[
                ['Toucher', m.touch],
                ['Parfum', m.scent],
                ['Pour', m.forWho],
              ].map(([k, v]) => (
                <div key={k} className="mat-meta border-t border-line pt-3">
                  <dt className="opacity-70">{k}</dt>
                  <dd className="mt-1 font-serif text-lg leading-snug md:text-xl">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative row-start-1 grid place-items-center md:col-span-5 md:row-start-auto">
            <div
              className="mat-swatch relative aspect-square w-[min(62vw,34vh)] rounded-full md:w-[min(34vw,56vh)]"
              style={{
                background: `radial-gradient(circle at 34% 30%, ${m.swatch[0]}, ${m.swatch[1]} 78%)`,
                boxShadow: `inset 0 0 0 10px color-mix(in oklab, ${m.swatch[1]} 70%, black), 0 40px 60px -40px rgb(0 0 0 / .45)`,
              }}
            >
              <div className="grain absolute inset-0 rounded-full" />
              <div className="absolute inset-[18%] rounded-full border border-white/25" />
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
