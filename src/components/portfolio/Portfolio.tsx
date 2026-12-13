import { photoCredit } from '@brand/media';
import { works } from '@brand/portfolio';
import { site } from '@brand/site';
import { Picture } from '../ui/Picture';
import { SectionHead } from '../ui/SectionHead';
import { BeforeAfter } from './BeforeAfter';

/** Работы: одно «до / после» и два кадра — без фильтров и длинных лент */
export function Portfolio() {
  const compare = works.find((w) => w.kind === 'compare');
  const shots = works.filter((w) => w.kind === 'photo').slice(0, 2);

  return (
    <section id="works" aria-labelledby="works-title" className="relative py-24 md:py-28">
      <div className="wrap">
        <SectionHead label="Наши работы" id="works-title" tilt={-1} title="Найдите, где красили" aside="Потяните ползунок: цвет на стыке со старой краской не отличается." />

        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          {compare && compare.kind === 'compare' && (
            <figure className="lg:col-span-8">
              <BeforeAfter before={compare.before} after={compare.after} label={compare.title} className="aspect-[4/3] rounded-[28px] md:aspect-[16/10]" />
              <figcaption className="mt-3 flex justify-between gap-4 px-1 text-[14px]">
                <span className="font-bold">{compare.title}</span>
                <span className="text-right text-ink-3">{compare.car}</span>
              </figcaption>
            </figure>
          )}
          <div className="grid grid-cols-2 gap-4 lg:col-span-4 lg:grid-cols-1">
            {shots.map((w, i) => (
              w.kind === 'photo' && (
                <figure key={w.id} className="group relative min-h-[180px] overflow-hidden rounded-[28px] bg-bg-2">
                  <Picture name={w.photo} sizes="(min-width:1024px) 30vw, 50vw" className="block h-full" imgClassName="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-105" />
                  <figcaption className={`tape absolute bottom-3 left-3 ${i ? 'rotate-2' : '-rotate-2'}`}>{w.title}</figcaption>
                </figure>
              )
            ))}
          </div>
        </div>
        {site.demo && (
          <p className="mt-6 flex flex-wrap items-center gap-3 text-[13px] text-ink-3">
            <span className="demo-tag">Демо</span> {photoCredit}
          </p>
        )}
      </div>
    </section>
  );
}
