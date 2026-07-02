// ============================================================
// CONFIGURACIÓN DE PRODUCCIÓN - FP Games Studio
// Package: com.fpgames.quienes
// ============================================================

export const IS_PRODUCTION = false;

// ============================================================
// IDs de AdMob - PRODUCCIÓN (FP Games Studio)
// ============================================================
// Cuando cambies IS_PRODUCTION a true, reemplaza estos IDs
// con los IDs reales de tu cuenta de AdMob:
// Banner:       ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY
// Rewarded:     ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY

export const AD_MOB_IDS = {
  banner: IS_PRODUCTION
    ? 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY'
    : 'ca-app-pub-3940256099942544/6300978111',
  rewarded: IS_PRODUCTION
    ? 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY'
    : 'ca-app-pub-3940256099942544/5224354917',
};

// ============================================================
// Paleta "Noche de Secretos" como Tailwind custom
// ============================================================
// Usar en className: bg-qp-primary, text-qp-contrast, etc.

export const COLORS = {
  primaryBg: '#2B1B3D',
  emphasis: '#FF2A7A',
  contrast: '#CCFF00',
  text: '#F5F5F5',
};

// ============================================================
// Clases Tailwind Neo-Brutalistas reutilizables
// ============================================================
// Aplicar en className directamente:
//   className={neoCard}        → tarjeta blanca con borde negro y sombra
//   className={neoButtonPink}  → botón rosa magenta Neo-Brutal
//   className={neoButtonYellow}→ botón amarillo neón Neo-Brutal

export const neoCard = 'bg-white border-4 border-black shadow-[4px_4px_0px_0px_#000] rounded-xl';

export const neoButtonPink =
  'bg-qp-emphasis text-qp-text border-4 border-black shadow-[4px_4px_0px_0px_#000] rounded-lg px-6 py-3 font-bold text-lg hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer';

export const neoButtonYellow =
  'bg-qp-contrast text-qp-primary border-4 border-black shadow-[4px_4px_0px_0px_#000] rounded-lg px-6 py-3 font-bold text-lg hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer';

export const neoButtonOutline =
  'bg-transparent text-qp-text border-2 border-qp-text rounded-lg px-6 py-3 font-bold hover:bg-white/10 transition-all cursor-pointer';
