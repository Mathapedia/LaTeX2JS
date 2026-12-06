import React from 'react';
import parse from 'html-react-parser';

interface MathProps {
  lines: string[];
  [key: string]: any;
}

/**
 * A block, not an inline span: the parser emits real paragraphs, and a `<p>`
 * inside a `<span>` is invalid nesting that a browser silently hoists out,
 * taking the text with it.
 */
export default ({ lines }: MathProps) => {
  const html = lines.join('\n');
  return <div className="math" key={html}>{parse(html)}</div>;
};
