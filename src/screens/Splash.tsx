import { LogoMark } from '../art/logo/Logo';

/** Écran de lancement cohérent avec les images de démarrage iOS. */
export function Splash({ inline = false }: { inline?: boolean }) {
  return (
    <div className={`flex ${inline ? 'min-h-[60dvh] bg-cream' : 'min-h-dvh bg-night'} flex-col items-center justify-center gap-4`} aria-busy="true" aria-label="Parlivoa">
      <div className="anim-float">
        <LogoMark size={inline ? 64 : 120} dark={!inline} />
      </div>
      {!inline && (
        <>
          <p className="font-display text-4xl font-extrabold text-cream">Parlivoa</p>
          <p className="text-cream/80" lang="fr">
            Un mot aujourd’hui, un monde demain
          </p>
        </>
      )}
    </div>
  );
}
