import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useData } from '../../storage/store';
import { addFeedback } from '../../engine/progress/actions';
import { Button, Card, Screen, useToast } from '../../components/ui';
import type { FeedbackEntry } from '../../engine/progress/model';

const CATS: FeedbackEntry['category'][] = ['translation', 'pronunciation', 'instruction', 'difficulty', 'graphics', 'animation', 'technical', 'idea'];

export default function Feedback() {
  const { t, i18n } = useTranslation();
  const list = useData((d) => d.feedback);
  const [cat, setCat] = useState<FeedbackEntry['category']>('translation');
  const [context, setContext] = useState('');
  const [message, setMessage] = useState('');
  const { node, show } = useToast();

  const share = async () => {
    const text = list.map((f) => `[${f.category}] ${new Date(f.at).toISOString().slice(0, 10)} — ${f.context}\n${f.message}`).join('\n\n');
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Parlivoa — retours', text });
      } catch {
        /* annulé */
      }
    } else {
      await navigator.clipboard?.writeText(text);
      show('📋');
    }
  };

  return (
    <Screen title={t('feedbackForm.title')} back="/profile">
      <p className="text-night/75">{t('feedbackForm.intro')}</p>
      <form
        className="mt-3 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!message.trim()) return;
          addFeedback({ category: cat, context: context.trim(), message: message.trim(), locale: i18n.language as FeedbackEntry['locale'] });
          setMessage('');
          setContext('');
          show(t('feedbackForm.saved'));
        }}
      >
        <fieldset>
          <legend className="font-semibold">{t('feedbackForm.category')}</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {CATS.map((c) => (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`min-h-11 rounded-full px-3 text-sm font-semibold ${cat === c ? 'bg-turquoise-ink text-white' : 'bg-white shadow-soft'}`}>
                {t(`feedbackForm.categories.${c}`)}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="font-semibold">{t('feedbackForm.context')}</span>
          <input value={context} onChange={(e) => setContext(e.target.value)} maxLength={120} className="mt-1 min-h-11 w-full rounded-xl border-2 border-night/10 bg-white px-3" />
        </label>
        <label className="block">
          <span className="font-semibold">{t('feedbackForm.message')}</span>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} maxLength={2000} className="mt-1 w-full rounded-xl border-2 border-night/10 bg-white p-3" />
        </label>
        <Button type="submit" block disabled={!message.trim()}>
          {t('feedbackForm.save')}
        </Button>
      </form>
      {list.length > 0 && (
        <Card className="mt-5">
          <p className="font-semibold">{t('feedbackForm.list', { count: list.length })}</p>
          <ul className="mt-2 space-y-2 text-sm">
            {list.slice(-5).reverse().map((f) => (
              <li key={f.id} className="rounded-xl bg-cream p-2">
                <span className="font-semibold">{t(`feedbackForm.categories.${f.category}`)}</span> — {f.message}
              </li>
            ))}
          </ul>
          <Button variant="secondary" icon="share" className="mt-3" onClick={() => void share()}>
            {t('feedbackForm.share')}
          </Button>
          <p className="mt-1 text-xs text-night/60">{t('feedbackForm.shareNote')}</p>
        </Card>
      )}
      {node}
    </Screen>
  );
}
