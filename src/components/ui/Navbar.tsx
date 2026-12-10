import { Link, useLocation } from 'react-router-dom';
import { useProgress } from '../../hooks/useProgress';

export function Navbar() {
  const { pathname } = useLocation();
  const { progress, newBadges, dismissBadges } = useProgress();

  return (
    <>
      <nav className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3 2xl:max-w-7xl">
          <Link to="/" className="flex shrink-0 items-center gap-1.5 text-lg font-extrabold tracking-tight text-indigo-700 sm:gap-2 sm:text-xl">
            <span aria-hidden="true">➗</span>
            <span>MATKAROL</span>
          </Link>
          <div className="flex items-center gap-1.5 sm:gap-3">
            {progress.streak.days > 0 && (
              <span
                className="hidden items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 sm:inline-flex"
                title="Dni nauki z rzędu"
              >
                🔥 {progress.streak.days} {progress.streak.days === 1 ? 'dzień' : 'dni'}
              </span>
            )}
            <Link
              to="/e8"
              className={`whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-bold transition sm:px-3 sm:text-sm ${
                pathname.startsWith('/e8')
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              📝 E8
            </Link>
            <Link
              to="/matura"
              className={`whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-bold transition sm:px-3 sm:text-sm ${
                pathname.startsWith('/matura')
                  ? 'bg-indigo-100 text-indigo-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              🎓 Matura
            </Link>
            <Link
              to="/bryly"
              className={`whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                pathname === '/bryly'
                  ? 'bg-indigo-100 text-indigo-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              🧊 Bryły 3D
            </Link>
            <Link
              to="/postepy"
              className={`whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                pathname === '/postepy'
                  ? 'bg-indigo-100 text-indigo-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              🏆 Postępy
            </Link>
          </div>
        </div>
      </nav>

      {newBadges.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm animate-[popIn_0.3s_ease-out] rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-amber-700">Nowa odznaka!</p>
              {newBadges.map((b) => (
                <div key={b.id} className="mt-1 flex items-center gap-2">
                  <span className="text-2xl">{b.icon}</span>
                  <div>
                    <p className="font-bold text-slate-900">{b.title}</p>
                    <p className="text-xs text-slate-600">{b.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={dismissBadges}
              className="rounded-lg px-2 py-1 text-sm font-bold text-amber-800 hover:bg-amber-200/60"
              aria-label="Zamknij powiadomienie"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
