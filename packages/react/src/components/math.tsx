import React from 'react';
import { parseDocument } from 'htmlparser2';
import { getMathJax } from 'mathjaxjs';

interface MathProps {
  lines: string[];
  documentContent?: string;
  registerMath?: (restore: () => void) => () => void;
  hidden?: boolean;
  [key: string]: any;
}

const elementAttributes = new Map<string, readonly string[]>([
  ...'ul ol li em i strong b h1 h2 h3 h4 h5 h6 br hr u'.split(' ').map(tag => [tag, []] as const),
  ['p', ['class']],
  ['blockquote', ['class']],
  ['div', ['class']],
  ['sup', ['class']],
  ['span', ['class', 'style']],
  ['a', ['href', 'data-bypass']],
  ['img', ['src']],
  ['iframe', ['src', 'width', 'height', 'frameborder', 'allowfullscreen']],
]);

function appendMarkup(parent: Node, nodes: ReturnType<typeof parseDocument>['children'], generated: boolean): void {
  for (const node of nodes) {
    if (node.type === 'text') {
      const text = document.createTextNode('');
      text.textContent = node.data;
      parent.appendChild(text);
    } else if (node.type === 'tag') {
      const attributes = elementAttributes.get(node.name);
      if (!attributes || (!generated && /^(?:a|img|iframe)$/.test(node.name))) continue;
      const element = document.createElement(node.name);
      // Only parser-generated TeX markup carries attributes; author formatting is stripped.
      for (const name of generated ? attributes : []) {
        if (Object.prototype.hasOwnProperty.call(node.attribs, name)) {
          element.setAttribute(name, node.attribs[name]);
        }
      }
      appendMarkup(element, node.children, generated);
      parent.appendChild(element);
    }
  }
}

export default ({ lines, documentContent, registerMath, hidden }: MathProps) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const html = lines.join('\n');
  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const restore = () => {
      node.replaceChildren();
      if (hidden) node.textContent = html;
      else appendMarkup(node, parseDocument(html).children, documentContent !== undefined);
    };
    if (registerMath) return registerMath(restore);
    restore();
    return () => {
      getMathJax()?.typesetClear?.([node]);
    };
  }, [html, documentContent, registerMath, hidden]);
  return <div className={hidden ? 'latex-macros' : 'math'} style={hidden ? { display: 'none' } : undefined} ref={ref} />;
};
