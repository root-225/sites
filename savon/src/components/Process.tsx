import { useRef } from 'react';
import { steps } from '../data/content';
import { clamp01, gsap, MQ, useGSAP } from '../lib/motion';

const dayAt = (progress: number) => {
  const f = progress * (steps.length - 1);
  const i = Math.min(Math.floor(f), steps.length - 2);
  const t = f - i;
  return Math.round(steps[i].day + (steps[i + 1].day - steps[i].day) * t);
};

export default function Process() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const day = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const el = root.current!;
        const tr = track.current!;
        const q = gsap.utils.selector(root);
        const distance = () => tr.scrollWidth - window.innerWidth;
        const panels = q<HTMLElement>('.step');
        const first = panels[0];
        const last = panels[panels.length - 1];

        // Day counter + rail follow the steps (panel centres), not the raw track.
        let pf = 0;
        let pl = 1;
        const measure = () => {
          const d = Math.max(distance(), 1);
          const centre = (p: HTMLElement) => (p.offsetLeft + p.offsetWidth / 2 - window.innerWidth / 2) / d;
          pf = centre(first);
          pl = centre(last);
        };
        const fill = q('.rail-fill');
        const slide = gsap.to(tr, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
            onRefresh: measure,
            onUpdate: (self) => {
              const p = clamp01((self.progress - pf) / (pl - pf));
              day.current!.textContent = String(dayAt(p));
              gsap.set(fill, { scaleX: p });
            },
          },
        });
        measure();

        // Each drawing animates while its panel crosses the screen.
        panels.forEach((panel) => {
          const st = { trigger: panel, containerAnimation: slide, start: 'left 85%', end: 'center 45%', scrub: true };
          const art = panel.querySelector('svg')!;
          gsap.fromTo(art, { xPercent: 18 }, { xPercent: 0, scrollTrigger: { ...st, end: 'right 30%' } });
          const kind = panel.dataset.kind;
          const a = gsap.utils.selector(panel);
          if (kind === '0') gsap.fromTo(a('.pv'), { rotation: -24 }, { rotation: 8, svgOrigin: '120 92', ease: 'power1.out', scrollTrigger: st });
          if (kind === '1') gsap.fromTo(a('.pv'), { rotation: 0 }, { rotation: 300, svgOrigin: '120 84', scrollTrigger: st });
          if (kind === '2') gsap.fromTo(a('.pv'), { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 100%', scrollTrigger: st });
          if (kind === '3') gsap.fromTo(a('.pv'), { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 0%', stagger: 0.15, scrollTrigger: st });
          if (kind === '4') gsap.fromTo(a('.pv'), { y: -26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.12, scrollTrigger: st });
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="atelier"
      data-palette="sauge"
      aria-labelledby="process-title"
      className="relative overflow-hidden motion-safe:h-svh motion-safe:min-h-[560px]"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between px-gutter pt-24 md:pt-28 motion-reduce:hidden">
        <p className="text-sm">Recette de base, en jours depuis la pesée</p>
        <p className="font-serif text-right leading-none">
          <span className="block text-sm font-sans">Jour</span>
          <span ref={day} className="tnum text-[clamp(3rem,7vw,6rem)] tracking-[-0.03em]">
            0
          </span>
        </p>
      </div>

      <div
        ref={track}
        className="flex h-full items-stretch will-change-transform motion-reduce:flex-col motion-reduce:py-24"
      >
        <div className="flex w-[86vw] shrink-0 flex-col justify-end px-gutter pb-28 md:w-[44vw] motion-reduce:w-auto motion-reduce:pb-8">
          <h2 id="process-title" className="font-serif text-3xl leading-[1.02] tracking-[-0.02em] md:text-5xl">
            De la cuve à la claie, quarante-deux jours.
          </h2>
          <p className="mt-5 max-w-[38ch] text-base opacity-85">
            Rien n'est chauffé, rien n'est pressé. Le temps fait la moitié du travail&nbsp;; on s'occupe du reste, en lots de 120 pains.
          </p>
        </div>

        {steps.map((s, i) => (
          <article
            key={s.title}
            data-kind={i}
            className="step flex w-[86vw] shrink-0 flex-col justify-end gap-6 border-l border-line px-gutter pb-28 md:w-[58vw] md:flex-row md:items-end md:gap-10 lg:w-[46vw] motion-reduce:w-auto motion-reduce:border-l-0 motion-reduce:border-t motion-reduce:py-10"
          >
            <div className="flex-1">
              <p className="tnum font-serif text-6xl leading-none opacity-40 md:text-[7rem]">{i + 1}</p>
              <h3 className="mt-4 text-2xl md:text-3xl">{s.title}</h3>
              <p className="mt-1 text-sm opacity-75">{s.day === 0 ? 'Jour 0' : `Jour ${s.day}`}</p>
              <p className="mt-4 max-w-[36ch] text-base">{s.text}</p>
            </div>
            <StepArt kind={i} />
          </article>
        ))}
        <div className="w-[14vw] shrink-0 motion-reduce:hidden" />
      </div>

      <div className="absolute inset-x-0 bottom-10 px-gutter motion-reduce:hidden" aria-hidden="true">
        <div className="h-px bg-line">
          <div className="rail-fill h-full origin-left scale-x-0 bg-ink" />
        </div>
      </div>
    </section>
  );
}

/** Line drawings in currentColor; the `.pv` parts are scroll-driven. */
function StepArt({ kind }: { kind: number }) {
  const common = {
    viewBox: '0 0 240 170',
    className: 'w-full max-w-[300px] shrink-0 md:w-[42%]',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  if (kind === 0)
    return (
      <svg {...common}>
        <path d="M70 160 H170 M120 160 V92 M96 160 Q120 140 144 160" />
        <g className="pv">
          <path d="M40 92 H200" />
          <path d="M40 92 L24 120 H56 Z M200 92 L184 120 H216 Z" />
        </g>
        <circle cx="120" cy="92" r="5" fill="currentColor" />
      </svg>
    );
  if (kind === 1)
    return (
      <svg {...common}>
        <path d="M54 70 H186 L174 152 Q172 160 164 160 H76 Q68 160 66 152 Z" />
        <path d="M60 84 Q120 96 180 84" opacity="0.5" />
        <g className="pv">
          <path d="M120 84 m-30 0 a30 12 0 1 0 60 0 a30 12 0 1 0 -60 0" opacity="0.6" />
          <path d="M120 84 L160 20" />
        </g>
      </svg>
    );
  if (kind === 2)
    return (
      <svg {...common}>
        <rect x="40" y="60" width="160" height="100" rx="4" />
        <rect className="pv" x="46" y="80" width="148" height="74" fill="currentColor" stroke="none" opacity="0.28" />
        <path d="M120 10 V54" strokeDasharray="3 6" />
      </svg>
    );
  if (kind === 3)
    return (
      <svg {...common}>
        <rect x="24" y="70" width="192" height="70" rx="10" />
        {[56, 88, 120, 152, 184].map((x) => (
          <path key={x} className="pv" d={`M${x} 64 V146`} />
        ))}
        <path d="M24 40 H216" opacity="0.5" />
      </svg>
    );
  return (
    <svg {...common}>
      {[74, 118, 162].map((y) => (
        <path key={y} d={`M20 ${y} H220`} />
      ))}
      {[74, 118, 162].flatMap((y, r) =>
        [34, 80, 126, 172].map((x, c) => (
          <rect key={`${r}-${c}`} className="pv" x={x + (r % 2) * 8} y={y - 20} width="34" height="19" rx="7" />
        )),
      )}
    </svg>
  );
}
