import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import LaTeX2HTML5 from 'latex2js';
import * as mathjax from 'mathjaxjs';

import nicebox from '../src/components/nicebox';
import enumerate from '../src/components/enumerate';
import math from '../src/components/math';
import { blockDefinitions, blockRegistry, LaTeX } from '../src';

it('renders the resolved content of a latex2js:Tex block and updates it', async () => {
  expect(blockDefinitions).toContainEqual({
    context: 'web', category: 'latex2js', name: 'Tex',
    props: [{ name: 'content', type: 'string', required: true }],
  });
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const host = document.createElement('div');
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  try {
    const Tex = blockRegistry['latex2js:Tex'];
    await React.act(async () => root.render(<Tex props={{ content: '$a = 2$' }} />));
    expect(host.textContent).toContain('a = 2');
    await React.act(async () => root.render(<Tex props={{ content: '$a = 5$' }} />));
    expect(host.textContent).toContain('a = 5');
    expect(host.textContent).not.toContain('a = 2');
  } finally {
    React.act(() => root.unmount());
    load.mockRestore();
  }
});

it('updates an equation before bold text after MathJax replaces its text node', async () => {
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const typesetPromise = async ([scope]: HTMLElement[]) => {
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const equation = node.textContent?.match(/^\$(.+)\$$/)?.[1];
      if (!equation) continue;
      const output = document.createElement('mjx-container');
      output.textContent = equation;
      node.parentNode!.replaceChild(output, node);
      break;
    }
  };
  const get = jest.spyOn(mathjax, 'getMathJax').mockReturnValue({ typesetPromise });
  const host = document.createElement('div');
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  try {
    await React.act(async () => root.render(<LaTeX content={'$x=1$<b>result</b>'} />));
    expect(host.querySelector('mjx-container')?.textContent).toBe('x=1');
    await React.act(async () => root.render(<LaTeX content={'$x=2$<b>result</b>'} />));
    expect(host.querySelector('mjx-container')?.textContent).toBe('x=2');
    expect(host.querySelector('b')?.textContent).toBe('result');
  } finally {
    React.act(() => root.unmount());
    get.mockRestore();
    load.mockRestore();
  }
});

it('updates escaped dollars and equation references after MathJax replaces their text', async () => {
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const typesetPromise = async ([scope]: HTMLElement[]) => {
    const text = scope.querySelector('p')?.firstChild;
    const input = text?.textContent ?? '';
    if (!input.includes('\\eqref')) return;
    const output = document.createElement('mjx-container');
    output.textContent = input.replace('\\$', '$').replace(/\\eqref\{([^}]+)\}/, '($1)');
    text?.parentNode?.replaceChild(output, text);
  };
  const get = jest.spyOn(mathjax, 'getMathJax').mockReturnValue({ typesetPromise });
  const host = document.createElement('div');
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  try {
    await React.act(async () => root.render(<LaTeX content={'\\$1 \\eqref{one}<b>total</b>'} />));
    expect(host.querySelector('mjx-container')?.textContent).toBe('$1 (one)');
    await React.act(async () => root.render(<LaTeX content={'\\$2 \\eqref{two}<b>total</b>'} />));
    expect(host.querySelector('mjx-container')?.textContent).toBe('$2 (two)');
    expect(host.querySelector('b')?.textContent).toBe('total');
  } finally {
    React.act(() => root.unmount());
    get.mockRestore();
    load.mockRestore();
  }
});

