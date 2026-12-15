import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CHAPTERS, LESSONS_BY_ID, SCENES_BY_ID, type District } from '../content';
import { useData } from '../storage/store';
import { CityMapBackground, Landmark, MAP_SIZE, districtPoint } from '../art/scenes/CityMap';
import { Momo } from '../art/Momo';
import { Button, Card, TrText } from '../components/ui';
import { Icon } from '../components/icons';
import { navigate } from '../app/router';
import { nextStep } from '../engine/progress/path';

export default function Adventure() {
  const { t } = useTranslation();
  const data = useData((d) => d);
  const step = nextStep(data);
  const recommendedDistrict = CHAPTERS.flatMap((c) => c.districts).find((d) => step.kind !== 'done' && (d.lessonIds.includes(step.id) || d.sceneIds.includes(step.id)));
  const [open, setOpen] = useState<string | null>(recommendedDistrict?.id ?? null);
  const all = CHAPTERS.flatMap((c) => c.districts.map((d) => ({ d, available: c.available })));
  const sel = all.find((x) => x.d.id === open);

  return (
    <main className="pb-tabbar min-h-dvh bg-cream pt-[calc(var(--safe-top)+12px)]">
      <div className="mx-auto max-w-xl">
        <h1 className="px-4 font-display text-3xl font-extrabold">{t('adventure.title')}</h1>
        <p className="px-4 text-night/70">
          {t('adventure.chapter', { n: 1 })} · <span lang="fr">{CHAPTERS[0]!.title.fr}</span> · {CHAPTERS[0]!.level}
        </p>

        <div className="relative mx-4 mt-3 overflow-hidden rounded-3xl shadow-soft">
          <svg viewBox={`0 0 ${MAP_SIZE.W} ${MAP_SIZE.H}`} className="block w-full" role="group" aria-label={t('adventure.mapLabel')}>
            <CityMapBackground />
            {all.map(({ d, available }) => {
              const p = districtPoint(d);
              const isOpen = open === d.id;
              const done = available && d.lessonIds.every((l) => data.lessons[l]?.completedAt) && d.sceneIds.slice(0, 1).every((s) => data.scenes[s]?.completedAt);
              return (
                <g
                  key={d.id}
                  transform={`translate(${p.x} ${p.y})`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${d.name.fr}${available ? '' : ` — ${t('adventure.inPrep')}`}`}
                  aria-pressed={isOpen}
                  onClick={() => setOpen(d.id)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ' ? setOpen(d.id) : null)}
                  className="cursor-pointer outline-none"
                  data-testid={`district-${d.id}`}
                >
                  {isOpen && <circle r="46" fill="#FF9B42" opacity="0.25" className="anim-breathe" />}
                  <Landmark kind={d.landmark} locked={!available} />
                  {!available && (
                    <g transform="translate(22 -44)">
                      <circle r="11" fill="#10233F" />
                      <path d="M-4 -1 h8 v6 h-8 Z M-2.5 -1 v-2.5 a2.5 2.5 0 0 1 5 0 v2.5" fill="none" stroke="#FFF8EE" strokeWidth="1.6" />
                    </g>
                  )}
                  {done && (
                    <g transform="translate(26 -44)">
                      <circle r="11" fill="#2F8F4E" />
                      <path d="M-5 0 l3 3 l6 -6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
                    </g>
                  )}
                  <g transform="translate(0 22)">
                    <rect x={-d.name.fr.length * 3.4 - 8} y="-11" width={d.name.fr.length * 6.8 + 16} height="22" rx="11" fill={available ? '#FFFFFF' : '#E9E4DA'} stroke="#10233F" strokeOpacity="0.12" />
                    <text textAnchor="middle" y="4" fontSize="12" fontWeight="700" fill={available ? '#10233F' : '#5B6B84'} fontFamily="Noto Sans, sans-serif">
                      {d.name.fr}
                    </text>
                  </g>
                </g>
              );
            })}
            {recommendedDistrict && (
              <g transform={`translate(${districtPoint(recommendedDistrict).x - 62} ${districtPoint(recommendedDistrict).y - 72})`} aria-hidden="true">
                {/* Groupe interne animé : une animation CSS remplacerait l'attribut transform du groupe parent. */}
                <g className="anim-bob">
                  <foreignObject width="60" height="60">
                    <Momo mood="encourage" size={56} />
                  </foreignObject>
                </g>
              </g>
            )}
          </svg>
        </div>

        {sel && <DistrictPanel d={sel.d} available={sel.available} recommendedId={step.kind !== 'done' ? step.id : null} />}

        <section className="mt-6 px-4">
          <h2 className="font-display text-xl font-extrabold">{t('adventure.chapter', { n: '1–5' })}</h2>
          <ol className="mt-2 space-y-2">
            {CHAPTERS.map((c) => (
              <li key={c.id} className={`flex items-center gap-3 rounded-2xl p-3 ${c.available ? 'bg-white shadow-soft' : 'bg-night/5'}`}>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-lg font-extrabold ${c.available ? 'bg-turquoise-ink text-white' : 'bg-night/10 text-night/60'}`}>{c.order}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold" lang="fr">
                    {c.title.fr} <span className="text-sm font-normal text-night/60">· {c.level}</span>
                  </p>
                  <TrText tr={c.title.tr} className="text-sm text-night/70" showStatus={false} />
                </div>
                {!c.available && (
                  <span className="flex items-center gap-1 text-sm text-night/60">
                    <Icon name="lock" size={16} /> {t('adventure.locked')}
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-2 text-sm text-night/60">{t('adventure.inPrep')} : {t('adventure.chapter', { n: '2–5' })}</p>
        </section>
      </div>
    </main>
  );
}

function DistrictPanel({ d, available, recommendedId }: { d: District; available: boolean; recommendedId: string | null }) {
  const { t } = useTranslation();
  const data = useData((x) => x);
  return (
    <Card className="mx-4 mt-4" data-testid="district-panel">
      <h2 className="font-display text-2xl font-extrabold" lang="fr">
        {d.name.fr}
      </h2>
      <TrText tr={d.name.tr} as="p" className="text-night/70" />
      {!available ? (
        <p className="mt-3 flex items-center gap-2 rounded-2xl bg-night/5 p-3">
          <Icon name="lock" /> {t('adventure.inPrep')}
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {d.lessonIds.map((id) => {
            const l = LESSONS_BY_ID.get(id)!;
            const done = !!data.lessons[id]?.completedAt;
            return (
              <li key={id}>
                <StepRow
                  icon="book"
                  title={l.title.fr}
                  tr={l.title.tr}
                  done={done}
                  recommended={recommendedId === id}
                  label={done ? t('adventure.replay') : t('adventure.start')}
                  onClick={() => navigate(`/lesson/${id}`)}
                  sub={`${t('common.minutes', { count: l.minutes })}`}
                />
              </li>
            );
          })}
          {d.sceneIds.map((id, i) => {
            const s = SCENES_BY_ID.get(id)!;
            const done = !!data.scenes[id]?.completedAt;
            return (
              <li key={id}>
                <StepRow icon="chat" title={s.title.fr} tr={s.title.tr} done={done} recommended={recommendedId === id} label={t('adventure.play')} onClick={() => navigate(`/scene/${id}`)} sub={i > 0 ? t('adventure.variant') : t('adventure.scenes')} />
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function StepRow({ icon, title, tr, done, recommended, label, onClick, sub }: { icon: 'book' | 'chat'; title: string; tr: District['name']['tr']; done: boolean; recommended: boolean; label: string; onClick: () => void; sub: string }) {
  const { t } = useTranslation();
  return (
    <div className={`flex items-center gap-3 rounded-2xl p-3 ${recommended ? 'bg-orange-light' : 'bg-cream'}`}>
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${done ? 'bg-success text-white' : 'bg-white text-turquoise-ink'}`}>
        <Icon name={done ? 'check' : icon} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold" lang="fr">
          {title}
        </p>
        <TrText tr={tr} className="block text-sm text-night/70" showStatus={false} />
        <p className="text-xs text-night/60">
          {sub}
          {done && ` · ${t('adventure.completed')}`}
          {recommended && ` · ${t('adventure.recommended')}`}
        </p>
      </div>
      <Button variant={recommended ? 'primary' : 'secondary'} onClick={onClick}>
        {label}
      </Button>
    </div>
  );
}
