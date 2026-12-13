import { useRef } from 'react';
import { coffret, euro, products } from '../data/content';
import { useCart } from '../lib/cart';
import { gsap, MQ, useGSAP } from '../lib/motion';
import SoapBar from './SoapBar';

const BOX = [products[0], products[1], products[3], products[2]];
const SPREAD = [
  { x: -150, y: -60, r: -22 },
  { x: -50, y: 70, r: 12 },
  { x: 60, y: -80, r: 18 },
  { x: 160, y: 50, r: -10 },
];

export default function Cta() {
  const root = useRef<HTMLElement>(null);
  const { add, setOpen } = useCart();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: q('.box-stage')[0], start: 'top 90%', end: 'center 55%', scrub: true },
        });
        tl.fromTo(
          q('.box-bar'),
          { xPercent: (i: number) => SPREAD[i].x, yPercent: (i: number) => SPREAD[i].y, rotation: (i: number) => SPREAD[i].r },
          { xPercent: 0, yPercent: 0, rotation: 0, ease: 'power2.out', stagger: 0.05 },
          0,
        ).fromTo(q('.box-lid'), { yPercent: -40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, ease: 'power2.out', duration: 0.4 }, 0.6);
      });
    },
    { scope: root },
  );

  return (
    <>
      <section ref={root} id="commander" data-palette="bain" aria-labelledby="cta-title" className="px-gutter pt-28 pb-20 md:pt-40">
        <div className="grid items-center gap-14 md:grid-cols-12">
          <div className="md:col-span-6">
            <h2 id="cta-title" className="serif-display text-[clamp(3.25rem,8vw,7.5rem)]">
              Commencez par le coffret.
            </h2>
            <p className="mt-6 max-w-[38ch] text-lg">
              {coffret.notes} De quoi trouver le vôtre en un mois.
            </p>
            <p className="tnum mt-6 font-serif text-3xl">{euro(coffret.price)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="btn" onClick={() => { add(coffret.id); setOpen(true); }}>
                Ajouter le coffret au panier
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setOpen(true)}>
                Voir le panier
              </button>
            </div>
            <p className="mt-5 text-sm opacity-75">Livraison offerte dès 35 €. Retrait gratuit à l'atelier le samedi matin.</p>
          </div>

          <div className="box-stage relative md:col-span-6" aria-hidden="true">
            <div className="relative mx-auto aspect-[1.25] w-full max-w-[560px] rounded-[2.75rem] bg-soft p-[7%]">
              <div className="grid h-full grid-cols-2 gap-[6%]">
                {BOX.map((p) => (
                  <div key={p.id} className="box-bar grid place-items-center">
                    <SoapBar product={p} className="w-full" />
                  </div>
                ))}
              </div>
              <div className="box-lid absolute inset-x-[7%] -bottom-6 rounded-full bg-accent px-5 py-3 text-center text-sm text-paper">
                Quatre pains de 100 g, une boîte en carton brut, zéro plastique.
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="px-gutter pt-16 pb-10" data-palette="bain">
        <div className="grid gap-8 border-t border-line pt-8 text-sm md:grid-cols-12">
          <p className="font-serif text-2xl md:col-span-4">Maison Sève</p>
          <address className="not-italic md:col-span-3">
            Atelier, 12 rue des Potiers
            <br />
            26220 Dieulefit
          </address>
          <p className="md:col-span-3">
            Ouvert le samedi, 9 h à 13 h
            <br />
            bonjour@maison-seve.fr
          </p>
          <p className="opacity-70 md:col-span-2">Site de démonstration, aucune commande réelle.</p>
        </div>
      </footer>
    </>
  );
}