it('renders author HTML as text without disturbing TeX or PSTricks', async () => {
  const image = '<img src=x onerror="void(0)">';
  const script = '<script>/* inert */</script>';
  const url = 'https://example.com/?a="quoted"&b=2';
  const content = String.raw`\textbf{Bold} $x < y$ ${image} ${script}
\href{${url}}{Read more}
\begin{nicebox}
${script}
\end{nicebox}
\begin{itemize}
\item ${image}
\end{itemize}
\begin{verbatim}
${script}
\end{verbatim}
\begin{pspicture}(0,0)(2,2)
\psplot[algebraic]{0}{2}{x}
\rput(1,1){${image} $x < y$}
\end{pspicture}`;
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    queueMicrotask(() => callback(0));
    return 0;
  });
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  try {
    const Tex = blockRegistry['latex2js:Tex'];
    await React.act(async () => root.render(<Tex props={{ content }} />));
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(host.querySelector('img, script')).toBeNull();
    expect(host.querySelector('.para')?.textContent).toContain(image + ' ' + script);
    expect(host.querySelector('.para b')?.textContent).toBe('Bold');
    expect(host.querySelector('.para')?.textContent).toContain('$x < y$');
    expect(host.querySelector('a')?.getAttribute('href')).toBe(url);
    expect(host.querySelector('.nicebox')?.textContent).toContain(script);
    expect(host.querySelector('li')?.textContent).toContain(image);
    expect(host.querySelector('pre')?.textContent).toContain(script);
    expect(host.querySelector('svg path.psplot')).not.toBeNull();
    expect(host.querySelector('[data-rput-x]')?.textContent).toBe(image + ' $x < y$');
  } finally {
    React.act(() => root.unmount());
    host.remove();
    raf.mockRestore();
    load.mockRestore();
  }
});

it('renders only exact attribute-free author formatting and keeps unsupported markup inert', async () => {
  const unsupported = [
    '<img src=x onerror="void(0)">',
    '<script>/* inert */</script>',
    '<a href="#" onclick="void(0)">Link</a>',
    '<iframe src="about:blank"></iframe>',
    '<style>p { color: red; }</style>',
    '<h4 id="author-heading">Heading with attributes</h4>',
    '<b onclick="void(0)"><i>Nested markup</i></b>',
    '<div><em>Unsupported wrapper</em></div>',
    '<strong><i>Mismatched tags</strong></i>',
    '<<b>>Extra brackets</b>',
  ];
  const content = String.raw`<h4>Example</h4>
<p>A <b>proper
subset</b> $A \subset B$<br>and <i>another</i>.</p>
<ul>
<li>One <strong>strong</strong> and <em>emphasized</em></li>
<li>Two</li>
</ul>
<ol><li>Three</li></ol>

${unsupported.join('\n')}
<!-- <b>Comment</b> -->`;
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const host = document.createElement('div');
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  try {
    await React.act(async () => root.render(<LaTeX content={content} />));
    expect(host.querySelector('h4')?.textContent).toBe('Example');
    expect(host.querySelector('p > b')?.textContent).toMatch(/^proper\s+subset$/);
    expect(host.querySelector('p > b')?.parentElement?.textContent).toContain('$A \\subset B$');
    expect(host.querySelector('p > br')).not.toBeNull();
    expect(host.querySelector('p > i')?.textContent).toBe('another');
    expect(Array.from(host.querySelectorAll('ul > li'), li => li.textContent)).toEqual([
      'One strong and emphasized', 'Two',
    ]);
    expect(host.querySelector('li > strong')?.textContent).toBe('strong');
    expect(host.querySelector('li > em')?.textContent).toBe('emphasized');
    expect(host.querySelector('ol > li')?.textContent).toBe('Three');
    expect(host.querySelectorAll('h4, b, i, em, strong')).toHaveLength(5);
    expect(host.querySelector('[id="author-heading"], .author-class, [data-extra], [onclick]')).toBeNull();
    expect(host.querySelector('img, script, a, iframe, style, [onerror]')).toBeNull();
    expect(host.textContent).toContain('<b>Comment</b>');
    for (const html of unsupported) expect(host.textContent).toContain(html);
  } finally {
    React.act(() => root.unmount());
    load.mockRestore();
  }
});

