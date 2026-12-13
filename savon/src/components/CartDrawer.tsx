import { useEffect, useRef, useState } from 'react';
import { euro } from '../data/content';
import { useCart } from '../lib/cart';
import { getLenis } from '../lib/motion';
import SoapBar from './SoapBar';

const SHIPPING_FREE = 35;
const SHIPPING = 4.9;

export default function CartDrawer() {
  const { lines, total, open, setOpen, setQty, clear, lastAdded } = useCart();
  const [order, setOrder] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    const lenis = getLenis();
    if (open) {
      opener.current = document.activeElement;
      lenis?.stop();
      closeBtn.current?.focus();
      const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
    lenis?.start();
    (opener.current as HTMLElement | null)?.focus?.();
    setOrder(null);
  }, [open, setOpen]);

  useEffect(() => {
    if (!lastAdded || openRef.current) return;
    setToast(lastAdded.text);
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [lastAdded]);

  const shipping = total === 0 || total >= SHIPPING_FREE ? 0 : SHIPPING;

  const checkout = () => {
    setOrder(`SV-${2400 + Math.floor(Math.random() * 600)}`);
    clear();
  };

  return (
    <>
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm text-paper transition-[opacity,transform] duration-300 ${toast ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
      >
        {toast}
      </div>

      <div
        className={`fixed inset-0 z-50 bg-black/30 transition-opacity duration-300 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Panier"
        inert={!open}
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col bg-paper text-ink transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? 'translate-x-0' : 'translate-x-full'}`}
        data-lenis-prevent
      >
        <div className="flex items-center justify-between px-6 py-5">
          <h2 className="text-2xl">Panier</h2>
          <button ref={closeBtn} type="button" onClick={() => setOpen(false)} className="rounded-full px-3 py-1 text-sm shadow-[inset_0_0_0_1px_var(--line)]">
            Fermer
          </button>
        </div>

        {order ? (
          <div className="flex flex-1 flex-col justify-center px-6 pb-16">
            <p className="font-serif text-3xl leading-tight">Commande {order} enregistrée.</p>
            <p className="mt-3 max-w-[32ch] opacity-80">
              Ceci est une démonstration&nbsp;: aucun paiement n'a été pris et rien ne sera expédié.
            </p>
            <button type="button" className="btn mt-8 self-start" onClick={() => setOpen(false)}>
              Revenir au site
            </button>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col justify-center px-6 pb-16">
            <p className="font-serif text-2xl">Votre panier est vide.</p>
            <p className="mt-2 opacity-80">Choisissez un savon, ou commencez par le coffret de quatre.</p>
            <button type="button" className="btn btn-ghost mt-6 self-start" onClick={() => setOpen(false)}>
              Voir les savons
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-6">
              {lines.map(({ product, qty }) => (
                <li key={product.id} className="flex items-center gap-4 border-t border-line py-4">
                  <SoapBar product={product} className="w-16 shrink-0" label="" />
                  <div className="flex-1">
                    <p className="leading-tight">{product.name}</p>
                    <p className="tnum text-sm opacity-70">{euro(product.price)}</p>
                  </div>
                  <div className="flex items-center gap-1" role="group" aria-label={`Quantité de ${product.name}`}>
                    <button type="button" className="size-8 rounded-full shadow-[inset_0_0_0_1px_var(--line)]" onClick={() => setQty(product.id, qty - 1)} aria-label="Retirer un">
                      −
                    </button>
                    <span className="tnum w-6 text-center">{qty}</span>
                    <button type="button" className="size-8 rounded-full shadow-[inset_0_0_0_1px_var(--line)]" onClick={() => setQty(product.id, qty + 1)} aria-label="Ajouter un">
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-6 py-5">
              <dl className="tnum space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt>Sous-total</dt>
                  <dd>{euro(total)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Livraison</dt>
                  <dd>{shipping === 0 ? 'Offerte' : euro(shipping)}</dd>
                </div>
                <div className="flex justify-between pt-2 font-serif text-xl">
                  <dt>Total</dt>
                  <dd>{euro(total + shipping)}</dd>
                </div>
              </dl>
              {shipping > 0 && (
                <p className="mt-2 text-sm opacity-70">Encore {euro(SHIPPING_FREE - total)} pour la livraison offerte.</p>
              )}
              <button type="button" className="btn mt-5 w-full justify-center" onClick={checkout}>
                Commander
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
