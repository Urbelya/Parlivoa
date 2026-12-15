import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getData, replaceData, resetAll, setData, flush, useData } from '../../storage/store';
import { requestPersistence, storageEstimate, storageMode } from '../../storage/db';
import { UI_LOCALES, setUiLocale } from '../../i18n';
import { mergeData, parseImport, toExport } from '../../engine/sync/merge';
import { frenchVoices, speak, speechStatus } from '../../audio/speech';
import { Button, Card, Screen, Toggle, useToast } from '../../components/ui';
import type { Profile, Settings as S } from '../../engine/progress/model';
import type { UiLocale } from '../../content/types';

const fmtBytes = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} Mo` : `${Math.round(n / 1e3)} Ko`);

export default function Settings() {
  const { t } = useTranslation();
  const profile = useData((d) => d.profile);
  const s = useData((d) => d.settings);
  const { node, show } = useToast();
  const [persist, setPersist] = useState<boolean | null>(null);
  const [usage, setUsage] = useState<string | null>(null);
  const [voices, setVoices] = useState(0);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void navigator.storage?.persisted?.().then(setPersist);
    void storageEstimate().then((e) => e && setUsage(fmtBytes(e.usage)));
    const upd = () => setVoices(frenchVoices().length);
    upd();
    speechSynthesis?.addEventListener?.('voiceschanged', upd);
    return () => speechSynthesis?.removeEventListener?.('voiceschanged', upd);
  }, []);

  const setS = (patch: Partial<S>) => setData((d) => ({ ...d, settings: { ...d.settings, ...patch, updatedAt: Date.now() } }));
  const setP = (patch: Partial<Profile>) => setData((d) => (d.profile ? { ...d, profile: { ...d.profile, ...patch, updatedAt: Date.now() } } : d));
  if (!profile) return null;

  const exportData = async () => {
    await flush();
    const blob = new Blob([JSON.stringify(toExport(getData(), Date.now()), null, 1)], { type: 'application/json' });
    const name = `parlivoa-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
    const f = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [f] })) {
      try {
        await navigator.share({ files: [f], title: 'Parlivoa' });
        return;
      } catch {
        /* annulé : on retombe sur le téléchargement */
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const importData = async (fl: File) => {
    try {
      const remote = parseImport(await fl.text());
      replaceData(mergeData(getData(), remote));
      show(t('settings.importOk'));
    } catch {
      show(t('settings.importError'));
    }
  };

  const reset = async () => {
    if (!confirm(t('settings.resetConfirm'))) return;
    await resetAll();
    location.hash = '/';
  };

  const voice = speechStatus();
  return (
    <Screen title={t('settings.title')} back="/profile">
      <Card>
        <Field label={t('settings.interface')}>
          <Select value={profile.uiLocale} onChange={(v) => { setP({ uiLocale: v as UiLocale }); setUiLocale(v as UiLocale); }} options={UI_LOCALES.map((l) => [l.code, `${l.native} (${l.latin})`])} />
        </Field>
        <Field label={t('settings.help')}>
          <Select value={profile.helpLocale} onChange={(v) => setP({ helpLocale: v as 'ne' | 'bo' })} options={[['ne', 'नेपाली (Népali)'], ['bo', 'བོད་སྐད། (Tibétain)']]} />
        </Field>
        {profile.helpLocale === 'bo' && (
          <Field label={t('settings.variety')} help={t('onboarding.varietyNote')}>
            <Select value={profile.tibetanVariety} onChange={(v) => setP({ tibetanVariety: v as Profile['tibetanVariety'] })} options={(['standard', 'lhasa', 'amdo', 'kham'] as const).map((k) => [k, t(`onboarding.variety.${k}`)])} />
          </Field>
        )}
        <Field label={t('settings.name')}>
          <input value={profile.displayName ?? ''} maxLength={30} onChange={(e) => setP({ displayName: e.target.value })} className="min-h-11 w-full rounded-xl border-2 border-night/10 bg-white px-3" autoComplete="given-name" />
        </Field>
        <Field label={t('settings.weekly')}>
          <Select value={String(profile.weeklyTarget)} onChange={(v) => setP({ weeklyTarget: Number(v) })} options={[2, 3, 4, 5, 6, 7].map((n) => [String(n), t('onboarding.weeklyN', { count: n })])} />
        </Field>
      </Card>

      <Card className="mt-3 space-y-1">
        <Toggle checked={s.showTranslit} onChange={(v) => setS({ showTranslit: v })} label={t('settings.translit')} />
        <Toggle checked={s.showTranslationsByDefault} onChange={(v) => setS({ showTranslationsByDefault: v })} label={t('settings.translations')} />
        <Toggle checked={s.reduceMotion} onChange={(v) => setS({ reduceMotion: v })} label={t('settings.motion')} />
        <Toggle checked={s.sound} onChange={(v) => setS({ sound: v })} label={t('settings.sound')} />
        <Toggle checked={s.celebrations} onChange={(v) => setS({ celebrations: v })} label={t('settings.celebrations')} />
        <Field label={t('settings.textSize')}>
          <Select value={String(s.textScale)} onChange={(v) => setS({ textScale: Number(v) as S['textScale'] })} options={[['1', 'A'], ['1.15', 'A+'], ['1.3', 'A++']]} />
        </Field>
      </Card>

      <Card className="mt-3">
        <Field label={`${t('settings.speechRate')} : ${s.speechRate.toFixed(2)}×`}>
          <input type="range" min={0.6} max={1.1} step={0.05} value={s.speechRate} onChange={(e) => setS({ speechRate: Number(e.target.value) })} className="w-full accent-[#08706E]" aria-label={t('settings.speechRate')} />
        </Field>
        <p className="mt-2 font-semibold">{t('settings.voice')}</p>
        <p className="text-sm text-night/75">{voice === 'ok' || voices > 0 ? t('settings.voiceOk') : t('settings.voiceMissing')}</p>
        <Button variant="secondary" className="mt-2" onClick={() => void speak('Bonjour, je m’appelle Camille. Bienvenue à la boulangerie !')}>
          {t('settings.voiceTest')}
        </Button>
      </Card>

      <Card className="mt-3">
        <p className="font-semibold">{t('settings.storage')}</p>
        <p className="mt-1 text-sm text-night/75">{t('settings.storageInfo')}</p>
        <p className="mt-1 text-sm">
          {storageMode === 'memory' ? t('app.memoryMode') : persist ? t('settings.persistent') : t('settings.notPersistent')}
          {usage && ` · ${t('settings.used', { used: usage })}`}
        </p>
        {!persist && storageMode !== 'memory' && (
          <Button variant="ghost" onClick={() => void requestPersistence().then(setPersist)}>
            {t('settings.persistent')} ?
          </Button>
        )}
        <div className="mt-3 grid gap-2">
          <Button variant="secondary" icon="download" onClick={() => void exportData()}>
            {t('settings.export')}
          </Button>
          <Button variant="secondary" icon="upload" onClick={() => file.current?.click()}>
            {t('settings.import')}
          </Button>
          <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importData(f); e.target.value = ''; }} />
          <Button variant="danger" icon="trash" onClick={() => void reset()}>
            {t('settings.reset')}
          </Button>
        </div>
      </Card>
      {node}
    </Screen>
  );
}

function Field({ label, help, children }: { label: string; help?: string; children: React.ReactNode }) {
  return (
    <label className="block py-2">
      <span className="mb-1 block font-semibold">{label}</span>
      {children}
      {help && <span className="mt-1 block text-sm text-night/65">{help}</span>}
    </label>
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: (readonly [string, string])[] }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="min-h-11 w-full rounded-xl border-2 border-night/10 bg-white px-3">
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}