it.each([
  ['DC motor', '<h4>Example</h4>\nFind $x(t)$.', 'h4', ['Example']],
  ['Subsets', 'A <b>proper\nsubset</b>.\n<ul>\n<li>The empty set is a subset of $A$.</li>\n</ul>', 'b, ul > li', ['proper\nsubset', 'The empty set is a subset of $A$.']],
  ['Unions and intersections', '<b>intersection</b> and <b>union</b>.\n<ul>\n<li>$A \\cup B = B \\cup A$</li>\n</ul>', 'b, ul > li', ['intersection', 'union', '$A \\cup B = B \\cup A$']],
  ['Complements', '<b>relative complement</b>.\n<ul>\n<li>$A \\setminus A = \\emptyset$</li>\n</ul>', 'b, ul > li', ['relative complement', '$A \\setminus A = \\emptyset$']],
  ['Number sets and products', '<ul>\n<li>$\\mathbb{P}$ denotes the prime numbers.</li>\n<li>$\\N$ denotes the natural numbers.</li>\n</ul>\nThe <b>Cartesian product</b>.', 'b, ul > li', ['$\\mathbb{P}$ denotes the prime numbers.', '$\\N$ denotes the natural numbers.', 'Cartesian product']],
])('renders the author formatting shape from %s', async (_lesson, content, selector, expected) => {
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const host = document.createElement('div');
  const root = createRoot(host);
  try {
    await React.act(async () => root.render(<LaTeX content={content} />));
    expect(Array.from(host.querySelectorAll(selector), element => element.textContent)).toEqual(expected);
  } finally {
    React.act(() => root.unmount());
    load.mockRestore();
  }
});

it('preserves formatting-tag spellings literally inside TeX math', async () => {
  const equations = [
    '$a<b>c$',
    '$$a<i>c$$',
    String.raw`\(a<em>c\)`,
    String.raw`\[a<strong>c\]`,
    String.raw`\begin{align*}
a<b>c
\end{align*}`,
    '$$\na<b>c\n$$',
  ];
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const host = document.createElement('div');
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  try {
    const content = [...equations, String.raw`Cost \$5 <b>prose</b>.
Cost \$10 <em>more prose</em>.`].join('\n\n');
    await React.act(async () => root.render(<LaTeX content={content} />));
    for (const equation of equations) expect(host.textContent).toContain(equation);
    expect(host.textContent).toContain(String.raw`Cost \$5 prose.
Cost \$10 more prose.`);
    expect(Array.from(host.querySelectorAll('b, i, em, strong'), el => el.textContent)).toEqual(['prose', 'more prose']);
  } finally {
    React.act(() => root.unmount());
    load.mockRestore();
  }
});

it('renders PSTricks plot labels with literal formatting-tag spellings', async () => {
  const content = String.raw`\begin{pspicture}(0,0)(2,2)
\rput(1,1){a<b>c</b> $a<i>c$}
\end{pspicture}`;
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    queueMicrotask(() => callback(0));
    return 0;
  });
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  try {
    await React.act(async () => root.render(<LaTeX content={content} />));
    await new Promise(resolve => setTimeout(resolve, 0));
    const label = host.querySelector('[data-rput-x]');
    expect(label?.textContent).toBe('a<b>c</b> $a<i>c$');
    expect(label?.querySelector('b, i')).toBeNull();
  } finally {
    React.act(() => root.unmount());
    host.remove();
    raf.mockRestore();
    load.mockRestore();
  }
});

it.each([['\\[', '\\]'], ['$', '$']])('keeps a multiline matrix within %s math', async (open, close) => {
  const equation = open + String.raw`
\begin{matrix}
1 & \text{cost $5 <b>} \\
3 & 4
\end{matrix}
` + close;
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const host = document.createElement('div');
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  try {
    await React.act(async () => root.render(<LaTeX content={equation} />));
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    let text: Node | null;
    const nodes = [];
    while ((text = walker.nextNode())) nodes.push(text.textContent);
    expect(nodes.some(node => node?.includes(equation))).toBe(true);
  } finally {
    React.act(() => root.unmount());
    load.mockRestore();
  }
});

