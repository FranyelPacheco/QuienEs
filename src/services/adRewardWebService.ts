import { IS_PRODUCTION } from '../config/constants';

export class AdRewardWebService {
  private static isShowing = false;

  static async showRewardedAd(): Promise<boolean> {
    if (this.isShowing) return false;
    this.isShowing = true;

    return new Promise(resolve => {
      const overlay = document.createElement('div');
      overlay.id = 'ad-reward-overlay';
      overlay.innerHTML = `
        <div style="
          position:fixed;inset:0;z-index:9999;
          background:rgba(0,0,0,0.85);
          display:flex;align-items:center;justify-content:center;
          backdrop-filter:blur(4px);
        ">
          <div style="
            background:#2B1B3D;border:4px solid #000;
            box-shadow:6px 6px 0px 0px #000;border-radius:16px;
            padding:32px 24px;width:90%;max-width:340px;text-align:center;
            font-family:monospace;
          ">
            <div style="font-size:48px;margin-bottom:12px;">🎬</div>
            <p style="color:#CCFF00;font-weight:900;font-size:16px;letter-spacing:0.2em;margin-bottom:8px;">
              ANUNCIO
            </p>
            <p style="color:#F5F5F5;font-weight:700;font-size:14px;margin-bottom:16px;">
              ${IS_PRODUCTION ? 'Recompensa por categoría premium' : '[DEMO] Anuncio simulado'}
            </p>
            <div style="
              background:rgba(255,255,255,0.1);border-radius:8px;
              height:8px;margin-bottom:16px;overflow:hidden;
            ">
              <div id="ad-progress-bar" style="
                background:#FF2A7A;height:100%;width:0%;
                border-radius:8px;transition:width 2s linear;
              "></div>
            </div>
            <p style="color:#F5F5F5;font-size:12px;opacity:0.5;">
              Completa el anuncio para desbloquear la pregunta
            </p>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);

      requestAnimationFrame(() => {
        const bar = document.getElementById('ad-progress-bar');
        if (bar) bar.style.width = '100%';
      });

      setTimeout(() => {
        overlay.remove();
        this.isShowing = false;
        resolve(true);
      }, 2200);
    });
  }
}
