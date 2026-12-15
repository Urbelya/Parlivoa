/**
 * Lecteur de scènes immersives : décor animé + personnages + dialogue audio sous-titré +
 * choix / saisie libre / manipulation d'objets, piloté par la machine à états (engine/scene).
 */
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SCENES_BY_ID, CHARACTERS, VOCAB_BY_ID, type CharacterAction, type SceneDef, type SceneLine } from '../../content';
import { getNode, initScene, interpolate, sceneReducer, summarize, type SceneEventIn, type SceneState } from '../../engine/scene/machine';
import { SceneStage } from '../../art/scenes/SceneStage';
import type { PropState } from '../../content/types';
import { Momo } from '../../art/Momo';
import { Button, Confetti, IconButton, SpeakButton, TrText } from '../../components/ui';
import { Icon } from '../../components/icons';
import { navigate } from '../../app/router';
import { pauseSpeaking, priceSpoken, priceWritten, resumeSpeaking, speak, stopSpeaking } from '../../audio/speech';
import { sfx } from '../../audio/sfx';
import { finishScene, recordAttempt } from '../../engine/progress/actions';
import { useData } from '../../storage/store';
import { AccentKeys } from '../exercise/ExerciseView';

export default function ScenePlayer({ id }: { id: string }) {
  const def = SCENES_BY_ID.get(id);
  const { t } = useTranslation();
  const [run, setRun] = useState(0);
  if (!def)
    return (
      <div className="p-6">
        <Button onClick={() => navigate('/adventure')}>{t('lesson.backToMap')}</Button>
      </div>
    );
  return <SceneInner def={def} key={`${id}-${run}`} onRestart={() => setRun((r) => r + 1)} />;
}

/** Personnage principal : celui qui parle à l'apprenant (premier personnage humain de la scène). */
function hostOf(def: SceneDef) {
  const id = def.characters.find((c) => c.id !== 'momo')?.id ?? 'camille';
  return CHARACTERS[id as keyof typeof CHARACTERS] ?? CHARACTERS.camille;
}

const fmtSpoken = (name: string, v: number | boolean | string) => (name === 'total' ? priceSpoken(Number(v)) : String(v));
const fmtWritten = (name: string, v: number | boolean | string) => (name === 'total' ? priceWritten(Number(v)) : String(v));

