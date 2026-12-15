import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LESSONS, VOCAB } from '../../content';
import { useData } from '../../storage/store';
import { normalize } from '../../engine/exercises/check';
import { addToReview, toggleFavorite } from '../../engine/progress/actions';
import { Screen, SpeakButton, TrText, useToast } from '../../components/ui';
import { Icon } from '../../components/icons';
import { Illustration } from '../../art/props/Illustration';

const NONE: string[] = [];
const lessonsOf = (id: string) => LESSONS.filter((l) => l.vocab.includes(id)).map((l) => l.order);

export default function Dictionary() {
  const { t } = useTranslation();
  const favs = useData((d) => d.favorites ?? NONE);
  const knowledge = useData((d) => d.knowledge);
  const [q, setQ] = useState('');
  const [onlyFav, setOnlyFav] = useState(false);
  const { node: toast, show } = useToast();
  const list = useMemo(() => {
    const nq = normalize(q);
    return VOCAB.filter((v) => (!onlyFav || favs.includes(v.id)) && (!nq || normalize(v.fr).includes(nq) || Object.values(v.tr).some((x) => x?.text.includes(q.trim()) || (x?.translit && normalize(x.translit).includes(nq)))));
  }, [q, onlyFav, favs]);
  return (
    <Screen title={t('practice.dictionary')} back="/practice">
      <label className="relative block">
        <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-night/50" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('dictionary.search')} aria-label={t('dictionary.search')} className="min-h-12 w-full rounded-2xl border-2 border-night/10 bg-white pl-11 pr-3" />
      </label>
      <div className="mt-2 flex items-center gap-2">
        {[false, true].map((f) => (
          <button key={String(f)} type="button" aria-pressed={onlyFav === f} onClick={() => setOnlyFav(f)} className={`min-h-11 rounded-full px-4 font-semibold ${onlyFav === f ? 'bg-turquoise-ink text-white' : 'bg-white shadow-soft'}`}>
            {f ? t('dictionary.favorites') : t('dictionary.all')}
          </button>
        ))}
        <span className="ml-auto text-sm text-night/60">{t('dictionary.count', { count: list.length })}</span>
      </div>
      <p className="mt-1 text-xs text-night/60">{t('dictionary.offline')}</p>
      {!list.length && <p className="mt-4 text-night/70">{t('dictionary.noResults')}</p>}
      <ul className="mt-3 space-y-2">
        {list.map((v) => {
          const fav = favs.includes(v.id);
          return (
            <li key={v.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-soft">
              {v.image ? <Illustration name={v.image} size={48} /> : <SpeakButton text={v.fr} size="sm" />}
              <div className="min-w-0 flex-1">
                <p className="font-semibold" lang="fr">
                  {v.article ? `${v.article} ` : ''}
                  {v.fr}
                  {v.gender && <span className="ml-1 text-xs font-normal text-night/60">({t(`lesson.gender.${v.gender}`)})</span>}
                </p>
                <TrText tr={v.tr} className="text-sm text-night/75" />
                <p className="text-xs text-night/55">
                  {t('dictionary.inLessons')} {lessonsOf(v.id).join(', ') || '—'}
                </p>
              </div>
              {v.image && <SpeakButton text={v.fr} size="sm" />}
              <button type="button" aria-pressed={fav} aria-label={fav ? t('dictionary.removeFav') : t('dictionary.addFav')} onClick={() => toggleFavorite(v.id)} className="flex h-11 w-11 items-center justify-center rounded-full">
                <Icon name="heart" className={fav ? 'fill-orange text-orange-ink' : 'text-night/40'} />
              </button>
              {!knowledge[v.id] && (
                <button type="button" aria-label={t('dictionary.addReview')} onClick={() => { addToReview(v.id); show(t('dictionary.added')); }} className="flex h-11 w-11 items-center justify-center rounded-full bg-turquoise-light">
                  <Icon name="plus" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {toast}
    </Screen>
  );
}
