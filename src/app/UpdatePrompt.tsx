import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Enregistrement du service worker (hors connexion) avec mise à jour à la demande :
 * on ne recharge jamais l'app en plein exercice sans l'accord de l'utilisateur.
 */
export function UpdatePrompt() {
  const { t } = useTranslation();
  const [state, setState] = useState<'none' | 'offline' | 'update'>('none');
  const [updater, setUpdater] = useState<((reload?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
    void import('virtual:pwa-register').then(({ registerSW }) => {
      const update = registerSW({
        onOfflineReady: () => setState('offline'),
        onNeedRefresh: () => setState('update'),
      });
      setUpdater(() => update);
    });
  }, []);

  useEffect(() => {
    if (state !== 'offline') return;
    const id = setTimeout(() => setState('none'), 4000);
    return () => clearTimeout(id);
  }, [state]);

  if (state === 'none') return null;
  return (
    <div role="status" className="fixed inset-x-3 top-[calc(var(--safe-top)+8px)] z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-night px-4 py-3 text-sm text-cream shadow-soft">
      <span className="flex-1">{state === 'offline' ? t('common.offlineReady') : t('common.newVersion')}</span>
      {state === 'offline' && (
        <button type="button" aria-label={t('nav.close')} className="flex h-11 w-11 items-center justify-center rounded-xl text-lg" onClick={() => setState('none')}>
          ×
        </button>
      )}
      {state === 'update' && (
        <button type="button" className="min-h-11 rounded-xl bg-orange px-3 font-bold text-night" onClick={() => void updater?.(true)}>
          {t('common.update')}
        </button>
      )}
    </div>
  );
}
