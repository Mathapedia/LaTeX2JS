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

it('clears old MathJax output and recompiles the document after heading and macro edits', async () => {
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const typesetPromise = async ([scope]: HTMLElement[]) => {
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    const equations: Text[] = [];
    let node: Node | null;
    while ((node = walker.nextNode())) {
      if (/^\$.+\$$/.test(node.textContent ?? '')) equations.push(node as Text);
    }
    for (const text of equations) {
      const output = document.createElement('mjx-container');
      const macro = scope.textContent?.match(/\\newcommand\{\\answer\}\{(\d+)\}/)?.[1];
      output.textContent = text.data.slice(1, -1).replace('\\answer', macro ?? '');
      text.replaceWith(output);
    }
  };
  const typesetClear = jest.fn(([scope]: HTMLElement[]) => {
    expect(scope.querySelector('mjx-container')).not.toBeNull();
  });
  const get = jest.spyOn(mathjax, 'getMathJax').mockReturnValue({ typesetPromise, typesetClear });
  const host = document.createElement('div');
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  try {
    const source = (heading: string, n: number) =>
      '<h4>' + heading + '</h4>\n' + '\\(\\newcommand{\\answer}{' + n + '}\\)\n\n$x=\\answer$<b>result</b>';
    await React.act(async () => root.render(<LaTeX content={source('Before', 1)} />));
    expect(host.querySelector('mjx-container')?.textContent).toBe('x=1');
    await React.act(async () => root.render(<LaTeX content={source('After', 1)} />));
    expect(host.querySelector('h4')?.textContent).toBe('After');
    expect(host.querySelector('mjx-container')?.textContent).toBe('x=1');
    expect(typesetClear).toHaveBeenCalledTimes(1);
    await React.act(async () => root.render(<LaTeX content={source('After', 2)} />));
    expect(host.querySelector('mjx-container')?.textContent).toBe('x=2');
    expect(typesetClear).toHaveBeenCalledTimes(2);
  } finally {
    React.act(() => root.unmount());
    get.mockRestore();
    load.mockRestore();
  }
});

it('keeps labeled equation numbering stable after a heading edit', async () => {
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  let number = 0;
  const labels = new Map<string, number>();
  const texReset = jest.fn(() => { number = 0; labels.clear(); });
  const typesetClear = jest.fn();
  const typesetPromise = async ([scope]: HTMLElement[]) => {
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const label = node.textContent?.match(/\\label\{([^}]+)\}/)?.[1];
      if (label) {
        if (labels.has(label)) throw new Error('Duplicate equation label: ' + label);
        labels.set(label, ++number);
      }
      const ref = node.textContent?.match(/\\eqref\{([^}]+)\}/)?.[1];
      if (ref) {
        const output = document.createElement('mjx-container');
        output.textContent = '(' + labels.get(ref) + ')';
        node.parentNode!.replaceChild(output, node);
        break;
      }
    }
  };
  const get = jest.spyOn(mathjax, 'getMathJax').mockReturnValue({ typesetPromise, typesetClear, texReset });
  const host = document.createElement('div');
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  const content = (heading: string) =>
    '<h4>' + heading + '</h4>\n\\begin{equation}\nx=1\\label{same}\n\\end{equation}\nSee \\eqref{same}.';
  try {
    await React.act(async () => root.render(<LaTeX content={content('Before')} />));
    expect(host.querySelector('mjx-container')?.textContent).toBe('(1)');
    await React.act(async () => root.render(<LaTeX content={content('After')} />));
    expect(host.querySelector('h4')?.textContent).toBe('After');
    expect(host.querySelector('mjx-container')?.textContent).toBe('(1)');
  } finally {
    React.act(() => root.unmount());
    get.mockRestore();
    load.mockRestore();
  }
});

