import React from 'react';
import parse from 'html-react-parser';
import { getMathJax } from 'mathjaxjs';

interface MathProps {
  lines: string[];
  [key: string]: any;
}

const mathSource = /\\(?:\([\s\S]*?\\\)|\[[\s\S]*?\\\]|begin\{([\w*]+)\}[\s\S]*?\\end\{\1\}|.)|\$\$(?:\\[\s\S]|(?!\$\$)[\s\S])*?\$\$|\$(?:\\.|[^\\$\n])+\$/g;

function MathSegment({ source }: { source: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    const node = ref.current;
    return () => {
      if (node) getMathJax()?.typesetClear?.([node]);
    };
  }, []);
  return <span ref={ref}>{source}</span>;
}

function splitMath(text: string) {
  const parts: React.ReactNode[] = [];
  const occurrences = new Map<string, number>();
  let end = 0;
  for (const match of text.matchAll(mathSource)) {
    const source = match[0];
    if (source.startsWith('\\') && source.length === 2) continue;
    const start = match.index!;
    if (end < start) parts.push(text.slice(end, start));
    const count = occurrences.get(source) ?? 0;
    occurrences.set(source, count + 1);
    parts.push(<MathSegment key={source + ':' + count} source={source} />);
    end = start + source.length;
  }
  if (!parts.length) return text;
  if (end < text.length) parts.push(text.slice(end));
  return parts;
}

/**
 * A block, not an inline span: the parser emits real paragraphs, and a `<p>`
 * inside a `<span>` is invalid nesting that a browser silently hoists out,
 * taking the text with it.
 */
export default ({ lines }: MathProps) => {
  const html = lines.join('\n');
  return (
    <div className="math">
      {parse(html, {
        replace: (node) => {
          if (node.type !== 'text') return undefined;
          const parts = splitMath(node.data);
          return typeof parts === 'string' ? undefined : <>{parts}</>;
        }
      })}
    </div>
  );
};
