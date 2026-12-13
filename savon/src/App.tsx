import { useEffect } from 'react';
import CartDrawer from './components/CartDrawer';
import Cta from './components/Cta';
import Header from './components/Header';
import Hero from './components/Hero';
import Ingredients from './components/Ingredients';
import Process from './components/Process';
import Products from './components/Products';
import Senses from './components/Senses';
import Testimonials from './components/Testimonials';
import { palettes, toVars, type Palette, type PaletteName } from './data/palettes';
import { CartProvider } from './lib/cart';
import { clamp01, gsap, initLenis, paletteSources, ScrollTrigger, useGSAP, type PaletteTransition } from './lib/motion';

const mix = (a: string, b: string, k: number) => gsap.utils.interpolate(a, b, k) as string;

export default function App() {
  useEffect(() => initLenis(), []);

  // Runs after every section's own triggers (parent effect), so pin spacing is known.
  useGSAP(() => {
    const html = document.documentElement;
    const sections = gsap.utils.toArray<HTMLElement>('main section[data-palette]');
    const entries = sections.slice(1).map((section) => ({
      st: ScrollTrigger.create({ trigger: section, start: 'top 75%', end: 'top 25%' }),
      to: section.dataset.palette as PaletteName,
    }));
    const first = sections[0].dataset.palette as PaletteName;
    let list: PaletteTransition[] = [];
    let applied = '';

    const compute = () => {
      list = [
        ...entries.map(({ st, to }) => ({ a: st.start, b: st.end, to })),
        ...[...paletteSources].flatMap((src) => src()),
      ].sort((x, y) => x.a - y.a);
    };

    const apply = (y: number) => {
      let base: Palette = palettes[first];
      let out: Palette = base;
      for (const t of list) {
        if (y < t.a) break;
        const next = palettes[t.to as PaletteName];
        if (y >= t.b) {
          base = out = next;
          continue;
        }
        const k = clamp01((y - t.a) / (t.b - t.a));
        out = {
          bg: mix(base.bg, next.bg, k),
          fg: mix(base.fg, next.fg, k),
          accent: mix(base.accent, next.accent, k),
          soft: mix(base.soft, next.soft, k),
        };
        break;
      }
      const key = out.bg + out.fg + out.accent + out.soft;
      if (key === applied) return;
      applied = key;
      Object.entries(toVars(out)).forEach(([k, v]) => html.style.setProperty(k, v));
    };

    const onRefresh = () => {
      compute();
      apply(window.scrollY);
    };
    ScrollTrigger.addEventListener('refresh', onRefresh);
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => apply(self.scroll()) });
    onRefresh();
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => ScrollTrigger.removeEventListener('refresh', onRefresh);
  });

  return (
    <CartProvider>
      <a href="#ingredients" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Aller au contenu
      </a>
      <Header />
      <main>
        <Hero />
        <Ingredients />
        <Process />
        <Products />
        <Senses />
        <Testimonials />
        <Cta />
      </main>
      <CartDrawer />
    </CartProvider>
  );
}
