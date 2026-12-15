/**
 * Rendu interactif de tous les formats d'exercices + correction locale + retour pédagogique.
 * Aucune limite de temps, aucune « vie » : l'erreur est une étape de l'apprentissage.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Exercise, HelpLocale } from '../../content/types';
import { vocab, VOCAB } from '../../content';
import { checkAnswer, checkTiles, shuffle, type CheckResult } from '../../engine/exercises/check';
import { Illustration } from '../../art/props/Illustration';
import { Momo } from '../../art/Momo';
import { Button, SpeakButton, TrText } from '../../components/ui';
import { Icon } from '../../components/icons';
import { speak } from '../../audio/speech';
import { sfx } from '../../audio/sfx';
import { useData } from '../../storage/store';
import { SpeakingPractice } from './SpeakingPractice';

export interface ExerciseResult {
  verdict: 'correct' | 'minor' | 'wrong';
  given?: string;
  expected?: string;
  minorKind?: CheckResult['minor'];
  selfAssessed?: boolean;
  skipped?: boolean;
}

const LEXICON = VOCAB.map((v) => v.fr);
const seedOf = (id: string) => [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7);

export function ExerciseView({ ex, onDone, attemptKey = 0 }: { ex: Exercise; onDone: (r: ExerciseResult) => void; attemptKey?: number }) {
  const { t } = useTranslation();
  const [result, setResult] = useState<ExerciseResult | null>(null);
  const help = useData((d) => d.profile?.helpLocale ?? 'ne') as HelpLocale;
  const celebrations = useData((d) => d.settings.celebrations);
  useEffect(() => setResult(null), [ex.id, attemptKey]);

  const submit = (r: ExerciseResult) => {
    if (r.skipped || r.selfAssessed) return onDone(r);
    if (r.verdict === 'correct') sfx.correct();
    else if (r.verdict === 'minor') sfx.minor();
    else sfx.soft();
    setResult(r);
  };

  const seed = seedOf(ex.id) + attemptKey;
  return (
    <div className="flex min-h-full flex-col">
      <h2 className="mb-4 font-display text-xl font-extrabold leading-snug">{t(`ex.${ex.type}`)}</h2>
      <div className="flex-1" aria-live="off">
        <Body ex={ex} seed={seed} locked={!!result} onSubmit={submit} />
      </div>
      {result && <FeedbackPanel ex={ex} r={result} help={help} celebrate={celebrations} onContinue={() => onDone(result)} />}
    </div>
  );
}

function Body({ ex, seed, locked, onSubmit }: { ex: Exercise; seed: number; locked: boolean; onSubmit: (r: ExerciseResult) => void }) {
  switch (ex.type) {
    case 'picture_choice':
      return <PictureChoice ex={ex} seed={seed} locked={locked} onSubmit={onSubmit} />;
    case 'listen_choice':
      return <ListenChoice ex={ex} seed={seed} locked={locked} onSubmit={onSubmit} />;
    case 'listen_write':
    case 'translate_to_fr':
      return <WriteAnswer ex={ex} locked={locked} onSubmit={onSubmit} />;
    case 'build_sentence':
      return <BuildSentence ex={ex} seed={seed} locked={locked} onSubmit={onSubmit} />;
    case 'fill_blank':
      return <FillBlank ex={ex} seed={seed} locked={locked} onSubmit={onSubmit} />;
    case 'match_pairs':
      return <MatchPairs ex={ex} seed={seed} onSubmit={onSubmit} />;
    case 'situation_choice':
      return <SituationChoice ex={ex} seed={seed} locked={locked} onSubmit={onSubmit} />;
    case 'repeat':
      return <SpeakingPractice text={ex.text} onSubmit={onSubmit} />;
  }
}

function CheckBar({ disabled, onCheck }: { disabled: boolean; onCheck: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="sticky bottom-0 mt-6 bg-gradient-to-t from-cream via-cream pb-safe pt-3">
      <Button block disabled={disabled} onClick={onCheck}>
        {t('common.check')}
      </Button>
    </div>
  );
}

function OptionButton({ selected, onClick, children, disabled, state }: { selected: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean; state?: 'ok' | 'ko' }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onClick}
      className={`flex min-h-[60px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-semibold transition active:scale-[0.99] ${
        state === 'ok' ? 'border-success bg-success-light' : state === 'ko' ? 'border-orange-ink bg-orange-light' : selected ? 'border-turquoise-ink bg-turquoise-light' : 'border-night/10 bg-white'
      }`}
    >
      {children}
    </button>
  );
}

function PictureChoice({ ex, seed, locked, onSubmit }: { ex: Extract<Exercise, { type: 'picture_choice' }>; seed: number; locked: boolean; onSubmit: (r: ExerciseResult) => void }) {
  const target = vocab(ex.target);
  const opts = useMemo(() => shuffle(ex.options, seed), [ex.options, seed]);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    void speak(target.fr);
  }, [target.fr]);
  return (
    <div>
      <div className="mb-5 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-soft">
        <SpeakButton text={target.fr} size="lg" />
        <SpeakButton text={target.fr} slow />
        <span className="font-display text-3xl font-extrabold" lang="fr">
          {target.fr}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3" role="radiogroup">
        {opts.map((id) => {
          const v = vocab(id);
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={sel === id}
              aria-label={`${opts.indexOf(id) + 1}`}
              disabled={locked}
              onClick={() => setSel(id)}
              className={`flex aspect-square items-center justify-center rounded-2xl border-2 bg-white p-2 transition active:scale-95 ${sel === id ? 'border-turquoise-ink bg-turquoise-light ring-4 ring-turquoise/30' : 'border-night/10'}`}
            >
              <Illustration name={v.image ?? ''} size={84} />
            </button>
          );
        })}
      </div>
      <CheckBar disabled={!sel || locked} onCheck={() => onSubmit({ verdict: sel === ex.target ? 'correct' : 'wrong', given: sel ? vocab(sel).fr : '', expected: target.fr })} />
    </div>
  );
}

function ListenChoice({ ex, seed, locked, onSubmit }: { ex: Extract<Exercise, { type: 'listen_choice' }>; seed: number; locked: boolean; onSubmit: (r: ExerciseResult) => void }) {
  const opts = useMemo(() => shuffle(ex.options, seed), [ex.options, seed]);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    void speak(ex.audio);
  }, [ex.audio]);
  return (
    <div>
      <div className="mb-6 flex items-center justify-center gap-4">
        <SpeakButton text={ex.audio} size="lg" />
        <SpeakButton text={ex.audio} slow />
      </div>
      <div className="space-y-3" role="radiogroup">
        {opts.map((o) => (
          <OptionButton key={o} selected={sel === o} disabled={locked} onClick={() => setSel(o)}>
            <span lang="fr">{o}</span>
          </OptionButton>
        ))}
      </div>
      <CheckBar disabled={!sel || locked} onCheck={() => onSubmit({ verdict: sel === ex.answer ? 'correct' : 'wrong', given: sel ?? '', expected: ex.answer })} />
    </div>
  );
}

const ACCENTS = ['é', 'è', 'ê', 'à', 'ç', 'ô', 'û', 'ï', '’'];

export function AccentKeys({ onKey }: { onKey: (k: string) => void }) {
  const { t } = useTranslation();
  return (
    <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t('ex.accents')}>
      {ACCENTS.map((k) => (
        <button key={k} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => onKey(k)} className="h-11 min-w-11 rounded-xl border border-night/15 bg-white px-2 text-lg font-semibold" lang="fr">
          {k}
        </button>
      ))}
    </div>
  );
}

function WriteAnswer({ ex, locked, onSubmit }: { ex: Extract<Exercise, { type: 'listen_write' | 'translate_to_fr' }>; locked: boolean; onSubmit: (r: ExerciseResult) => void }) {
  const { t } = useTranslation();
  const [val, setVal] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ex.type === 'listen_write') void speak(ex.audio);
  }, [ex]);
  const insert = (k: string) => {
    const el = ref.current;
    if (!el) return setVal((v) => v + k);
    const s = el.selectionStart ?? val.length;
    const e = el.selectionEnd ?? val.length;
    const nv = val.slice(0, s) + k + val.slice(e);
    setVal(nv);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + k.length, s + k.length);
    });
  };
  const check = () => {
    const r = checkAnswer(val, ex.accepted, { lexicon: LEXICON });
    onSubmit({ verdict: r.verdict, given: val, expected: r.expected, minorKind: r.minor });
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (val.trim() && !locked) check();
      }}
    >
      {ex.type === 'listen_write' ? (
        <div className="mb-5 flex items-center justify-center gap-4">
          <SpeakButton text={ex.audio} size="lg" />
          <SpeakButton text={ex.audio} slow />
        </div>
      ) : (
        <div className="mb-5 rounded-2xl bg-white p-4 text-xl font-semibold shadow-soft">
          <TrText tr={ex.source} />
        </div>
      )}
      <input
        ref={ref}
        value={val}
        onChange={(e) => setVal(e.target.value)}
        disabled={locked}
        lang="fr"
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        placeholder={t('ex.typeHere')}
        aria-label={t('ex.typeHere')}
        className="min-h-[56px] w-full scroll-mb-40 rounded-2xl border-2 border-night/15 bg-white px-4 text-xl outline-none focus:border-turquoise-ink"
      />
      <AccentKeys onKey={insert} />
      <div className="sticky bottom-0 mt-6 bg-gradient-to-t from-cream via-cream pb-safe pt-3">
        <Button block type="submit" disabled={!val.trim() || locked}>
          {t('common.check')}
        </Button>
      </div>
    </form>
  );
}

function BuildSentence({ ex, seed, locked, onSubmit }: { ex: Extract<Exercise, { type: 'build_sentence' }>; seed: number; locked: boolean; onSubmit: (r: ExerciseResult) => void }) {
  const { t } = useTranslation();
  const tiles = useMemo(() => shuffle(ex.tiles.map((w, i) => ({ w, i })), seed), [ex.tiles, seed]);
  const [chosen, setChosen] = useState<number[]>([]);
  const words = chosen.map((i) => ex.tiles[i]!);
  return (
    <div>
      <div className="mb-4 rounded-2xl bg-white p-4 text-xl font-semibold shadow-soft">
        <TrText tr={ex.prompt} />
      </div>
      <div className="mb-4 flex min-h-[72px] flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed border-night/25 p-3" aria-label={t('ex.tapWords')} aria-live="polite">
        {chosen.length === 0 && <span className="self-center text-night/55">{t('ex.tapWords')}</span>}
        {chosen.map((i, k) => (
          <button key={`${i}-${k}`} type="button" disabled={locked} onClick={() => setChosen(chosen.filter((_, j) => j !== k))} className="min-h-11 rounded-xl bg-turquoise-light px-3 text-lg font-semibold" lang="fr">
            {ex.tiles[i]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {tiles.map(({ w, i }) => {
          const used = chosen.includes(i);
          return (
            <button
              key={i}
              type="button"
              disabled={used || locked}
              onClick={() => {
                sfx.tap();
                setChosen([...chosen, i]);
                void speak(w, { rate: 1.05 });
              }}
              className={`min-h-12 rounded-xl border-2 px-3 text-lg font-semibold shadow-[0_3px_0_0_rgb(16_35_63/0.12)] ${used ? 'border-transparent bg-night/5 text-transparent shadow-none' : 'border-night/10 bg-white'}`}
              lang="fr"
            >
              {w}
            </button>
          );
        })}
      </div>
      {chosen.length > 0 && !locked && (
        <button type="button" onClick={() => setChosen([])} className="mt-3 min-h-11 text-sm font-semibold underline">
          {t('ex.clear')}
        </button>
      )}
      <CheckBar
        disabled={!chosen.length || locked}
        onCheck={() => {
          const r = checkTiles(words, ex.accepted);
          onSubmit({ verdict: r.verdict, given: words.join(' '), expected: r.expected });
        }}
      />
    </div>
  );
}

function FillBlank({ ex, seed, locked, onSubmit }: { ex: Extract<Exercise, { type: 'fill_blank' }>; seed: number; locked: boolean; onSubmit: (r: ExerciseResult) => void }) {
  const { t } = useTranslation();
  const [val, setVal] = useState('');
  const choices = useMemo(() => (ex.choices ? shuffle(ex.choices, seed) : null), [ex.choices, seed]);
  const full = (x: string) => `${ex.before}${x}${ex.after}`;
  return (
    <div>
      <div className="mb-3 rounded-2xl bg-white p-4 text-lg shadow-soft">
        <TrText tr={ex.prompt} />
      </div>
      <p className="mb-5 flex flex-wrap items-center gap-1 text-2xl font-semibold" lang="fr">
        <span>{ex.before}</span>
        <span className={`inline-block min-w-20 border-b-4 px-2 text-center ${val ? 'border-turquoise-ink text-turquoise-ink' : 'border-night/30 text-transparent'}`}>{val || '___'}</span>
        <span>{ex.after}</span>
      </p>
      {choices ? (
        <div className="flex flex-wrap gap-3" role="radiogroup">
          {choices.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={val === c} disabled={locked} onClick={() => setVal(c)} className={`min-h-14 rounded-2xl border-2 px-5 text-xl font-semibold ${val === c ? 'border-turquoise-ink bg-turquoise-light' : 'border-night/10 bg-white'}`} lang="fr">
              {c}
            </button>
          ))}
        </div>
      ) : (
        <>
          <input value={val} onChange={(e) => setVal(e.target.value)} lang="fr" autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder={t('ex.typeHere')} aria-label={t('ex.typeHere')} className="min-h-[56px] w-full rounded-2xl border-2 border-night/15 bg-white px-4 text-xl" />
          <AccentKeys onKey={(k) => setVal((v) => v + k)} />
        </>
      )}
      <CheckBar
        disabled={!val.trim() || locked}
        onCheck={() => {
          const r = checkAnswer(val, ex.accepted, { lexicon: LEXICON, strictAccents: !!choices });
          onSubmit({ verdict: r.verdict, given: full(val), expected: full(r.expected), minorKind: r.minor });
        }}
      />
    </div>
  );
}

function MatchPairs({ ex, seed, onSubmit }: { ex: Extract<Exercise, { type: 'match_pairs' }>; seed: number; onSubmit: (r: ExerciseResult) => void }) {
  const left = useMemo(() => shuffle(ex.pairs, seed), [ex.pairs, seed]);
  const right = useMemo(() => shuffle(ex.pairs, seed + 99), [ex.pairs, seed]);
  const [selL, setSelL] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const pick = (r: string) => {
    if (!selL) return;
    if (r === selL) {
      sfx.correct();
      const nd = [...done, r];
      setDone(nd);
      setSelL(null);
      if (nd.length === ex.pairs.length) setTimeout(() => onSubmit({ verdict: mistakes === 0 ? 'correct' : mistakes === 1 ? 'minor' : 'wrong', given: `${mistakes}`, expected: '' }), 350);
    } else {
      sfx.soft();
      setMistakes((m) => m + 1);
      setWrong(r);
      setTimeout(() => setWrong(null), 600);
    }
  };
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-3">
        {left.map((id) => {
          const v = vocab(id);
          const isDone = done.includes(id);
          return (
            <button
              key={id}
              type="button"
              disabled={isDone}
              aria-pressed={selL === id}
              onClick={() => {
                setSelL(id);
                void speak(v.fr);
              }}
              className={`flex min-h-[64px] w-full items-center rounded-2xl border-2 px-3 text-left text-lg font-semibold ${isDone ? 'border-success bg-success-light opacity-70' : selL === id ? 'border-turquoise-ink bg-turquoise-light' : 'border-night/10 bg-white'}`}
              lang="fr"
            >
              {v.fr}
            </button>
          );
        })}
      </div>
      <div className="space-y-3">
        {right.map((id) => {
          const v = vocab(id);
          const isDone = done.includes(id);
          return (
            <button
              key={id}
              type="button"
              disabled={isDone || !selL}
              onClick={() => pick(id)}
              className={`flex min-h-[64px] w-full items-center rounded-2xl border-2 px-3 text-left ${isDone ? 'border-success bg-success-light opacity-70' : wrong === id ? 'border-orange-ink bg-orange-light' : 'border-night/10 bg-white'}`}
            >
              <TrText tr={v.tr} showStatus={false} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SituationChoice({ ex, seed, locked, onSubmit }: { ex: Extract<Exercise, { type: 'situation_choice' }>; seed: number; locked: boolean; onSubmit: (r: ExerciseResult) => void }) {
  const opts = useMemo(() => shuffle(ex.options, seed), [ex.options, seed]);
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div>
      <div className="mb-5 flex gap-3 rounded-2xl bg-white p-4 shadow-soft">
        <Momo mood="explain" size={64} />
        <div className="min-w-0">
          <TrText tr={ex.situation.tr} as="p" className="text-lg font-semibold" />
          <p className="mt-1 text-sm text-night/70" lang="fr">
            {ex.situation.fr}
          </p>
        </div>
      </div>
      <div className="space-y-3" role="radiogroup">
        {opts.map((o, i) => (
          <div key={o.fr} className="flex items-center gap-2">
            <OptionButton selected={sel === i} disabled={locked} onClick={() => setSel(i)}>
              <span lang="fr">{o.fr}</span>
            </OptionButton>
            <SpeakButton text={o.fr} size="sm" />
          </div>
        ))}
      </div>
      <CheckBar
        disabled={sel === null || locked}
        onCheck={() => {
          const o = opts[sel!]!;
          onSubmit({ verdict: o.correct ? 'correct' : 'wrong', given: o.fr, expected: ex.options.find((x) => x.correct)?.fr });
        }}
      />
    </div>
  );
}

function FeedbackPanel({ ex, r, help, celebrate, onContinue }: { ex: Exercise; r: ExerciseResult; help: HelpLocale; celebrate: boolean; onContinue: () => void }) {
  const { t } = useTranslation();
  const praise = t('feedback.correct', { returnObjects: true }) as unknown as string[];
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  const why = ex.type === 'situation_choice' ? ex.options.find((o) => o.fr === r.given)?.why : undefined;
  const explain = ex.explain;
  const tone = r.verdict === 'correct' ? 'bg-success-light border-success' : r.verdict === 'minor' ? 'bg-[#FFF3CD] border-gold' : 'bg-orange-light border-orange-ink';
  return (
    <div ref={ref} tabIndex={-1} role="alert" className={`fixed inset-x-0 bottom-0 z-40 rounded-t-3xl border-t-4 ${tone} px-5 pb-safe pt-4 shadow-[0_-10px_30px_-10px_rgb(16_35_63/0.35)] anim-pop outline-none`}>
      <div className="mx-auto max-w-xl">
        <div className="flex items-start gap-3">
          <Momo mood={r.verdict === 'wrong' ? 'encourage' : celebrate ? 'success' : 'welcome'} size={64} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-2xl font-extrabold">
              {r.verdict === 'correct' ? praise[(ex.id.length + (r.given?.length ?? 0)) % praise.length] : r.verdict === 'minor' ? t('feedback.minor') : t('feedback.wrong')}
            </p>
            {r.verdict === 'minor' && r.expected && (
              <p className="mt-1">
                {r.minorKind === 'accent' ? t('feedback.minorAccent') : t('feedback.minorTypo')}{' '}
                <strong lang="fr">{r.expected}</strong>
              </p>
            )}
            {r.verdict === 'wrong' && r.expected && (
              <p className="mt-1 flex flex-wrap items-center gap-2">
                <span>{t('feedback.expected')}</span>
                <strong lang="fr" className="text-lg">
                  {r.expected}
                </strong>
                <SpeakButton text={r.expected} size="sm" />
              </p>
            )}
            {r.verdict === 'wrong' && (why || explain) && (
              <p className="mt-2 rounded-xl bg-white/70 p-2" lang={help}>
                <Icon name="lightbulb" size={18} className="mr-1 inline text-orange-ink" />
                <TrText tr={why ?? explain} />
              </p>
            )}
            {r.verdict === 'wrong' && <p className="mt-1 text-sm text-night/75">{t('feedback.willReview')}</p>}
          </div>
        </div>
        <Button block className="mt-4" variant={r.verdict === 'wrong' ? 'turquoise' : 'primary'} onClick={onContinue} autoFocus>
          {t('common.continue')}
        </Button>
      </div>
    </div>
  );
}