it.each([
  ['\\[', '\\]', false],
  ['$$', '$$', false],
  ['\\begin{equation}', '\\end{equation}', true],
])('preserves the paragraph boundary when multiline inline math ends before %s', async (open, close, separate) => {
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const host = document.createElement('div');
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  const inline = '$a+\nb$ ';
  const display = open + '\nc\n' + close;
  try {
    await React.act(async () => root.render(<LaTeX content={inline + display + '\n\nAfter.'} />));
    const math = host.querySelector('.math')!;
    expect(Array.from(math.querySelectorAll('p'), p => p.textContent)).toEqual(
      [separate ? inline : inline + display, 'After.']
    );
    expect(Array.from(math.childNodes).filter(node => node.nodeType === Node.TEXT_NODE)
      .map(node => node.textContent?.trim()).filter(Boolean)).toEqual(separate ? [display] : []);
  } finally {
    React.act(() => root.unmount());
    load.mockRestore();
  }
});

it('keeps the FS Examples piecewise equation and follow-up math in one paragraph', async () => {
  const content = String.raw`2) Consider a periodic signal in continuous defined by $x(t) = \begin{cases} 1 & -T/2 \leq t \leq T/2  \\ 0 & \mbox{otherwise} \end{cases}$, where $T \in \R$, and $T/2 \langle  p/2$.`;
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const host = document.createElement('div');
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  try {
    await React.act(async () => root.render(<LaTeX content={content} />));
    const paragraph = host.querySelector('.math p');
    expect(paragraph?.childNodes).toHaveLength(1);
    expect(paragraph?.textContent?.replace(/\s+/g, ' ').replace('\\end{cases} $', '\\end{cases}$')).toBe(
      content.replace(/\s+/g, ' ')
    );
  } finally {
    React.act(() => root.unmount());
    load.mockRestore();
  }
});

it('does not let a price or a URL dollar sign suppress prose formatting', async () => {
  const content = String.raw`Cost $5 <b>each</b>.
\href{https://example.com/?price=$5}{Price} <em>today</em>.
$x<b>y$ <strong>after math</strong>.`;
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const host = document.createElement('div');
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  try {
    await React.act(async () => root.render(<LaTeX content={content} />));
    expect(host.querySelector('b')?.textContent).toBe('each');
    expect(host.querySelector('a')?.getAttribute('href')).toBe('https://example.com/?price=$5');
    expect(host.querySelector('em')?.textContent).toBe('today');
    expect(host.querySelector('strong')?.textContent).toBe('after math');
    expect(host.textContent).toContain('$x<b>y$');
  } finally {
    React.act(() => root.unmount());
    load.mockRestore();
  }
});

describe('TeX block URLs', () => {
  it.each([
    ['trims whitespace around URL arguments', String.raw`\href{
https://example.com/page
}{Read more}
\img{
https://example.com/figure.png
}`, 'https://example.com/page', 'https://example.com/figure.png'],
    ['preserves query parameters written with HTML entities', String.raw`\href{https://example.com/page?a=1&amp;b=2}{Read more}
\img{https://example.com/figure.png?a=1&#38;b=2}`, 'https://example.com/page?a=1&b=2', 'https://example.com/figure.png?a=1&b=2'],
    ['keeps semicolonless ampersands and fragments literal', String.raw`\href{https://example.com/page?a=1&copy}{Read more}
\img{https://example.com/figure.png?a=1&#2024}`, 'https://example.com/page?a=1&copy', 'https://example.com/figure.png?a=1&#2024'],
  ])('%s', async (_label, content, href, src) => {
    const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
    const host = document.createElement('div');
    const root = createRoot(host);
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    try {
      const Tex = blockRegistry['latex2js:Tex'];
      await React.act(async () => root.render(<Tex props={{ content }} />));
      expect(host.querySelector('a')?.getAttribute('href')).toBe(href);
      expect(host.querySelector('img')?.getAttribute('src')).toBe(src);
    } finally {
      React.act(() => root.unmount());
      load.mockRestore();
    }
  });
});

