import { useTranslation } from 'react-i18next';
import { navigate } from '../../app/router';
import { Icon, type IconName } from '../../components/icons';
import { Momo } from '../../art/Momo';

export default function Practice() {
  const { t } = useTranslation();
  const items: { to: string; icon: IconName; title: string; desc: string; tone: string }[] = [
    { to: '/practice/pronunciation', icon: 'mic', title: t('practice.pronunciation'), desc: t('practice.pronunciationDesc'), tone: 'bg-turquoise-light' },
    { to: '/practice/listening', icon: 'ear', title: t('practice.listening'), desc: t('practice.listeningDesc'), tone: 'bg-sky' },
    { to: '/practice/dictionary', icon: 'book', title: t('practice.dictionary'), desc: t('practice.dictionaryDesc'), tone: 'bg-orange-light' },
    { to: '/practice/conversations', icon: 'chat', title: t('practice.conversations'), desc: t('practice.conversationsDesc'), tone: 'bg-white' },
    { to: '/missions', icon: 'flag', title: t('practice.missions'), desc: t('practice.missionsDesc'), tone: 'bg-white' },
    { to: '/practice/coach', icon: 'sparkle', title: t('practice.coach'), desc: t('practice.coachDesc'), tone: 'bg-white' },
  ];
  return (
    <main className="pb-tabbar min-h-dvh bg-cream px-4 pt-[calc(var(--safe-top)+12px)]">
      <div className="mx-auto max-w-xl">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-3xl font-extrabold">{t('practice.title')}</h1>
          <Momo mood="listen" size={72} />
        </div>
        <ul className="mt-3 grid gap-3">
          {items.map((it) => (
            <li key={it.to}>
              <button type="button" onClick={() => navigate(it.to)} className={`flex min-h-[72px] w-full items-center gap-4 rounded-3xl p-4 text-left shadow-soft ${it.tone}`}>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-turquoise-ink">
                  <Icon name={it.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{it.title}</span>
                  <span className="block text-sm text-night/70">{it.desc}</span>
                </span>
                <Icon name="back" className="rotate-180" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
