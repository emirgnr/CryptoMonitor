import { TrendingUp, Settings, SunMedium } from "lucide-react";

export default function AppHeader({ onOpenSettings, onToggleTheme }) {
  return (
    <div className="sticky top-0 z-20 bg-gradient-to-b from-bg/95 to-transparent backdrop-blur border-b border-white/5">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <div className="h-9 w-9 rounded-xl bg-accent/20 grid place-items-center">
          <TrendingUp className="h-5 w-5 text-accent" />
        </div>
        <div className="font-semibold">Crypto Monitor</div>
        <div className="ml-auto flex items-center gap-2">
          <button className="btn btn-ghost text-xs" onClick={onToggleTheme}>
            <SunMedium className="h-4 w-4" />
            <span>Tema</span>
          </button>
          <button className="btn btn-ghost text-xs" onClick={onOpenSettings}>
            <Settings className="h-4 w-4" />
            <span>Ayarlar</span>
          </button>
        </div>
      </div>
    </div>
  );
}
