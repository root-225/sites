import { useRef } from 'react';
import { ingredients } from '../data/content';
import { gsap, MQ, useGSAP } from '../lib/motion';
import { LavenderPlate, OlivePlate, SheaPlate } from './Illustrations';

const plates = { olive: OlivePlate, lavande: LavenderPlate, karite: SheaPlate };
const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

export default function Ingredients() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const windows = q<HTMLElement>('.ing-window');
        const zooms = q<HTMLElement>('.ing-zoom');
        const texts = q<HTMLElement>('.ing-text');
        const figures = q<HTMLElement>('.ing-figure');
        const bars = q<HTMLElement>('.ing-bar');

        // First plate is uncovered on the way in, before the pin.
        gsap.fromTo(
          q('.ing-curtain'),
          { scaleY: 1 },
          { scaleY: 0, ease: 'power1.inOut', scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 10%', scrub: true } },
        );

        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: 'top top', end: '+=320%', pin: true, scrub: true },
        });

        ingredients.forEach((ing, i) => {
          const t = i;
          const counter = { v: 0 };
          if (i > 0) {
            tl.fromTo(windows[i], { yPercent: 102 }, { yPercent: 0, duration: 0.45, ease: 'power2.inOut' }, t)
              .to(windows[i - 1], { yPercent: -18, autoAlpha: 0.2, duration: 0.45, ease: 'power2.inOut' }, t)
              .to(texts[i - 1], { autoAlpha: 0, y: -36, duration: 0.22, ease: 'power1.in' }, t)
              .fromTo(texts[i], { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }, t + 0.2)
              .fromTo(zooms[i], { scale: 1.3 }, { scale: 1, duration: 0.45, ease: 'power2.out' }, t);
          }
          // Slow push toward the detail: the "macro" moment.
          tl.to(zooms[i], { scale: 2.05, duration: 0.55, ease: 'power1.in' }, t + 0.45)
            .fromTo(counter, { v: 0 }, {
              v: ing.figure,
              duration: 0.45,
              ease: 'power2.out',
              onUpdate: () => {
                figures[i].textContent = fmt(counter.v);
              },
            }, t + 0.12)
            .fromTo(bars[i], { scaleX: 0 }, { scaleX: 1, duration: 1 }, t);
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="ingredients"
      data-palette="lait"
      aria-labelledby="ing-title"
      className="relative px-gutter motion-safe:h-svh motion-safe:min-h-[600px] motion-safe:overflow-hidden"
    >
      <div className="grid h-full grid-cols-1 gap-x-12 md:grid-cols-12">
        <div className="relative flex flex-col pt-24 md:col-span-5 md:pt-28 md:pb-16">
          <h2 id="ing-title" className="font-serif text-3xl leading-[1.02] tracking-[-0.02em] md:text-4xl">
            Trois ingrédients, rien de plus.
          </h2>

          <ol className="mt-6 flex gap-3 text-sm" aria-label="Ingrédients">
            {ingredients.map((ing) => (
              <li key={ing.id} className="flex-1">
                <span>{ing.name}</span>
                <span className="mt-2 block h-[2px] overflow-hidden bg-line">
                  <span className="ing-bar block h-full origin-left bg-ink motion-reduce:scale-x-100" />
                </span>
              </li>
            ))}
          </ol>

          <div className="relative mt-8 flex-1 motion-reduce:hidden md:mt-auto">
            {ingredients.map((ing, i) => (
              <IngText key={ing.id} i={i} />
            ))}
          </div>
        </div>

        <div className="relative pb-6 md:col-span-7 md:py-24 motion-reduce:hidden max-md:absolute max-md:inset-x-[var(--gutter)] max-md:top-[12.5rem] max-md:h-[34svh]">
          <div className="relative h-full overflow-hidden rounded-[2.5rem] md:rounded-[3.5rem]">
            {ingredients.map((ing) => {
              const Plate = plates[ing.id];
              return (
                <div
                  key={ing.id}
                  className="ing-window absolute inset-0 overflow-hidden"
                  style={{ background: ing.tint }}
                >
                  <div className="ing-zoom absolute inset-0 grid place-items-center p-[6%]" style={{ transformOrigin: ing.origin }}>
                    <Plate />
                  </div>
                  <div className="grain absolute inset-0" />
                </div>
              );
            })}
            <div className="ing-curtain absolute inset-0 origin-top bg-paper" />
          </div>
        </div>

        {/* Reduced motion: the same content, laid out as a plain list. */}
        <div className="hidden motion-reduce:block md:col-span-12">
          {ingredients.map((ing, i) => {
            const Plate = plates[ing.id];
            return (
              <div key={ing.id} className="grid gap-8 py-12 md:grid-cols-12">
                <div className="aspect-square overflow-hidden rounded-[3rem] md:col-span-5" style={{ background: ing.tint }}>
                  <Plate />
                </div>
                <div className="md:col-span-6 md:col-start-7 md:self-center">
                  <IngText i={i} still />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function IngText({ i, still = false }: { i: number; still?: boolean }) {
  const ing = ingredients[i];
  return (
    <article
      className={still ? '' : 'ing-text absolute inset-x-0 bottom-0 max-md:bottom-auto max-md:top-[calc(34svh+1rem)]'}
      style={!still && i > 0 ? { opacity: 0, visibility: 'hidden' } : undefined}
      aria-label={ing.name}
    >
      <p className="flex items-baseline gap-2 font-serif">
        <span className={`${still ? '' : 'ing-figure'} tnum text-[clamp(3.75rem,11vw,9.5rem)] leading-[0.85] tracking-[-0.04em]`}>
          {still ? ing.figure.toLocaleString('fr-FR') : 0}
        </span>
        <span className="text-2xl md:text-3xl">{ing.unit}</span>
      </p>
      <p className="mt-2 max-w-[30ch] text-base">{ing.figureLabel}</p>
      <h3 className="mt-3 text-xl md:mt-10 md:text-2xl">{ing.name}</h3>
      <p className="mt-1 max-w-[46ch] font-serif text-base leading-[1.45] opacity-90 md:mt-2 md:text-lg">{ing.text}</p>
      <ul className="mt-4 hidden flex-wrap gap-2 text-sm sm:flex">
        {ing.facts.map((f) => (
          <li key={f} className="rounded-full px-3 py-1 shadow-[inset_0_0_0_1px_var(--line)]">
            {f}
          </li>
        ))}
      </ul>
    </article>
  );
}
