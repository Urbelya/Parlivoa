import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { initStore, useData } from '../storage/store';
import { requestPersistence, storageMode } from '../storage/db';
import { match, useRoute } from './router';
import { TabBar } from './TabBar';
import { setUiLocale } from '../i18n';
import { setGlobalRate } from '../audio/speech';
import { setSfxEnabled } from '../audio/sfx';
import { dueItems } from '../engine/progress/learning';
import { Splash } from '../screens/Splash';
import { Onboarding } from '../screens/onboarding/Onboarding';
import { Home } from '../screens/Home';
import { UpdatePrompt } from './UpdatePrompt';

// Découpage du code : les écrans lourds (scènes, leçons) ne sont chargés qu'à l'ouverture.
const Adventure = lazy(() => import('../screens/Adventure'));
const LessonPlayer = lazy(() => import('../screens/lesson/LessonPlayer'));
const ScenePlayer = lazy(() => import('../screens/scene/ScenePlayer'));
const Review = lazy(() => import('../screens/review/Review'));
const ReviewSession = lazy(() => import('../screens/review/ReviewSession'));
const ErrorNotebook = lazy(() => import('../screens/review/ErrorNotebook'));
const Practice = lazy(() => import('../screens/practice/Practice'));
const Pronunciation = lazy(() => import('../screens/practice/Pronunciation'));
const Listening = lazy(() => import('../screens/practice/Listening'));
const Dictionary = lazy(() => import('../screens/practice/Dictionary'));
const Coach = lazy(() => import('../screens/practice/Coach'));
const Conversations = lazy(() => import('../screens/practice/Conversations'));
const Missions = lazy(() => import('../screens/practice/Missions'));
const Profile = lazy(() => import('../screens/profile/Profile'));
const Settings = lazy(() => import('../screens/profile/Settings'));
const Rewards = lazy(() => import('../screens/profile/Rewards'));
const Install = lazy(() => import('../screens/profile/Install'));
const Feedback = lazy(() => import('../screens/profile/Feedback'));
const Privacy = lazy(() => import('../screens/profile/Privacy'));
const About = lazy(() => import('../screens/profile/About'));
const ContentAdmin = lazy(() => import('../screens/profile/ContentAdmin'));
const Placement = lazy(() => import('../screens/onboarding/Placement'));

type RouteDef = { pattern: string; render: (p: Record<string, string>) => ReactNode; immersive?: boolean };
const ROUTES: RouteDef[] = [
  { pattern: '/', render: () => <Home /> },
  { pattern: '/adventure', render: () => <Adventure /> },
  { pattern: '/lesson/:id', render: (p) => <LessonPlayer id={p.id!} />, immersive: true },
  { pattern: '/scene/:id', render: (p) => <ScenePlayer id={p.id!} />, immersive: true },
  { pattern: '/placement', render: () => <Placement />, immersive: true },
  { pattern: '/review', render: () => <Review /> },
  { pattern: '/review/session', render: () => <ReviewSession />, immersive: true },
  { pattern: '/review/errors', render: () => <ErrorNotebook /> },
  { pattern: '/practice', render: () => <Practice /> },
  { pattern: '/practice/pronunciation', render: () => <Pronunciation /> },
  { pattern: '/practice/listening', render: () => <Listening /> },
  { pattern: '/practice/dictionary', render: () => <Dictionary /> },
  { pattern: '/practice/coach', render: () => <Coach /> },
  { pattern: '/practice/conversations', render: () => <Conversations /> },
  { pattern: '/missions', render: () => <Missions /> },
  { pattern: '/profile', render: () => <Profile /> },
  { pattern: '/profile/settings', render: () => <Settings /> },
  { pattern: '/profile/rewards', render: () => <Rewards /> },
  { pattern: '/profile/install', render: () => <Install /> },
  { pattern: '/profile/feedback', render: () => <Feedback /> },
  { pattern: '/profile/privacy', render: () => <Privacy /> },
  { pattern: '/profile/about', render: () => <About /> },
  { pattern: '/profile/content', render: () => <ContentAdmin /> },
];

export function App() {
  const [booted, setBooted] = useState(false);
  const route = useRoute();
  const profile = useData((d) => d.profile);
  const settings = useData((d) => d.settings);
  const due = useData((d) => dueItems(d, Date.now()).length);
  const { t } = useTranslation();

  useEffect(() => {
    const minDelay = new Promise((r) => setTimeout(r, 700));
    void Promise.all([initStore(), minDelay]).then(([d]) => {
      if (d.profile) setUiLocale(d.profile.uiLocale);
      setBooted(true);
      void requestPersistence();
    });
  }, []);

  useEffect(() => {
    setGlobalRate(settings.speechRate);
    setSfxEnabled(settings.sound);
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion);
    document.documentElement.style.fontSize = `${settings.textScale * 100}%`;
  }, [settings]);

  if (!booted) return <Splash />;
  if (!profile?.onboardedAt && !route.startsWith('/placement')) return (
      <>
        <Onboarding />
        <UpdatePrompt />
      </>
    );

  let found: { def: RouteDef; params: Record<string, string> } | null = null;
  for (const def of ROUTES) {
    const params = match(def.pattern, route);
    if (params) {
      found = { def, params };
      break;
    }
  }
  const content = found ? found.def.render(found.params) : <Home />;
  return (
    <div className="app-shell bg-cream">
      {storageMode === 'memory' && <p className="bg-error px-4 py-2 text-center text-sm font-semibold text-white">{t('app.memoryMode')}</p>}
      <Suspense fallback={<Splash inline />}>{content}</Suspense>
      {!found?.def.immersive && <TabBar route={route} badge={due} />}
      <UpdatePrompt />
    </div>
  );
}
