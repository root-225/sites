import { useRef } from 'react';
import { euro, products } from '../data/content';
import { useCart } from '../lib/cart';
import { gsap, MQ, useGSAP } from '../lib/motion';
import SoapBar from './SoapBar';

// Where each card starts before the scroll gathers them into the grid.
const SCATTER = [
  { x: -38, y: 60, r: -14 },
  { x: 6, y: 95, r: 9 },
  { x: 44, y: 40, r: 16 },
  { x: -30, y: 120, r: 11 },
  { x: 12, y: 150, r: -8 },
  { x: 36, y: 110, r: -18 },
];

export default function Products() {
  const root = useRef<HTMLElement>(null);
  const { add } = useCart();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);

      mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
        const cards = q<HTMLElement>('.card');
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: 'top top', end: '+=150%', pin: true, scrub: true },
        });
        tl.fromTo(
          cards,
          {
            xPercent: (i: number) => SCATTER[i].x * 2.2,
            yPercent: (i: number) => SCATTER[i].y,
            rotation: (i: number) => SCATTER[i].r,
            scale: 0.82,
            autoAlpha: 0,
          },
          { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, autoAlpha: 1, ease: 'power2.out', duration: 0.7, stagger: 0.06 },
          0,
        ).fromTo(q('.card-bar'), { rotation: (i: number) => SCATTER[i].r * 1.6 }, { rotation: 0, ease: 'power2.out', duration: 0.8, stagger: 0.06 }, 0);
        // Head copy drifts up slower than the cards: depth.
        tl.fromTo(q('.prod-head'), { yPercent: 40 }, { yPercent: 0, duration: 1 }, 0);
        // Hold the assembled grid for the last stretch of the pin.
        tl.to({}, { duration: 0.45 });
      });

      mm.add(`${MQ.motion} and (max-width: 899px)`, () => {
        q<HTMLElement>('.card').forEach((card, i) => {
          gsap.fromTo(
            card,
            { y: 90, rotation: SCATTER[i].r * 0.5, autoAlpha: 0 },
            { y: 0, rotation: 0, autoAlpha: 1, ease: 'power2.out', scrollTrigger: { trigger: card, start: 'top 98%', end: 'top 62%', scrub: true } },
          );
        });
      });

      // Parallax inside each card, both layouts.
      mm.add(MQ.motion, () => {
        q<HTMLElement>('.card').forEach((card) => {
          gsap.fromTo(
            card.querySelector('.card-bar'),
            { yPercent: 14 },
            { yPercent: -14, scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="savons"
      data-palette="argile"
      aria-labelledby="prod-title"
      className="relative px-gutter py-24 md:flex md:min-h-svh md:flex-col md:justify-center md:py-20"
    >
      <div className="prod-head mb-10 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
        <h2 id="prod-title" className="font-serif text-3xl leading-[1.02] tracking-[-0.02em] md:text-5xl">
          Six savons, coupés cette saison.
        </h2>
        <p className="max-w-[34ch] text-base opacity-85">
          100 g chacun, emballés dans du papier recyclé. Expédiés sous 48 h depuis l'atelier.
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 md:grid-cols-3 md:gap-y-6">
        {products.map((p) => (
          <li key={p.id} className="card group flex flex-col">
            <div className="relative grid aspect-[1.7] place-items-center overflow-hidden rounded-[2rem] bg-soft md:aspect-[2.5]">
              <div className="card-bar w-[52%] md:w-[44%]">
                <SoapBar product={p} />
              </div>
            </div>
            <div className="mt-3 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl leading-tight">{p.name}</h3>
                <p className="mt-1 text-sm opacity-80">{p.notes}</p>
                <p className="text-sm opacity-60">{p.skin}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <p className="tnum font-serif text-xl leading-tight">{euro(p.price)}</p>
                <button
                  type="button"
                  onClick={() => add(p.id)}
                  className="btn btn-ghost px-4 py-1.5 text-sm"
                  aria-label={`Ajouter ${p.name} au panier`}
                >
                  Ajouter
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
