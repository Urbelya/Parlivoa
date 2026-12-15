import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MISSIONS, VOCAB_BY_ID, type Mission } from '../../content';
import { useData } from '../../storage/store';
import { reportMission } from '../../engine/progress/actions';
import { Button, Card, Screen, SpeakButton, TrText, useToast } from '../../components/ui';
import { Icon } from '../../components/icons';
import { navigate } from '../../app/router';
import type { MissionReport } from '../../engine/progress/model';

export default function Missions() {
  const { t } = useTranslation();
  const reports = useData((d) => d.missions);
  const [open, setOpen] = useState<string | null>(null);
  const { node, show } = useToast();
  return (
    <Screen title={t('missions.title')} back="/">
      <p className="text-night/75">{t('missions.intro')}</p>
      <ul className="mt-4 space-y-3">
        {MISSIONS.map((m) => {
          const mine = reports.filter((r) => r.missionId === m.id);
          return (
            <Card as="li" key={m.id}>
              <button type="button" className="flex w-full items-center gap-3 text-left" aria-expanded={open === m.id} onClick={() => setOpen(open === m.id ? null : m.id)}>
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${mine.length ? 'bg-success text-white' : 'bg-orange-light text-orange-ink'}`}>
                  <Icon name={mine.length ? 'check' : 'flag'} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold" lang="fr">
                    {m.title.fr}
                  </span>
                  <TrText tr={m.title.tr} className="block text-sm text-night/70" showStatus={false} />
                </span>
              </button>
              {open === m.id && <MissionDetail m={m} history={mine} onSaved={() => { show(t('missions.saved')); setOpen(null); }} />}
            </Card>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-night/60">{t('missions.selfNote')}</p>
      {node}
    </Screen>
  );
}

function MissionDetail({ m, history, onSaved }: { m: Mission; history: MissionReport[]; onSaved: () => void }) {
  const { t } = useTranslation();
  const [form, setForm] = useState(false);
  const [done, setDone] = useState<MissionReport['done'] | null>(null);
  const [help, setHelp] = useState(false);
  const [understood, setUnderstood] = useState('');
  const [difficult, setDifficult] = useState('');
  const [wish, setWish] = useState('');
  const [conf, setConf] = useState<MissionReport['confidence']>(3);
  return (
    <div className="mt-3 border-t border-night/10 pt-3">
      <h3 className="font-semibold">{t('missions.prepare')}</h3>
      <div className="mt-1 flex flex-wrap gap-2">
        {m.prepLessonIds.map((id) => (
          <Button key={id} variant="secondary" onClick={() => navigate(`/lesson/${id}`)}>
            <Icon name="book" size={16} /> {id.replace('l.c1.0', '')}
          </Button>
        ))}
        {m.prepSceneId && (
          <Button variant="secondary" onClick={() => navigate(`/scene/${m.prepSceneId}`)}>
            <Icon name="chat" size={16} /> {t('adventure.play')}
          </Button>
        )}
      </div>
      <h3 className="mt-3 font-semibold">{t('missions.phrases')}</h3>
      <ul className="mt-1 space-y-1">
        {m.phrases.map((id) => {
          const v = VOCAB_BY_ID.get(id);
          return v ? (
            <li key={id} className="flex items-center gap-2">
              <SpeakButton text={v.fr} size="sm" />
              <span lang="fr" className="font-semibold">
                {v.fr}
              </span>
              <TrText tr={v.tr} className="text-sm text-night/70" showStatus={false} />
            </li>
          ) : null;
        })}
      </ul>
      <p className="mt-3 rounded-2xl bg-sky/40 p-3 text-sm">
        <strong>{t('missions.virtual')} :</strong> <TrText tr={m.virtualAlternative} />
      </p>
      {history.length > 0 && (
        <p className="mt-2 text-sm text-night/70">
          {t('missions.history')} : {history.map((h) => new Date(h.at).toLocaleDateString()).join(', ')}
        </p>
      )}
      {!form ? (
        <Button block className="mt-3" onClick={() => setForm(true)}>
          {t('missions.iTried')}
        </Button>
      ) : (
        <form
          className="mt-3 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!done) return;
            reportMission({ missionId: m.id, done, neededHelp: help, understood, difficult, wish, confidence: conf });
            onSaved();
          }}
        >
          <fieldset>
            <legend className="font-semibold">{t('missions.q.done')}</legend>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {(['yes', 'partly', 'no', 'virtual'] as const).map((k) => (
                <button key={k} type="button" aria-pressed={done === k} onClick={() => setDone(k)} className={`min-h-11 rounded-2xl px-3 font-semibold ${done === k ? 'bg-turquoise-ink text-white' : 'bg-cream'}`}>
                  {t(`missions.done.${k}`)}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="flex min-h-11 items-center gap-2">
            <input type="checkbox" checked={help} onChange={(e) => setHelp(e.target.checked)} className="h-5 w-5" /> {t('missions.q.help')}
          </label>
          {(
            [
              ['understood', understood, setUnderstood],
              ['difficult', difficult, setDifficult],
              ['wish', wish, setWish],
            ] as const
          ).map(([k, v, set]) => (
            <label key={k} className="block">
              <span className="font-semibold">
                {t(`missions.q.${k}`)} <span className="text-sm font-normal text-night/60">({t('missions.optional')})</span>
              </span>
              <textarea value={v} onChange={(e) => set(e.target.value)} rows={2} className="mt-1 w-full rounded-2xl border-2 border-night/10 bg-white p-2" />
            </label>
          ))}
          <fieldset>
            <legend className="font-semibold">{t('missions.q.confidence')}</legend>
            <div className="mt-1 flex gap-2">
              {([1, 2, 3, 4, 5] as const).map((n) => (
                <button key={n} type="button" aria-pressed={conf === n} onClick={() => setConf(n)} className={`h-11 w-11 rounded-full font-bold ${conf === n ? 'bg-orange text-night' : 'bg-cream'}`}>
                  {n}
                </button>
              ))}
            </div>
          </fieldset>
          <Button type="submit" block disabled={!done}>
            {t('common.save')}
          </Button>
        </form>
      )}
    </div>
  );
}
