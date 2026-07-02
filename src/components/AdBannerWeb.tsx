import { IS_PRODUCTION } from '../config/constants';

export function AdBannerWeb() {
  return (
    <div className="w-full border-t-4 border-black bg-qp-primary">
      <div className="p-2 flex items-center justify-center">
        <div className="bg-white/5 border-2 border-qp-text/10 rounded-lg px-4 py-2 flex items-center gap-3 max-w-xl w-full">
          <span className="text-qp-contrast text-xs font-extrabold tracking-wider shrink-0">PUBLICIDAD</span>
          <div className="flex-1 h-12 bg-white/5 border border-qp-text/10 rounded flex items-center justify-center">
            <span className="text-qp-text/20 text-xs">
              {IS_PRODUCTION ? 'AdSense 728×90' : '[DEMO] Banner Ad'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
