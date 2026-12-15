import { useTranslation } from 'react-i18next';
import { NOTES } from '../../content';
import { Card, Screen, TrText } from '../../components/ui';
import { Momo } from '../../art/Momo';

/**
 * Momo Coach (IA) : NON activé dans cette version. L'écran le dit clairement et propose
 * les explications de la base pédagogique validée, qui fonctionnent sans IA ni réseau.
 * Architecture prévue : voir docs/COACH.md (Worker serveur, clé côté serveur, plafond 10 €/mois).
 */
export default function Coach() {
  const { t } = useTranslation();
  const configured = Boolean(import.meta.env.VITE_COACH_ENDPOINT);
  return (
    <Screen title={t('coach.title')} back="/practice">
      <div className="flex items-start gap-3">
        <Momo mood="rest" size={96} />
        <Card className="flex-1">
          <p className="font-semibold">{t('coach.notConfigured')}</p>
          <p className="mt-1 text-sm text-night/75">{t('coach.why')}</p>
          <p className="mt-1 text-sm text-night/75">{t('coach.budget')}</p>
          {configured && <p className="mt-1 text-xs text-night/60">VITE_COACH_ENDPOINT défini, mais le client du coach n’est pas encore implémenté.</p>}
        </Card>
      </div>
      <h2 className="mt-5 font-display text-xl font-extrabold">{t('coach.meanwhile')}</h2>
      <ul className="mt-2 space-y-3">
        {NOTES.map((n) => (
          <li key={n.id}>
            <details className="rounded-2xl bg-white p-4 shadow-soft">
              <summary className="min-h-11 cursor-pointer font-semibold">
                <span lang="fr">{n.title.fr}</span> · <TrText tr={n.title.tr} showStatus={false} />
              </summary>
              <TrText tr={n.body} as="p" className="mt-2" />
              <ul className="mt-2 space-y-1">
                {n.examples.map((e) => (
                  <li key={e.fr}>
                    <span lang="fr" className="font-semibold">
                      {e.fr}
                    </span>{' '}
                    — <TrText tr={e.tr} showStatus={false} className="text-night/75" />
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
