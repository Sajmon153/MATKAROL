import { Link, useParams } from 'react-router-dom';
import { Navbar } from '../components/ui/Navbar';
import { MasteryBar, StarRating } from '../components/ui/Progress';
import { findNode, nodePath, topicsUnder, type CurriculumNode } from '../data/curriculum';
import { getTemplatesForTopic } from '../data/templates';
import { useProgress } from '../hooks/useProgress';
import { mastery } from '../storage/progress';

function NodeCard({ node }: { node: CurriculumNode }) {
  const { progress } = useProgress();
  const leaves = topicsUnder(node);
  const activeLeaves = leaves.filter((t) => getTemplatesForTopic(t.id).length > 0);
  const isTopic = node.kind === 'topic';
  const hasTasks = activeLeaves.length > 0;

  const avgMastery =
    activeLeaves.length > 0
      ? activeLeaves.reduce((sum, t) => sum + mastery(progress.topics[t.id]), 0) / activeLeaves.length
      : 0;

  const topicStats = isTopic ? progress.topics[node.id] : undefined;
  const target = isTopic ? `/trening/${node.id}` : `/nauka/${node.id}`;

  if (isTopic && !hasTasks) {
    return (
      <div className="flex flex-col justify-between rounded-2xl border border-dashed border-slate-200 bg-slate-100/60 p-5 text-slate-400">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-500">{node.title}</span>
            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
              wkrótce
            </span>
          </div>
          {node.subtitle && <p className="mt-1 text-xs">{node.subtitle}</p>}
        </div>
      </div>
    );
  }

  return (
    <Link
      to={target}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            {node.icon && (
              <span className="text-2xl" aria-hidden="true">
                {node.icon}
              </span>
            )}
            <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700">{node.title}</h2>
          </div>
          {isTopic ? (
            <StarRating stars={topicStats?.stars ?? 0} />
          ) : (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                hasTasks ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {hasTasks ? `${activeLeaves.length} akt.` : 'wkrótce'}
            </span>
          )}
        </div>
        {node.subtitle && <p className="mt-1 text-sm text-slate-500">{node.subtitle}</p>}
      </div>

      <div className="mt-4">
        <MasteryBar value={avgMastery} />
      </div>
    </Link>
  );
}

export function CurriculumPage() {
  const { nodeId } = useParams<{ nodeId: string }>();
  const node = nodeId ? findNode(nodeId) : undefined;
  const path = nodeId ? nodePath(nodeId) : [];

  if (!node) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Nie znaleziono działu</h1>
          <Link to="/" className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white">
            Wróć na stronę główną
          </Link>
        </main>
      </div>
    );
  }

  const children = node.children ?? [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <nav aria-label="Ścieżka nawigacji" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link to="/" className="font-medium hover:text-indigo-700">
            Start
          </Link>
          {path.map((p, idx) => (
            <span key={p.id} className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              {idx === path.length - 1 ? (
                <span className="font-semibold text-slate-900">{p.title}</span>
              ) : (
                <Link to={`/nauka/${p.id}`} className="font-medium hover:text-indigo-700">
                  {p.title}
                </Link>
              )}
            </span>
          ))}
        </nav>

        <header className="mb-6 flex items-center gap-3">
          {node.icon && <span className="text-3xl">{node.icon}</span>}
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{node.title}</h1>
            {node.subtitle && <p className="text-slate-500">{node.subtitle}</p>}
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {children.map((child) => (
            <NodeCard key={child.id} node={child} />
          ))}
        </div>
      </main>
    </div>
  );
}
