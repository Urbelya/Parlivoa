import { useTranslation } from 'react-i18next';
import { Icon, type IconName } from '../components/icons';
import { navigate } from './router';

const TABS: { path: string; key: 'home' | 'adventure' | 'review' | 'practice' | 'profile'; icon: IconName }[] = [
  { path: '/', key: 'home', icon: 'home' },
  { path: '/adventure', key: 'adventure', icon: 'map' },
  { path: '/review', key: 'review', icon: 'review' },
  { path: '/practice', key: 'practice', icon: 'practice' },
  { path: '/profile', key: 'profile', icon: 'profile' },
];

export function TabBar({ route, badge }: { route: string; badge?: number }) {
  const { t } = useTranslation();
  const active = (p: string) => (p === '/' ? route === '/' : route === p || route.startsWith(`${p}/`) || (p === '/practice' && route.startsWith('/missions')));
  return (
    <nav aria-label={t('nav.main')} className="fixed inset-x-0 bottom-0 z-30 border-t border-night/10 bg-white/95 pb-[var(--safe-bottom)] backdrop-blur">
      <ul className="mx-auto flex max-w-xl">
        {TABS.map((tab) => {
          const on = active(tab.path);
          return (
            <li key={tab.path} className="flex-1">
              <button
                type="button"
                onClick={() => navigate(tab.path)}
                aria-current={on ? 'page' : undefined}
                className={`relative flex h-[var(--tabbar-h)] w-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold leading-tight ${on ? 'text-turquoise-ink' : 'text-night/65'}`}
              >
                <span className={`flex h-8 w-12 items-center justify-center rounded-full transition ${on ? 'bg-turquoise-light' : ''}`}>
                  <Icon name={tab.icon} size={22} />
                </span>
                <span className="max-w-full px-0.5 text-center [overflow-wrap:anywhere]">{t(`nav.${tab.key}`)}</span>
                {tab.key === 'review' && !!badge && (
                  <span className="absolute right-[calc(50%-24px)] top-1.5 min-w-5 rounded-full bg-orange px-1 text-center text-[11px] font-bold text-night" aria-label={t('home.reviewsDue', { count: badge })}>
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