it('retypesets mounted blocks together in document order after a heading edit', async () => {
  const load = jest.spyOn(mathjax, 'loadMathJax').mockImplementation(async callback => { callback?.(); });
  const labels = new Map<string, number>();
  const texReset = jest.fn(() => labels.clear());
  const typesetClear = jest.fn();
  const typesetPromise = jest.fn(async (scopes: HTMLElement[]) => {
    for (const scope of scopes) {
      const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
      const inputs: Text[] = [];
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (/\\(?:label|eqref)\{/.test(node.textContent ?? '')) inputs.push(node as Text);
      }
      for (const input of inputs) {
        const output = document.createElement('mjx-container');
        output.textContent = input.data.replace(/\\(label|eqref)\{([^}]+)\}/g, (_match, kind, key) => {
          if (kind === 'label') labels.set(key, labels.size + 1);
          return '(' + (labels.get(key) ?? '??') + ')';
        });
        input.replaceWith(output);
      }
    }
  });
  const get = jest.spyOn(mathjax, 'getMathJax').mockReturnValue({ typesetPromise, typesetClear, texReset });
  const host = document.createElement('div');
  const root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  const contents = (heading: string) => <>
    <LaTeX content={'<h4>' + heading + '</h4>\n\\begin{equation}\na=1\\label{first}\n\\end{equation}'} />
    <LaTeX content={'\\begin{equation}\nb=2\\label{second}\n\\end{equation}\nSee \\eqref{first}.'} />
  </>;
  const output = () => Array.from(host.querySelectorAll('mjx-container'), math =>
    math.textContent?.match(/\(\d+\)/)?.[0]
  );
  try {
    await React.act(async () => root.render(contents('Before')));
    expect(output()).toEqual(['(1)', '(2)', '(1)']);
    expect(typesetPromise).toHaveBeenCalledTimes(1);
    await React.act(async () => root.render(contents('After')));
    expect(host.querySelector('h4')?.textContent).toBe('After');
    expect(output()).toEqual(['(1)', '(2)', '(1)']);
    expect(texReset).toHaveBeenCalledTimes(2);
    expect(typesetClear).toHaveBeenCalledTimes(1);
    const scopes = Array.from(host.querySelectorAll('.latex-container'));
    expect(typesetClear).toHaveBeenCalledWith(scopes);
    expect(typesetPromise.mock.calls).toEqual([[scopes], [scopes]]);
  } finally {
    await React.act(async () => root.unmount());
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

it('renders author formatting without carrying author HTML attributes into the DOM', async () => {
  const unsupported = [
    '<img src=x onerror="void(0)">',
    '<script>/* inert */</script>',
    '<a href="#" onclick="void(0)">Link</a>',
    '<iframe src="about:blank"></iframe>',
    '<style>p { color: red; }</style>',
  ];
  const content = String.raw`<h4 id="author-heading">Example</h4>
<p class="author-class">A <b>proper
subset</b> $A \subset B$<br data-extra="unused" />and <i>another</i>.</p>
<ul onclick="void(0)">
<li>One <strong>strong</strong> and <em>emphasized</em></li>
<li>Two</li>
</ul>
<ol><li>Three</li></ol>

${unsupported.join('\n')}`;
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
    expect(host.querySelector('[id="author-heading"], .author-class, [data-extra], [onclick]')).toBeNull();
    expect(host.querySelector('img, script, a, iframe, style, [onerror]')).toBeNull();
    for (const html of unsupported) expect(host.textContent).toContain(html);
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
    const content = [...equations, String.raw`Cost \$5 <b>prose</b>`].join('\n\n');
    await React.act(async () => root.render(<LaTeX content={content} />));
    for (const equation of equations) expect(host.textContent).toContain(equation);
    expect(Array.from(host.querySelectorAll('b, i, em, strong'), el => el.textContent)).toEqual(['prose']);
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

    instance.componentDidUpdate({ content: 'previous content' }, { mathJaxLoaded: true });

    expect(typesetMath).toHaveBeenCalledTimes(1);
    typesetMath.mockRestore();
  });
});
