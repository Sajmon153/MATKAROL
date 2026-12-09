import { Link, useLocation } from 'react-router-dom';
import { useProgress } from '../../hooks/useProgress';

export function Navbar() {
  const { pathname } = useLocation();
  const { progress, newBadges, dismissBadges } = useProgress();

  return (
    <>
      <nav className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-indigo-700">
            <span aria-hidden="true">➗</span>
            <span>MATKAROL</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            {progress.streak.days > 0 && (
              <span
                className="hidden items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 sm:inline-flex"
                title="Dni nauki z rzędu"
              >
                🔥 {progress.streak.days} {progress.streak.days === 1 ? 'dzień' : 'dni'}
              </span>
            )}
            <Link
              to="/bryly"
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                pathname === '/bryly'
                  ? 'bg-indigo-100 text-indigo-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              🧊 Bryły 3D
            </Link>
            <Link
              to="/postepy"
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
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
