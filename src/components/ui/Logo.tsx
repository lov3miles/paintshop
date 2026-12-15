import { site } from '@brand/site';

/** Знак: капля краски, стекающая с полосы */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden>
      <rect width="36" height="36" rx="11" fill="var(--color-navy)" />
      <path
        d="M7 10h22v5c0 1.2-.9 1.8-1.7 1.8s-1.6-.6-1.6-1.8v7.4c0 1.5-1.1 2.3-2.2 2.3s-2.2-.8-2.2-2.3v-3.2c0-.9-.7-1.5-1.6-1.5s-1.6.6-1.6 1.5v9c0 1.6-1.1 2.5-2.3 2.5S11.6 30 11.6 28.4V16.6c0-.9-.7-1.4-1.4-1.4s-1.4.5-1.4 1.4V19c0 1.1-.8 1.8-1.8 1.8S5.2 20 5.2 19V12c0-1.1.8-2 1.8-2Z"
        fill="var(--color-pink)"
      />
      <ellipse cx="13.8" cy="27" rx=".7" ry="1.6" fill="#fff" opacity=".5" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-3">
      <LogoMark />
      <span className="leading-none">
        <span className="block font-display text-[15px] font-extrabold uppercase tracking-[0.01em]">{site.brand.name}</span>
        <span className="label mt-1 block text-[9.5px]">{site.brand.tagline}</span>
      </span>
    </span>
  );
}
