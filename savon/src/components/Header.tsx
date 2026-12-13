import { useRef } from 'react';
import { useCart } from '../lib/cart';
import { gsap, MQ, scrollToId, useGSAP } from '../lib/motion';

const LINKS = [
  ['ingredients', 'Ingrédients'],
  ['atelier', 'Atelier'],
  ['savons', 'Savons'],
  ['avis', 'Avis'],
] as const;

export default function Header() {
  const { count, setOpen } = useCart();
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.fromTo(
        bar.current,
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } },
      );
    });
  });

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-[linear-gradient(var(--bg)_35%,transparent)] text-ink">
      <div ref={bar} className="h-[2px] origin-left scale-x-0 bg-ink motion-reduce:hidden" aria-hidden="true" />
      <div className="flex items-center justify-between gap-6 px-gutter py-4 md:py-5">
        <a href="#top" onClick={go('top')} className="font-serif text-xl leading-none tracking-[-0.01em]">
          Maison Sève
        </a>
        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex gap-7 text-sm">
            {LINKS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} onClick={go(id)} className="underline-offset-4 hover:underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full px-4 py-2 text-sm shadow-[inset_0_0_0_1.5px_var(--fg)]"
          aria-label={`Ouvrir le panier, ${count} article${count > 1 ? 's' : ''}`}
        >
          Panier <span className="tnum">{count}</span>
        </button>
      </div>
    </header>
  );
}
