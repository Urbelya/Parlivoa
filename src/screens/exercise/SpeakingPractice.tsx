/**
 * Entraînement oral honnête : écoute du modèle (lent / naturel), enregistrement facultatif,
 * réécoute comparative, transcription facultative (avec avertissement), AUTO-évaluation.
 * Aucun faux score phonétique. Jamais bloquant si le micro est refusé ou absent.
 */
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, SpeakButton } from '../../components/ui';
import { Icon } from '../../components/icons';
import { VoiceRecorder, recognizeOnce, recordingSupported, speechRecognitionAvailable } from '../../audio/recorder';
import type { ExerciseResult } from './ExerciseView';

export function SpeakingPractice({ text, onSubmit, compact = false }: { text: string; onSubmit: (r: ExerciseResult) => void; compact?: boolean }) {
  const { t } = useTranslation();
  const rec = useRef(new VoiceRecorder());
  const [state, setState] = useState<'idle' | 'recording' | 'denied' | 'unsupported' | 'error'>(recordingSupported() ? 'idle' : 'unsupported');
  const [url, setUrl] = useState<string | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  // Nettoyage : l'enregistrement disparaît en quittant l'écran.
  useEffect(() => {
    const r = rec.current;
    return () => {
      r.release();
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  const start = async () => {
    if (url) URL.revokeObjectURL(url);
    setUrl(null);
    const s = await rec.current.start();
    setState(s === 'recording' ? 'recording' : s);
  };
  const stop = async () => {
    const u = await rec.current.stop();
    setUrl(u);
    setState('idle');
  };
  const del = () => {
    if (url) URL.revokeObjectURL(url);
    setUrl(null);
    setHeard(null);
  };

  return (
    <div>
      <div className="mb-4 rounded-2xl bg-white p-4 shadow-soft">
        <p className="mb-3 font-display text-2xl font-extrabold" lang="fr">
          {text}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <SpeakButton text={text} size="lg" label={t('speak.playModel')} />
          <SpeakButton text={text} slow label={t('pron.slow')} />
        </div>
      </div>

      {state === 'denied' && <p className="mb-3 rounded-xl bg-orange-light p-3">{t('speak.micDenied')}</p>}
      {(state === 'unsupported' || state === 'error') && <p className="mb-3 rounded-xl bg-orange-light p-3">{t('speak.micUnsupported')}</p>}

      {(state === 'idle' || state === 'recording') && (
        <div className="mb-3 flex flex-wrap items-center gap-3">
          {state === 'recording' ? (
            <Button variant="danger" icon="pause" onClick={() => void stop()}>
              {t('speak.stop')}
            </Button>
          ) : (
            <Button variant="turquoise" icon="mic" onClick={() => void start()}>
              {t('speak.record')}
            </Button>
          )}
          {state === 'recording' && (
            <span className="flex items-center gap-2 font-semibold text-error" role="status">
              <span className="h-3 w-3 animate-pulse rounded-full bg-error" />
              {t('speak.recording')}
            </span>
          )}
          {url && state === 'idle' && (
            <>
              <Button variant="secondary" icon="play" onClick={() => void new Audio(url).play()}>
                {t('speak.playMine')}
              </Button>
              <button type="button" onClick={del} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline">
                <Icon name="trash" size={18} /> {t('speak.deleteRecording')}
              </button>
            </>
          )}
        </div>
      )}
      {!compact && <p className="mb-2 text-sm text-night/70">{t('speak.privacy')}</p>}

      {speechRecognitionAvailable() && (
        <div className="mb-3">
          <button
            type="button"
            disabled={listening}
            onClick={async () => {
              setListening(true);
              setHeard(await recognizeOnce());
              setListening(false);
            }}
            className="min-h-11 text-sm font-semibold underline"
          >
            {t('speak.transcribe')}
          </button>
          <p className="text-xs text-night/65">{t('speak.transcribeNote')}</p>
          {heard && (
            <p className="mt-1">
              {t('speak.heard')} <q lang="fr">{heard}</q>
            </p>
          )}
        </div>
      )}

      <p className="mb-2 rounded-xl bg-sky/50 p-3 text-sm">{t('speak.noScore')}</p>
      <h3 className="mt-4 font-semibold">{t('speak.selfEvalQ')}</h3>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {(['good', 'ok', 'hard'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => onSubmit({ verdict: k === 'good' ? 'correct' : k === 'ok' ? 'minor' : 'wrong', selfAssessed: true, given: k })}
            className="min-h-[60px] rounded-2xl border-2 border-night/10 bg-white px-2 font-semibold"
          >
            {t(`speak.self.${k}`)}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => onSubmit({ verdict: 'correct', skipped: true })} className="mt-4 min-h-11 w-full text-center font-semibold underline">
        {t('speak.skip')}
      </button>
    </div>
  );
}
