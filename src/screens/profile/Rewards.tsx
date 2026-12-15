import { useTranslation } from 'react-i18next';
import { useData } from '../../storage/store';
import { totals } from '../../engine/progress/learning';
import { SHOP, buyItem, equipItem, spentShards } from '../../engine/progress/actions';
import { Momo, momoGear } from '../../art/Momo';
import { Button, Card, Screen, useToast } from '../../components/ui';
import { Icon } from '../../components/icons';

const TROPHIES = ['trophy.first-word', 'trophy.first-lesson', 'trophy.first-scene', 'trophy.unaided-conversation', 'trophy.retention', 'trophy.comeback', 'trophy.first-mission'] as const;

export default function Rewards() {
  const { t, i18n } = useTranslation();
  const d = useData((x) => x);
  const balance = totals(d).shards - spentShards(d.wallet.owned);
  const eq = d.wallet.equipped;
  const { node, show } = useToast();
  const isEquipped = (id: string) => Object.values(eq).includes(id);
  return (
    <Screen title={`${t('profile.trophies')} · ${t('profile.shop')}`} back="/profile">
      <h2 className="font-display text-xl font-extrabold">{t('profile.trophies')}</h2>
      <ul className="mt-2 grid grid-cols-2 gap-2">
        {TROPHIES.map((id) => {
          const at = d.trophies[id];
          return (
            <Card as="li" key={id} className={`!p-3 ${at ? '' : 'opacity-60'}`}>
              <Icon name="trophy" className={at ? 'text-gold' : 'text-night/30'} size={28} />
              <p className="font-semibold">{t(`trophy.${id}.name`)}</p>
              <p className="text-sm text-night/70">{t(`trophy.${id}.desc`)}</p>
              <p className="mt-1 text-xs text-night/55">{at ? new Date(at).toLocaleDateString(i18n.language === 'fr' ? 'fr-FR' : undefined) : t('trophy.locked')}</p>
            </Card>
          );
        })}
      </ul>

      <h2 className="mt-6 font-display text-xl font-extrabold">{t('profile.shop')}</h2>
      <p className="text-sm text-night/70">{t('shop.intro')}</p>
      <div className="mt-3 flex items-center gap-3">
        <Momo mood="success" size={110} {...momoGear(eq)} />
        <p className="rounded-full bg-white px-4 py-2 font-bold shadow-soft">
          <Icon name="sparkle" size={18} className="mr-1 inline text-orange-ink" />
          {t('shop.balance', { count: balance })}
        </p>
      </div>
      <ul className="mt-3 space-y-2">
        {SHOP.map((it) => {
          const owned = d.wallet.owned.includes(it.id);
          const on = isEquipped(it.id);
          return (
            <Card as="li" key={it.id} className="flex items-center gap-3 !p-3">
              <span className="flex-1 font-semibold">{t(`shop.items.${it.id}`)}</span>
              {owned ? (
                <Button variant={on ? 'secondary' : 'turquoise'} onClick={() => equipItem(it.id, !on)} disabled={on && it.slot === 'scarf' && it.id === 'scarf.turquoise'}>
                  {on ? (it.slot === 'scarf' ? t('shop.equipped') : t('shop.unequip')) : t('shop.equip')}
                </Button>
              ) : (
                <Button variant="secondary" onClick={() => (buyItem(it.id) ? show(t('shop.equipped')) : show(t('shop.notEnough')))} disabled={balance < it.price}>
                  {t('shop.buy', { price: it.price })}
                </Button>
              )}
            </Card>
          );
        })}
      </ul>
      {node}
    </Screen>
  );
}
