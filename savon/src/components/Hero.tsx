import { useRef } from 'react';
import { gsap, MQ, useGSAP } from '../lib/motion';
import { SoapParticles } from '../lib/soapParticles';

const LETTERS = ['S', 'è', 'v', 'e'];
// Each letter lifts off at its own pace, like the grains of the bar.
const LIFT = [-0.9, -1.35, -0.7, -1.15];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();

      mm.add({ motion: MQ.motion, reduce: MQ.reduce }, (ctx) => {
        const reduce = Boolean(ctx.conditions?.reduce);
        const soap = new SoapParticles(canvas.current!, reduce);
        let alive = true;
        soap.resize();
        // Re-sample once the serif is ready so the stamp uses the real face.
        document.fonts.load('500 120px "Newsreader Variable"').then(() => {
          if (alive) soap.rebuild();
        });
        const tick = () => soap.tick();
        gsap.ticker.add(tick);
        const ro = new ResizeObserver(() => soap.resize());
        ro.observe(el);
        const onMove = (e: PointerEvent) =>
          soap.setPointer((e.clientX / window.innerWidth - 0.5) * 2, (e.clientY / window.innerHeight - 0.5) * 2);
        el.addEventListener('pointermove', onMove);

        if (reduce) {
          soap.setProgress(0);
        } else {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: 'top top',
              end: '+=190%',
              pin: true,
              scrub: true,
              onUpdate: (self) => soap.setProgress(self.progress),
            },
          });
          tl.to({}, { duration: 1 }, 0)
            .to('.hero-hint', { autoAlpha: 0, y: 12, duration: 0.08 }, 0)
            .to('.hero-kicker', { autoAlpha: 0, y: -30, duration: 0.18 }, 0.2)
            .to('.hero-letter', { yPercent: (i: number) => LIFT[i] * 100, autoAlpha: 0, duration: 0.42, ease: 'power1.in', stagger: 0.035 }, 0.34)
            .fromTo('.hero-after', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.22, ease: 'power2.out' }, 0.7);
        }

        return () => {
          alive = false;
          gsap.ticker.remove(tick);
          ro.disconnect();
          el.removeEventListener('pointermove', onMove);
        };
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      data-palette="lait"
      className="relative h-svh min-h-[560px] overflow-hidden"
      aria-labelledby="hero-title"
    >
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />

      <div className="relative z-10 flex h-full flex-col justify-between px-gutter pt-24 pb-6 md:pt-28 md:pb-8">
        <p className="hero-kicker max-w-[19ch] font-serif text-xl leading-snug md:text-2xl">
          Savons saponifiés à froid, coupés à la main à Dieulefit, dans la Drôme.
          <span className="hidden motion-reduce:inline"> Six semaines pour mûrir, quelques mois pour fondre.</span>
        </p>

        <div className="flex items-end justify-between gap-6">
          <h1 id="hero-title" aria-label="Maison Sève" className="serif-display flex text-[clamp(6.5rem,27vw,25rem)]">
            {LETTERS.map((l, i) => (
              <span key={i} aria-hidden="true" className="hero-letter inline-block will-change-transform">
                {l}
              </span>
            ))}
          </h1>
          <p className="hero-hint mb-[2.2vw] hidden max-w-[16ch] text-sm leading-snug motion-safe:md:block">
            Faites défiler&nbsp;: le pain se dissout en mousse.
          </p>
        </div>
      </div>

      <div className="hero-after pointer-events-none invisible absolute inset-x-0 bottom-[16svh] z-10 px-gutter text-center">
        <p className="mx-auto max-w-[24ch] font-serif text-2xl leading-tight md:text-4xl">
          Six semaines pour mûrir. Quelques mois pour fondre. Il ne reste rien, pas même un emballage plastique.
        </p>
      </div>
    </section>
  );
}
