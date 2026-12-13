import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

type Props = { label: string; title: ReactNode; aside?: ReactNode; id?: string; tilt?: number };

/** Заголовок секции: кусок малярного скотча с меткой, заголовок, пояснение справа */
export function SectionHead({ label, title, aside, id, tilt = -2 }: Props) {
  return (
    <header className="grid gap-6 md:grid-cols-12 md:items-end">
      <div className="md:col-span-7">
        <span className="tape mb-7" style={{ transform: `rotate(${tilt}deg)` }}>{label}</span>
        <Reveal as="h2" className="h2" id={id}>
          {title}
        </Reveal>
      </div>
      {aside && <div className="max-w-[46ch] text-[17px] leading-relaxed text-ink-2 md:col-span-5 md:pb-1 md:pl-10">{aside}</div>}
    </header>
  );
}
