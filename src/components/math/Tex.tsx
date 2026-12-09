import { useMemo } from 'react';
import katex from 'katex';

interface TexProps {
  latex: string;
  block?: boolean;
  className?: string;
}

/** Renderuje wzór LaTeX przez KaTeX (jedyny silnik wyświetlania wzorów). */
export function Tex({ latex, block = false, className }: TexProps) {
  const html = useMemo(
    () =>
      katex.renderToString(latex, {
        displayMode: block,
        throwOnError: false,
        strict: 'ignore',
        output: 'html',
      }),
    [latex, block],
  );
  const Tag = block ? 'div' : 'span';
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Tekst z wstawkami $...$ renderowanymi przez KaTeX. */
export function MathText({ text, className }: { text: string; className?: string }) {
  const parts = useMemo(() => text.split(/(\$[^$]+\$)/g).filter(Boolean), [text]);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.startsWith('$') && p.endsWith('$') && p.length > 1 ? (
          <Tex key={i} latex={p.slice(1, -1)} />
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </span>
  );
}
