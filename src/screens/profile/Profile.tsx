import { useTranslation } from 'react-i18next';
import { CHAPTERS, LESSONS, VOCAB, VOCAB_BY_ID, NOTES_BY_ID } from '../../content';
import { useData } from '../../storage/store';
import { cefrEstimate, errorNotebook, explorerLevel, skillEstimates, studyMinutes, totals, vocabStatus, weeklyHistory } from '../../engine/progress/learning';
import { Momo, momoGear } from '../../art/Momo';
import { Card, ProgressBar } from '../../components/ui';
import { Icon, type IconName } from '../../components/icons';
import { navigate } from '../../app/router';
import type { Skill } from '../../content/types';

const SKILLS: Skill[] = ['vocabulary', 'grammar', 'listening', 'reading', 'speaking', 'writing'];

export default function Profile() {
  const { t, i18n } = useTranslation();
  const d = useData((x) => x);
  const now = Date.now();
  const { xp } = totals(d);
  const lvl = explorerLevel(xp);
  const ch1 = CHAPTERS.find((c) => c.id === 'c1')!.districts.flatMap((x) => x.lessonIds);
  const cefr = cefrEstimate(d, ch1, VOCAB.map((v) => v.id));
  const skills = skillEstimates(d);
  const words = vocabStatus(d, VOCAB.map((v) => v.id));
  const hist = weeklyHistory(d, now);
  const maxAttempts = Math.max(1, ...hist.map((h) => h.attempts));
  const difficulties = errorNotebook(d).filter((e) => !e.resolved).slice(0, 4);
  const eq = d.wallet.equipped;
  const lessonsDone = LESSONS.filter((l) => d.lessons[l.id]?.completedAt).length;

  const links: { to: string; icon: IconName; label: string }[] = [
    { to: '/profile/rewards', icon: 'trophy', label: `${t('profile.trophies')} · ${t('profile.shop')}` },
    { to: '/profile/settings', icon: 'gear', label: `${t('profile.settings')} · ${t('profile.data')}` },
    { to: '/profile/install', icon: 'download', label: t('profile.install') },
    { to: '/profile/feedback', icon: 'chat', label: t('profile.feedback') },
    { to: '/profile/privacy', icon: 'shield', label: t('profile.privacy') },
    { to: '/profile/about', icon: 'info', label: t('profile.about') },
    { to: '/profile/content', icon: 'translate', label: t('profile.admin') },
  ];

  return (
    <main className="pb-tabbar min-h-dvh bg-cream px-4 pt-[calc(var(--safe-top)+12px)]">
      <div className="mx-auto max-w-xl">
        <h1 className="font-display text-3xl font-extrabold">{t('profile.title')}</h1>
        <Card className="mt-3 flex items-center gap-3">
          <Momo mood="success" size={88} {...momoGear(eq)} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl font-extrabold">{d.profile?.displayName || t('profile.explorer', { level: lvl.level })}</p>
            {d.profile?.displayName && <p className="text-sm">{t('profile.explorer', { level: lvl.level })}</p>}
            <div className="mt-1">
              <ProgressBar value={lvl.progress} label={t('profile.toNext', { xp: lvl.toNext })} />
            </div>
            <p className="mt-1 text-xs text-night/65">
              {xp} {t('common.xp')} · {t('profile.toNext', { xp: lvl.toNext })}
            </p>
          </div>
        </Card>

        {/* Niveau de langue : système distinct de l'XP */}
        <Card className="mt-3" data-testid="cefr">
          <p className="text-sm font-bold uppercase tracking-wide text-turquoise-ink">{t('profile.languageLevel')}</p>
          <p className="mt-1 font-display text-2xl font-extrabold">{cefr ? t(`profile.cefr.${cefr.label}`) : t('common.notEnoughData')}</p>
          <p className="mt-1 text-sm text-night/65">{t('profile.cefrDisclaimer')}</p>
          <p className="mt-1 text-sm text-night/65">
            {t('adventure.lessons')} : {lessonsDone}/{LESSONS.length}
          </p>
        </Card>

        <h2 className="mt-5 font-display text-xl font-extrabold">{t('profile.skills')}</h2>
        <Card className="mt-2">
          <ul className="space-y-3">
            {SKILLS.map((s) => {
              const e = skills[s];
              return (
                <li key={s}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold">{t(`profile.skill.${s}`)}</span>
                    <span className="text-sm text-night/70">
                      {e ? `${Math.round(e.rate * 100)} % · ${t('profile.basedOn', { count: e.n })}${e.selfAssessed ? ` · ${t('profile.selfAssessed')}` : ''}` : t('common.notEnoughData')}
                    </span>
                  </div>
                  {e && (
                    <div className="mt-1">
                      <ProgressBar value={e.rate} label={t(`profile.skill.${s}`)} color={e.selfAssessed ? 'bg-sand' : 'bg-turquoise'} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {(
            [
              ['wordsMastered', words.mastered, 'text-turquoise-ink'],
              ['wordsLearning', words.learning, 'text-orange-ink'],
              ['time', `${studyMinutes(d)} min`, 'text-night'],
            ] as const
          ).map(([k, v, c]) => (
            <Card key={k} className="!p-3">
              <p className={`font-display text-2xl font-extrabold ${c}`}>{v}</p>
              <p className="text-xs">{t(`profile.${k}`)}</p>
            </Card>
          ))}
        </div>

        <h2 className="mt-5 font-display text-xl font-extrabold">{t('profile.history')}</h2>
        <Card className="mt-2">
          <div className="flex h-28 items-end gap-2" role="img" aria-label={hist.map((h) => `${new Date(h.start).toLocaleDateString(i18n.language)}: ${h.attempts}`).join(', ')}>
            {hist.map((h) => (
              <div key={h.start} className="flex flex-1 flex-col items-center justify-end gap-1">
                <span className="text-xs text-night/60">{h.attempts || ''}</span>
                <div className="w-full rounded-t-lg bg-turquoise" style={{ height: `${(h.attempts / maxAttempts) * 80}px`, minHeight: h.attempts ? 4 : 0 }} />
                <span className="text-[10px] text-night/60">{new Date(h.start).toLocaleDateString(i18n.language === 'fr' ? 'fr-FR' : undefined, { day: 'numeric', month: 'numeric' })}</span>
              </div>
            ))}
          </div>
        </Card>

        <h2 className="mt-5 font-display text-xl font-extrabold">{t('profile.difficulties')}</h2>
        <Card className="mt-2">
          {difficulties.length ? (
            <ul className="space-y-1" lang="fr">
              {difficulties.map((e) => (
                <li key={e.id} className="flex justify-between">
                  <span>{VOCAB_BY_ID.get(e.id)?.fr ?? NOTES_BY_ID.get(e.id)?.title.fr ?? e.id}</span>
                  <span className="text-sm text-night/60">{t('review.times', { count: e.count })}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-night/70">{t('profile.noDifficulties')}</p>
          )}
        </Card>

        <ul className="mt-5 space-y-2">
          {links.map((l) => (
            <li key={l.to}>
              <button type="button" onClick={() => navigate(l.to)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-white px-4 text-left shadow-soft">
                <Icon name={l.icon} className="text-turquoise-ink" />
                <span className="flex-1 font-semibold">{l.label}</span>
                <Icon name="back" className="rotate-180" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
