import type { CSSProperties } from 'react';
import type { Product } from '../data/content';

export default function SoapBar({ product, className = '', label = 'SÈVE' }: { product: Pick<Product, 'color' | 'ink' | 'speckle'>; className?: string; label?: string }) {
  const style = { '--soap': product.color, '--ink': product.ink, '--speck': product.speckle } as CSSProperties;
  return (
    <div className={`soap ${className}`} style={style} data-speckle={product.speckle ? '' : undefined} aria-hidden="true">
      <span className="soap-stamp text-[clamp(0.9rem,2.2vw,1.35rem)]">{label}</span>
    </div>
  );
}
