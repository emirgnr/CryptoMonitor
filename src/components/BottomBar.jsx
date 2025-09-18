import { Home, Star, Clock3, RefreshCw, Settings } from "lucide-react";

export default function BottomBar({ onRefresh, onOpenSettings }) {
  const go = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="fixed bottom-0 inset-x-0 sm:hidden z-30">
      <div className="mx-3 mb-3 bg-card/90 backdrop-blur border border-white/10 rounded-2xl shadow-soft">
        <div className="flex items-center justify-around p-2 text-xs text-muted">
          <button
            type="button"
            className="flex flex-col items-center py-1"
            onClick={() => onOpenSettings()}
          >
            <span className="h-6 w-6 rounded-md bg-accent/20 grid place-items-center">
              <Settings className="h-5 w-5" />
            </span>
            <span>Ayar</span>
          </button>
          <button
            type="button"
            className="flex flex-col items-center py-1"
            onClick={() => go("section-top")}
          >
            <Home className="h-5 w-5" />
            <span>Ana</span>
          </button>
          <button
            type="button"
            className="flex flex-col items-center py-1"
            onClick={() => go("section-fav")}
          >
            <Star className="h-5 w-5" />
            <span>Favori</span>
          </button>
          <button
            type="button"
            className="flex flex-col items-center py-1"
            onClick={() => go("section-log")}
          >
            <Clock3 className="h-5 w-5" />
            <span>Islem</span>
          </button>
          <button
            type="button"
            className="flex flex-col items-center py-1"
            onClick={() => onRefresh()}
          >
            <RefreshCw className="h-5 w-5" />
            <span>Yenile</span>
          </button>
        </div>
      </div>
    </div>
  );
}