function SceneInner({ def, onRestart }: { def: SceneDef; onRestart: () => void }) {
  const { t } = useTranslation();
  const settings = useData((d) => d.settings);
  const reducer = useCallback((s: SceneState, e: SceneEventIn) => sceneReducer(def, s, e), [def]);
  const [state, dispatch] = useReducer(reducer, def, initScene);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [showTr, setShowTr] = useState(settings.showTranslationsByDefault);
  const [slow, setSlow] = useState(false);
  const [talking, setTalking] = useState(false);
  const [stage, setStage] = useState<{ shot: 'wide' | 'medium' | 'close'; props: Record<string, PropState>; priceVar: string | null }>(() => ({
    shot: 'wide',
    props: { ...def.stage },
    priceVar: null,
  }));
  const [mode, setMode] = useState<'choose' | 'write'>('choose');
  const [result, setResult] = useState<{ xp: number; shards: number; trophies: string[] } | null>(null);
  const logged = useRef(0);
  const node = getNode(def, state.nodeId);
  const host = hostOf(def);
  const hostVoice = host.voice;

  const say = useCallback(
    (text: string, rateMul = 1) => {
      if (paused) return;
      void speak(interpolate(text, state.vars, fmtSpoken), {
        rate: (slow ? 0.7 : 1) * rateMul,
        pitch: hostVoice.pitch,
        prefer: hostVoice.prefer,
        onStart: () => setTalking(true),
        onEnd: () => setTalking(false),
      });
    },
    [paused, slow, state.vars, hostVoice],
  );

  // Entrée dans un nœud : évènements visuels, sons, voix.
  useEffect(() => {
    if (!started || node.type !== 'line') return;
    for (const ev of node.events ?? []) {
      if (ev.kind === 'camera') setStage((s) => ({ ...s, shot: ev.shot }));
      if (ev.kind === 'prop') setStage((s) => ({ ...s, props: { ...s.props, [ev.prop]: ev.state } }));
      if (ev.kind === 'price') setStage((s) => ({ ...s, priceVar: ev.var }));
      if (ev.kind === 'sfx') sfx[ev.sound]();
    }
    if (node.speaker !== 'narrator') {
      const id = setTimeout(() => say(node.fr), 350);
      return () => clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.nodeId, started]);

  // Réaction du personnage à une erreur : elle reformule à voix haute.
  useEffect(() => {
    if (state.reaction) say(state.reaction.fr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.reaction]);

  // Journalisation des réponses (répétition espacée, carnet d'erreurs).
  useEffect(() => {
    const fresh = state.log.slice(logged.current);
    logged.current = state.log.length;
    for (const e of fresh) {
      recordAttempt({
        source: 'scene',
        refId: def.id,
        exerciseId: `${def.id}/${e.nodeId}`,
        exerciseType: e.kind === 'choice' ? 'scene_choice' : e.kind === 'input' ? 'scene_input' : 'scene_pay',
        knowledge: e.knowledge,
        dimension: 'context',
        skill: e.kind === 'input' ? 'writing' : e.kind === 'pay' ? 'listening' : 'reading',
        verdict: e.grade,
        given: e.kind === 'pay' ? priceWritten(Number(e.given)) : e.given,
        expected: e.kind === 'pay' && e.expected ? priceWritten(Number(e.expected)) : e.expected,
        firstTry: e.attempt === 1,
      });
      if (e.grade === 'wrong') sfx.soft();
      else sfx.correct();
    }
  }, [state.log, def.id]);

  // Fin de scène → récompenses (idempotentes).
  useEffect(() => {
    if (state.status === 'ended' && !result) {
      const sum = summarize(state);
      setResult(finishScene(def.id, def.rewards, sum.unaided));
      if (settings.celebrations) sfx.celebrate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status]);

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => setMode('choose'), [state.nodeId]);

  const hostAction: CharacterAction = state.reaction?.action ?? (node.type === 'line' && node.speaker === host.id ? node.action ?? 'talk' : node.type === 'pay' ? 'idle' : 'listen');

  const togglePause = () => {
    if (paused) resumeSpeaking();
    else pauseSpeaking();
    setPaused(!paused);
  };

  if (!started) return <SceneIntro def={def} onStart={() => { sfx.bell(); setStarted(true); }} />;
  if (state.status === 'ended' && result) return <SceneSummary def={def} state={state} result={result} onRestart={onRestart} />;

  const showPrice = stage.priceVar && node.type === 'pay' ? (state.attempts[node.id] ?? 0) >= 1 || state.hintVisible : stage.priceVar !== null && node.type !== 'pay' && state.nodeId !== 'price';
  const lastLine = [...def.nodes].reverse().find((n): n is SceneLine => n.type === 'line' && n.speaker !== 'narrator' && state.expressions.length >= 0 && (n.id === state.nodeId || isBefore(def, n.id, state.nodeId)));

  return (
    <div className="flex min-h-dvh flex-col bg-night">
      {/* Barre de contrôle */}
      <header className="z-20 flex items-center gap-2 px-3 pb-2 pt-[calc(var(--safe-top)+8px)] text-cream">
        <IconButton icon="close" label={t('scene.exit')} onClick={() => (confirm(t('lesson.quitConfirm')) ? navigate('/adventure') : null)} />
        <p className="min-w-0 flex-1 truncate font-display text-lg font-extrabold" lang="fr">
          {def.title.fr}
        </p>
        <IconButton icon={paused ? 'play' : 'pause'} label={paused ? t('scene.resume') : t('scene.pause')} onClick={togglePause} />
        <IconButton icon="snail" label={t('scene.slow')} active={slow} onClick={() => setSlow(!slow)} />
        <IconButton icon="translate" label={t('scene.translation')} active={showTr} onClick={() => setShowTr(!showTr)} />
      </header>

      {/* Scène animée */}
      <div className="relative aspect-[400/300] w-full overflow-hidden bg-cream">
        <SceneStage
          setting={def.setting}
          title={t('scene.stage', { title: def.title.fr })}
          shot={stage.shot}
          actor={{ id: host.id, action: hostAction, talking }}
          props={stage.props}
          price={showPrice && stage.priceVar ? Number(state.vars[stage.priceVar]) : null}
          paused={paused}
          onTapItem={(vid) => {
            const v = VOCAB_BY_ID.get(vid);
            if (v) void speak(v.fr);
          }}
        />
        {state.hintVisible && (node.type === 'choice' || node.type === 'pay') && (
          <div className="absolute bottom-2 left-2 right-2 flex items-end gap-2 anim-pop">
            <Momo mood="explain" size={64} />
            <div className="rounded-2xl rounded-bl-none bg-white/95 p-3 text-sm shadow-soft">
              <TrText tr={node.hint} as="p" />
            </div>
          </div>
        )}
      </div>

      {/* Panneau de dialogue */}
      <section className="flex flex-1 flex-col rounded-t-3xl bg-cream px-4 pb-safe pt-4" aria-live="polite">
        {state.reaction && (
          <DialogueBubble speaker={host.name} fr={state.reaction.fr} tr={state.reaction.tr} showTr={showTr} vars={state.vars} onReplay={() => say(state.reaction!.fr)} onSlow={() => say(state.reaction!.fr, 0.7)} />
        )}
        {state.feedback && (
          <div className={`mb-3 rounded-2xl p-3 ${state.feedback.grade === 'minor' ? 'bg-[#FFF3CD]' : 'bg-orange-light'}`} role="status">
            <Icon name="lightbulb" size={18} className="mr-1 inline text-orange-ink" />
            <TrText tr={state.feedback.text} />
          </div>
        )}

        {node.type === 'line' && (
          <>
            {node.speaker === 'narrator' ? (
              <div className="mb-3 rounded-2xl bg-white p-4 shadow-soft">
                <p className="text-xs font-bold uppercase tracking-wide text-night/60">{t('scene.narrator')}</p>
                <TrText tr={node.tr} as="p" className="text-lg" />
                <p className="mt-1 text-night/70" lang="fr">
                  {node.fr}
                </p>
              </div>
            ) : (
              <DialogueBubble speaker={CHARACTERS[node.speaker as keyof typeof CHARACTERS]?.name ?? node.speaker} fr={node.fr} tr={node.tr} showTr={showTr} vars={state.vars} onReplay={() => say(node.fr)} onSlow={() => say(node.fr, 0.7)} />
            )}
            <Button block className="mt-auto" onClick={() => { stopSpeaking(); dispatch({ type: 'ADVANCE' }); }}>
              {t('common.continue')}
            </Button>
          </>
        )}

        {node.type === 'choice' && (
          <div className="flex flex-1 flex-col">
            {!state.reaction && lastLine && (
              <DialogueBubble compact speaker={host.name} fr={lastLine.fr} tr={lastLine.tr} showTr={showTr} vars={state.vars} onReplay={() => say(lastLine.fr)} onSlow={() => say(lastLine.fr, 0.7)} />
            )}
            <p className="mb-2 font-display text-lg font-extrabold text-turquoise-ink">{t('scene.yourTurn')}</p>
            {node.prompt && <TrText tr={node.prompt} as="p" className="mb-2 text-night/80" />}
            {mode === 'choose' ? (
              <div className="space-y-2" role="group" aria-label={t('scene.yourTurn')}>
                {node.options.map((o) => {
                  const tried = state.triedWrong[node.id]?.includes(o.id);
                  return (
                    <div key={o.id} className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={tried}
                        onClick={() => {
                          stopSpeaking();
                          void speak(o.fr, { rate: 1.05 });
                          dispatch({ type: 'DISMISS' });
                          dispatch({ type: 'CHOOSE', optionId: o.id });
                        }}
                        className={`min-h-[56px] flex-1 rounded-2xl border-2 px-4 py-2 text-left font-semibold transition active:scale-[0.99] ${tried ? 'border-transparent bg-night/5 text-night/40 line-through' : 'border-night/10 bg-white'}`}
                      >
                        <span lang="fr" className="block">
                          {o.fr}
                        </span>
                        {showTr && <TrText tr={o.tr} className="block text-sm font-normal text-night/65" showStatus={false} />}
                      </button>
                      <SpeakButton text={o.fr} size="sm" />
                    </div>
                  );
                })}
              </div>
            ) : (
              <FreeInput onSend={(text) => { dispatch({ type: 'DISMISS' }); dispatch({ type: 'INPUT', text }); }} />
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {node.freeInput && (
                <button type="button" onClick={() => setMode(mode === 'choose' ? 'write' : 'choose')} className="min-h-11 rounded-full bg-white px-4 text-sm font-semibold shadow-soft">
                  <Icon name={mode === 'choose' ? 'chat' : 'check'} size={16} className="mr-1 inline" />
                  {mode === 'choose' ? t('scene.writeInstead') : t('scene.chooseInstead')}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: 'REPEAT' });
                  void speak('Pardon ? Vous pouvez répéter ?', { rate: 1 });
                  setTimeout(() => lastLine && say(lastLine.fr, 0.75), 2200);
                }}
                className="min-h-11 rounded-full bg-white px-4 text-sm font-semibold shadow-soft"
                lang="fr"
              >
                <Icon name="repeat" size={16} className="mr-1 inline" />
                Pardon ? Vous pouvez répéter ?
              </button>
              {!state.hintVisible && (
                <button type="button" onClick={() => dispatch({ type: 'HINT' })} className="min-h-11 rounded-full bg-sky px-4 text-sm font-semibold">
                  <Icon name="lightbulb" size={16} className="mr-1 inline" />
                  {t('scene.hint')}
                </button>
              )}
            </div>
          </div>
        )}

        {node.type === 'pay' && <PayPanel coins={node.coins} onPay={(c) => { dispatch({ type: 'DISMISS' }); dispatch({ type: 'PAY', cents: c }); }} onHint={() => dispatch({ type: 'HINT' })} hintVisible={state.hintVisible} onReplay={() => lastLine && say(lastLine.fr)} onSlow={() => lastLine && say(lastLine.fr, 0.65)} />}
      </section>
    </div>
  );
}

function isBefore(def: SceneDef, a: string, b: string) {
  return def.nodes.findIndex((n) => n.id === a) < def.nodes.findIndex((n) => n.id === b);
}

function DialogueBubble({ speaker, fr, tr, showTr, vars, onReplay, onSlow, compact }: { speaker: string; fr: string; tr: SceneLine['tr']; showTr: boolean; vars: SceneState['vars']; onReplay: () => void; onSlow: () => void; compact?: boolean }) {
  const { t } = useTranslation();
  const text = interpolate(fr, vars, fmtSpoken);
  const trText = Object.fromEntries(Object.entries(tr).map(([k, v]) => [k, { ...v!, text: interpolate(v!.text, vars, fmtWritten) }]));
  return (
    <div className={`mb-3 rounded-2xl bg-white shadow-soft ${compact ? 'p-3' : 'p-4'}`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-turquoise-ink">{speaker}</p>
          <p className={`${compact ? 'text-lg' : 'text-xl'} font-semibold`} lang="fr">
            {text}
          </p>
          {showTr && <TrText tr={trText} as="p" className="mt-1 text-night/75" />}
        </div>
        <div className="flex flex-col gap-2">
          <button type="button" aria-label={t('scene.replayLine')} onClick={onReplay} className="flex h-11 w-11 items-center justify-center rounded-full bg-turquoise-ink text-white">
            <Icon name="speaker" size={20} />
          </button>
          {!compact && (
            <button type="button" aria-label={t('common.listenSlow')} onClick={onSlow} className="flex h-11 w-11 items-center justify-center rounded-full bg-sky">
              <Icon name="snail" size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function FreeInput({ onSend }: { onSend: (s: string) => void }) {
  const { t } = useTranslation();
  const [v, setV] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (v.trim()) onSend(v);
      }}
    >
      <div className="flex gap-2">
        <input value={v} onChange={(e) => setV(e.target.value)} lang="fr" autoCapitalize="sentences" autoCorrect="off" spellCheck={false} enterKeyHint="send" placeholder={t('ex.typeHere')} aria-label={t('ex.typeHere')} className="min-h-[56px] min-w-0 flex-1 rounded-2xl border-2 border-night/15 bg-white px-4 text-lg" />
        <Button type="submit" disabled={!v.trim()} aria-label={t('scene.send')}>
          <Icon name="check" />
        </Button>
      </div>
      <AccentKeys onKey={(k) => setV((x) => x + k)} />
    </form>
  );
}

const COIN_STYLE: Record<number, { label: string; fill: string; ring: string; r: number }> = {
  200: { label: '2 €', fill: '#F5C04A', ring: '#C9CED6', r: 30 },
  100: { label: '1 €', fill: '#C9CED6', ring: '#F5C04A', r: 28 },
  50: { label: '50 c', fill: '#E0B252', ring: '#E0B252', r: 26 },
  20: { label: '20 c', fill: '#E0B252', ring: '#E0B252', r: 24 },
  10: { label: '10 c', fill: '#E0B252', ring: '#E0B252', r: 22 },
};
/** Billets (couleurs inspirées des billets en euros, dessin simplifié original). */
const NOTE_STYLE: Record<number, { label: string; fill: string; ink: string }> = {
  500: { label: '5 €', fill: '#C9CED6', ink: '#5B6B84' },
  1000: { label: '10 €', fill: '#F2B6A8', ink: '#A8483A' },
  2000: { label: '20 €', fill: '#A9C8E8', ink: '#2E4C78' },
};
const moneyLabel = (v: number) => COIN_STYLE[v]?.label ?? NOTE_STYLE[v]?.label ?? priceWritten(v);

function Coin({ v, small }: { v: number; small?: boolean }) {
  const n = NOTE_STYLE[v];
  if (n) {
    const w = small ? 64 : 92;
    return (
      <svg viewBox="0 0 92 50" width={w} height={(w * 50) / 92} aria-hidden="true">
        <rect x="1" y="1" width="90" height="48" rx="5" fill={n.fill} stroke={n.ink} strokeWidth="2" />
        <circle cx="70" cy="25" r="14" fill="#FFFFFF" opacity="0.45" />
        <path d="M8 40 h30" stroke={n.ink} strokeWidth="2" opacity="0.5" />
        <text x="10" y="28" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="18" fill={n.ink}>
          {n.label}
        </text>
      </svg>
    );
  }
  const s = COIN_STYLE[v]!;
  return (
    <svg viewBox="-32 -32 64 64" width={s.r * 2} height={s.r * 2} aria-hidden="true">
      <circle r={s.r} fill={s.ring} />
      <circle r={s.r - 6} fill={s.fill} />
      <text y="5" textAnchor="middle" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize={s.r > 26 ? 15 : 12} fill="#10233F">
        {s.label}
      </text>
    </svg>
  );
}

function PayPanel({ coins, onPay, onHint, hintVisible, onReplay, onSlow }: { coins: number[]; onPay: (c: number) => void; onHint: () => void; hintVisible: boolean; onReplay: () => void; onSlow: () => void }) {
  const { t } = useTranslation();
  const [given, setGiven] = useState<number[]>([]);
  const sum = given.reduce((a, b) => a + b, 0);
  return (
    <div className="flex flex-1 flex-col">
      <p className="font-display text-lg font-extrabold text-turquoise-ink">{t('scene.pay')}</p>
      <p className="mb-3 text-night/75">{t('scene.tapCoins')}</p>
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" onClick={onReplay} className="min-h-11 whitespace-nowrap rounded-full bg-turquoise-ink px-4 font-semibold text-white">
          <Icon name="speaker" size={16} className="mr-1 inline" />
          {t('common.replay')}
        </button>
        <button type="button" onClick={onSlow} className="min-h-11 whitespace-nowrap rounded-full bg-sky px-4 font-semibold">
          <Icon name="snail" size={16} className="mr-1 inline" />
          {t('scene.slow')}
        </button>
        {!hintVisible && (
          <button type="button" onClick={onHint} className="min-h-11 whitespace-nowrap rounded-full bg-white px-4 font-semibold shadow-soft">
            <Icon name="lightbulb" size={16} className="mr-1 inline" />
            {t('scene.hint')}
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-[#E9D9BE] p-3" role="group" aria-label={t('scene.tapCoins')}>
        {coins.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={moneyLabel(c)}
            onClick={() => {
              sfx.coins();
              setGiven([...given, c]);
            }}
            className="rounded-full transition active:scale-90"
          >
            <Coin v={c} />
          </button>
        ))}
      </div>
      <div className="mt-3 flex min-h-[64px] flex-wrap items-center gap-1 rounded-2xl border-2 border-dashed border-night/25 p-2" aria-live="polite">
        {given.map((c, i) => (
          <button key={i} type="button" aria-label={`− ${moneyLabel(c)}`} onClick={() => setGiven(given.filter((_, j) => j !== i))} className="scale-75">
            <Coin v={c} small />
          </button>
        ))}
        <span className="ml-auto font-display text-xl font-extrabold">{t('scene.yourPayment', { amount: priceWritten(sum) })}</span>
      </div>
      <div className="mt-auto flex gap-2 pt-4">
        <Button variant="secondary" disabled={!given.length} onClick={() => setGiven([])}>
          {t('scene.reset')}
        </Button>
        <Button block disabled={!sum} onClick={() => { onPay(sum); setGiven([]); }}>
          {t('scene.givePay')}
        </Button>
      </div>
    </div>
  );
}

function SceneIntro({ def, onStart }: { def: SceneDef; onStart: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-dvh flex-col bg-night text-cream">
      <header className="flex items-center gap-2 px-3 pt-[calc(var(--safe-top)+8px)]">
        <IconButton icon="close" label={t('scene.exit')} onClick={() => navigate('/adventure')} />
      </header>
      <div className="relative mx-4 mt-3 aspect-[400/300] overflow-hidden rounded-3xl">
        <SceneStage setting={def.setting} title={def.title.fr} shot="wide" actor={{ id: hostOf(def).id, action: 'idle', talking: false }} props={{ ...def.stage }} price={null} />
      </div>
      <div className="flex flex-1 flex-col px-5 pb-safe pt-5">
        <h1 className="font-display text-3xl font-extrabold" lang="fr">
          {def.title.fr}
        </h1>
        <TrText tr={def.title.tr} as="p" className="text-lg text-cream/80" />
        <h2 className="mt-4 font-semibold">{t('scene.objectives')}</h2>
        <ul className="mt-1 space-y-1">
          {def.objectives.map((o) => (
            <li key={o.fr} className="flex gap-2">
              <Icon name="check" className="mt-1 shrink-0 text-orange" />
              <TrText tr={o.tr} />
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-6">
          <Button block icon="play" onClick={onStart}>
            {t('scene.start')}
          </Button>
        </div>
      </div>
    </div>
  );
}

function SceneSummary({ def, state, result, onRestart }: { def: SceneDef; state: SceneState; result: { xp: number; shards: number; trophies: string[] }; onRestart: () => void }) {
  const { t } = useTranslation();
  const celebrations = useData((d) => d.settings.celebrations);
  const sum = useMemo(() => summarize(state), [state]);
  const variant = def.variants?.[0];
  const original = def.variantOf;
  return (
    <div className="relative min-h-dvh bg-cream px-5 pb-safe pt-[calc(var(--safe-top)+16px)]">
      {celebrations && <Confetti />}
      <div className="mx-auto max-w-xl">
        <div className="flex flex-col items-center text-center">
          <Momo mood="celebrate" size={140} />
          <h1 className="font-display text-3xl font-extrabold">{t('scene.summaryTitle')}</h1>
          <p className="mt-1">{t('scene.firstTry', { ok: sum.firstTry, total: sum.interactions })}</p>
          {sum.unaided && <p className="mt-2 rounded-full bg-gold/40 px-3 py-1 font-bold">{t('scene.unaided')}</p>}
          <p className="mt-2 font-semibold text-turquoise-ink">{t('scene.xpEarned', { xp: result.xp, shards: result.shards })}</p>
        </div>

        <h2 className="mt-6 font-display text-xl font-extrabold">{t('scene.expressions')}</h2>
        <ul className="mt-2 space-y-2">
          {sum.expressions.map((id) => {
            const v = VOCAB_BY_ID.get(id);
            if (!v) return null;
            return (
              <li key={id} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-soft">
                <SpeakButton text={v.fr} size="sm" />
                <div className="min-w-0">
                  <p className="font-semibold" lang="fr">
                    {v.fr}
                  </p>
                  <TrText tr={v.tr} className="text-sm text-night/75" />
                </div>
              </li>
            );
          })}
        </ul>

        <h2 className="mt-6 font-display text-xl font-extrabold">{t('scene.successes')}</h2>
        <ul className="mt-2 space-y-1">
          {sum.successes.map((e, i) => (
            <li key={i} className="flex gap-2">
              <Icon name="check" className="mt-1 shrink-0 text-success" />
              <span lang="fr">{e.kind === 'pay' ? priceWritten(Number(e.given)) : e.given}</span>
            </li>
          ))}
        </ul>

        {sum.errors.length > 0 && (
          <>
            <h2 className="mt-6 font-display text-xl font-extrabold">{t('scene.errors')}</h2>
            <ul className="mt-2 space-y-2">
              {sum.errors.map((e, i) => {
                const n = getNode(def, e.nodeId);
                const opt = n.type === 'choice' ? n.options.find((o) => o.fr === e.given) : undefined;
                const expl = opt?.feedback ?? (n.type === 'choice' || n.type === 'pay' ? n.hint : undefined);
                return (
                  <li key={i} className="rounded-2xl bg-orange-light/70 p-3">
                    <p className="line-through decoration-orange-ink/60" lang="fr">
                      {e.kind === 'pay' ? priceWritten(Number(e.given)) : e.given}
                    </p>
                    {e.expected && (
                      <p className="font-semibold" lang="fr">
                        → {e.kind === 'pay' ? priceWritten(Number(e.expected)) : e.expected}
                      </p>
                    )}
                    {expl && <TrText tr={expl} as="p" className="mt-1 text-sm" />}
                  </li>
                );
              })}
            </ul>
          </>
        )}

        {sum.toReview.length > 0 && (
          <>
            <h2 className="mt-6 font-display text-xl font-extrabold">{t('scene.toReview')}</h2>
            <p className="mt-1" lang="fr">
              {sum.toReview.map((k) => VOCAB_BY_ID.get(k)?.fr ?? k).join(' · ')}
            </p>
          </>
        )}

        <div className="mt-8 space-y-3 pb-6">
          {variant && (
            <Button block icon="sparkle" onClick={() => navigate(`/scene/${variant}`)}>
              {t('scene.playVariant')}
            </Button>
          )}
          {original && (
            <Button block variant="secondary" onClick={() => navigate(`/scene/${original}`)}>
              {t('scene.again')} : <span lang="fr">{def.variantOf}</span>
            </Button>
          )}
          <Button block variant="secondary" icon="repeat" onClick={onRestart}>
            {t('scene.again')}
          </Button>
          <Button block variant="ghost" onClick={() => navigate('/adventure')}>
            {t('lesson.backToMap')}
          </Button>
        </div>
      </div>
    </div>
  );
}
