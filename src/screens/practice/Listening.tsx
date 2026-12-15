import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { VOCAB, type VocabItem } from '../../content';
import { useData } from '../../storage/store';
import { shuffle } from '../../engine/exercises/check';
import { speak } from '../../audio/speech';
import { sfx } from '../../audio/sfx';
import { recordAttempt } from '../../engine/progress/actions';
import { Button, Card, Screen, TrText } from '../../components/ui';
import { Icon } from '../../components/icons';

/** Compréhension orale : uniquement sur les mots déjà rencontrés (ou les premiers mots si nouveau). */
export default function Listening() {
  const { t } = useTranslation();
  const knowledge = useData((d) => d.knowledge);
  const [round, setRound] = useState(1);
  const [rate, setRate] = useState<0.7 | 1>(1);
  const pool = useMemo(() => {
    const seen = VOCAB.filter((v) => knowledge[v.id]);
    return seen.length >= 4 ? seen : VOCAB.slice(0, 12);
  }, [knowledge]);
  const items = useMemo(() => shuffle(pool, round * 97).slice(0, 6), [pool, round]);
  const [i, setI] = useState(0);
  const [ok, setOk] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const item = items[i];
  const options = useMemo(() => (item ? shuffle([item, ...shuffle(pool.filter((v) => v.id !== item.id && v.fr !== item.fr), round + i).slice(0, 2)], i + round) : []), [item, pool, i, round]);

  const choose = (v: VocabItem) => {
    if (picked || !item) return;
    setPicked(v.id);
    const good = v.id === item.id;
    if (good) {
      setOk(ok + 1);
      sfx.correct();
    } else sfx.soft();
    recordAttempt({ source: 'practice', refId: 'listening', exerciseId: `lis.${item.id}`, exerciseType: 'listen_choice', knowledge: [item.id], dimension: 'listening', skill: 'listening', verdict: good ? 'correct' : 'wrong', given: v.fr, expected: item.fr, firstTry: true });
  };

  return (
    <Screen title={t('practice.listening')} back="/practice">
      <p className="text-night/75">{t('listening.intro')}</p>
      <div className="mt-3 flex items-center gap-2" role="radiogroup" aria-label={t('listening.speed')}>
        <span className="font-semibold">{t('listening.speed')} :</span>
        {([0.7, 1] as const).map((r) => (
          <button key={r} type="button" role="radio" aria-checked={rate === r} onClick={() => setRate(r)} className={`min-h-11 rounded-full px-4 font-semibold ${rate === r ? 'bg-turquoise-ink text-white' : 'bg-white shadow-soft'}`}>
            {r === 1 ? t('listening.speeds.normal') : t('listening.speeds.slow')}
          </button>
        ))}
      </div>
      {item ? (
        <Card className="mt-4">
          <p className="text-sm text-night/60">
            {i + 1}/{items.length}
          </p>
          <button type="button" onClick={() => void speak(item.fr, { rate })} className="mx-auto my-4 flex h-24 w-24 items-center justify-center rounded-full bg-turquoise-ink text-white shadow-pop" aria-label={t('common.listen')}>
            <Icon name="speaker" size={44} />
          </button>
          <div className="space-y-2">
            {options.map((v) => {
              const state = picked ? (v.id === item.id ? 'bg-success-light border-success' : v.id === picked ? 'bg-orange-light border-orange' : 'opacity-60') : 'bg-white';
              return (
                <button key={v.id} type="button" onClick={() => choose(v)} className={`min-h-14 w-full rounded-2xl border-2 border-night/10 px-4 text-left ${state}`}>
                  <TrText tr={v.tr} />
                  {picked && (
                    <span className="block text-sm font-semibold" lang="fr">
                      {v.fr}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {picked && (
            <Button block className="mt-4" onClick={() => { setPicked(null); setI(i + 1); }}>
              {t('common.next')}
            </Button>
          )}
        </Card>
      ) : (
        <Card className="mt-4 text-center">
          <p className="font-display text-2xl font-extrabold">{t('listening.score', { ok, total: items.length })}</p>
          <Button className="mt-3" onClick={() => { setRound(round + 1); setI(0); setOk(0); }}>
            {t('listening.again')}
          </Button>
        </Card>
      )}
    </Screen>
  );
}