describe('nicebox', () => {
  it('renders the parser-provided lines, not children', () => {
    const html = renderToStaticMarkup(
      React.createElement(nicebox, {
        lines: ['\\begin{align*}', 'x &= y', '\\end{align*}'],
      })
    );
    expect(html).toContain('align*');
    expect(html).toContain('x &= y');
    expect(html).toContain('nicebox');
  });

  it('renders an empty box rather than crashing without lines', () => {
    expect(renderToStaticMarkup(React.createElement(nicebox, {}))).toContain('nicebox');
  });
});

describe('enumerate', () => {
  it('converts \\item lines to <li>', () => {
    const html = renderToStaticMarkup(
      React.createElement(enumerate, {
        type: 'enumerate',
        lines: ['\\item first', '\\item second'],
      })
    );
    expect(html).toContain('<ol');
    expect(html).toContain('<li>first</li>');
    expect(html).toContain('<li>second</li>');
  });

  it('renders itemize as <ul> and description as <dl>', () => {
    expect(
      renderToStaticMarkup(
        React.createElement(enumerate, { type: 'itemize', lines: ['\\item a'] })
      )
    ).toContain('<ul');
    const dl = renderToStaticMarkup(
      React.createElement(enumerate, {
        type: 'description',
        lines: ['\\item[term] definition'],
      })
    );
    expect(dl).toContain('<dl');
    expect(dl).toContain('<dt>term</dt>');
    expect(dl).toContain('<dd>definition</dd>');
  });
});

describe('math', () => {
  it('renders a block element so paragraphs are not hoisted out', async () => {
    const host = document.createElement('div');
    const root = createRoot(host);
    try {
      await React.act(async () => root.render(React.createElement(math, { lines: ['<p>$x$</p>'] })));
      expect(host.innerHTML).toMatch(/^<div/);
      expect(host.querySelector('.math > p')?.textContent).toBe('$x$');
    } finally {
      React.act(() => root.unmount());
    }
  });
});

describe('parser integration', () => {
  it('nicebox content from a parsed document survives to the rendered HTML', () => {
    const source = String.raw`
\begin{nicebox}
\begin{align*}
 x(n) &= \sum \limits_{k=\langle p\rangle}X_ke^{ik\omega_0n}
\end{align*}
In DFS, $\omega_0 = 2\pi/p$.
\end{nicebox}`;
    const latex = new LaTeX2HTML5();
    const parsed = latex.parse(source);
    const el = parsed.find((e: any) => e.type === 'nicebox');
    expect(el).toBeDefined();
    const html = renderToStaticMarkup(React.createElement(nicebox, el));
    expect(html).toContain('align*');
    expect(html).toContain('In DFS');
  });
});

describe('LaTeX', () => {
  it('reuses the parsed document when content is unchanged', () => {
    const source = String.raw`\begin{nicebox}content\end{nicebox}`;
    const instance = new LaTeX({ content: source });
    (instance as any).state = { mathJaxLoaded: true };
    const parse = jest.spyOn(LaTeX2HTML5.prototype, 'parse');

    instance.render();
    instance.render();

    expect(parse).toHaveBeenCalledTimes(1);
    parse.mockRestore();
  });

  it('typesets after an update when MathJax is loaded', () => {
    const instance = new LaTeX({ content: 'content' });
    (instance as any).state = { mathJaxLoaded: true };
    const typesetMath = jest.spyOn(instance, 'typesetMath').mockImplementation(() => {});

    instance.componentDidUpdate();

    expect(typesetMath).toHaveBeenCalledTimes(1);
    typesetMath.mockRestore();
  });
});
