import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Screen, SpeakButton } from '../../components/ui';
import { SpeakingPractice } from '../exercise/SpeakingPractice';
import { recordAttempt } from '../../engine/progress/actions';

/** Sons difficiles pour des locuteurs du népalais et du tibétain (paires et mots courts). */
const TOPICS = {
  u: ['tu', 'tout', 'vu', 'vous', 'du pain', 'douze'],
  nasal: ['bon', 'blanc', 'pain', 'bonjour', 'croissant', 'vingt'],
  r: ['merci', 'au revoir', 'trois', 'croissant', 'bonsoir'],
  e: ['enchanté', 'café', 'très', 'merci', 'répéter'],
  silent: ['sept', 'vingt', 'trois', 'deux', 'c’est tout'],
} as const;
type Topic = keyof typeof TOPICS;

export default function Pronunciation() {
  const { t } = useTranslation();
  const [topic, setTopic] = useState<Topic>('u');
  const [word, setWord] = useState<string>(TOPICS.u[0]);
  const [n, setN] = useState(0);
  return (
    <Screen title={t('practice.pronunciation')} back="/practice">
      <p className="text-night/75">{t('pron.intro')}</p>
      <h2 className="mt-4 font-semibold">{t('pron.sounds')}</h2>
      <div className="mt-2 flex flex-wrap gap-2" role="tablist">
        {(Object.keys(TOPICS) as Topic[]).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={topic === k}
            onClick={() => {
              setTopic(k);
              setWord(TOPICS[k][0]);
            }}
            className={`min-h-11 rounded-full px-4 font-semibold ${topic === k ? 'bg-turquoise-ink text-white' : 'bg-white shadow-soft'}`}
          >
            {t(`pron.topics.${k}`)}
          </button>
        ))}
      </div>
      <Card className="mt-3 bg-sky/40">
        <p>{t(`pron.tips.${topic}`)}</p>
      </Card>
      <div className="mt-3 flex flex-wrap gap-2">
        {TOPICS[topic].map((w) => (
          <span key={w} className="flex items-center gap-1">
            <button type="button" onClick={() => setWord(w)} className={`min-h-11 rounded-2xl px-3 font-semibold ${word === w ? 'bg-orange-light ring-2 ring-orange' : 'bg-white shadow-soft'}`} lang="fr">
              {w}
            </button>
          </span>
        ))}
      </div>
      <Card className="mt-4">
        <div className="mb-3 flex items-center gap-3">
          <SpeakButton text={word} />
          <SpeakButton text={word} slow label={t('pron.slow')} />
          <span className="font-display text-3xl font-extrabold" lang="fr">
            {word}
          </span>
        </div>
        <SpeakingPractice
          key={word + n}
          text={word}
          compact
          onSubmit={(r) => {
            if (!r.skipped)
              recordAttempt({ source: 'practice', refId: 'pron', exerciseId: `pron.${topic}.${word}`, exerciseType: 'self_assessment', knowledge: [], dimension: 'speaking', skill: 'speaking', verdict: r.verdict, firstTry: true, selfAssessed: true });
            setN(n + 1);
          }}
        />
      </Card>
    </Screen>
  );
}
