import * as React from 'react';
const { Component, createElement } = React;
import LaTeX2HTML5 from 'latex2js';
import macroStr from '@latex2js/macros';

import nicebox from './components/nicebox';
import enumerate from './components/enumerate';
import verbatim from './components/verbatim';
import math from './components/math';
import macros from './components/macros';
import pspicture from './components/pspicture';
import slider from './components/slider';

import { getMathJax, loadMathJax } from 'mathjaxjs';
import { MathJaxProvider } from 'mathjaxjs-react';

const ELEMENTS = { nicebox, enumerate, itemize: enumerate, description: enumerate, verbatim, math, macros, pspicture, slider };

export { nicebox, enumerate, verbatim, math, macros, pspicture, slider, MathJaxProvider };

interface LaTeXProps {
  content: string;
}

interface LaTeXState {
  mathJaxLoaded: boolean;
}

const mounted = new Map<HTMLElement, Set<() => void>>();
const removed = new Set<HTMLElement>();
const typeset = new Set<HTMLElement>();
let scheduled = false;
let running = false;

function requestTypeset() {
  if (scheduled) return;
  scheduled = true;
  if (!running) queueMicrotask(flushTypeset);
}

async function flushTypeset() {
  scheduled = false;
  running = true;
  const containers = [...mounted.keys()].sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1
  );
  try {
    const mathJax = getMathJax();
    const stale = [...new Set([...typeset, ...removed])];
    typeset.clear();
    removed.clear();
    if (stale.length) mathJax?.typesetClear?.(stale);
    mathJax?.texReset?.();
    for (const container of containers) {
      mounted.get(container)?.forEach(restore => restore());
    }
    if (containers.length && mathJax?.typesetPromise) {
      containers.forEach(container => typeset.add(container));
      await mathJax.typesetPromise(containers);
    }
  } catch (err) {
    console.error('MathJax typesetting failed:', err);
  } finally {
    running = false;
    if (scheduled) queueMicrotask(flushTypeset);
  }
}

export class LaTeX extends Component<LaTeXProps, LaTeXState> {
  private containerRef = React.createRef<HTMLDivElement>();
  private parsedContent: string | null = null;
  private parsed: any = null;
  private children: React.ReactElement[] = [];
  private mathSources = new Set<() => void>();
  private typesetContainer: HTMLDivElement | null = null;
  private registerMath = (restore: () => void) => {
    this.mathSources.add(restore);
    return () => { this.mathSources.delete(restore); };
  };

  constructor(props: LaTeXProps) {
    super(props);
    this.state = {
      mathJaxLoaded: false
    };
  }

  componentDidMount() {
    loadMathJax(() => {
      this.setState({ mathJaxLoaded: true });
    });
  }

  componentDidUpdate(previousProps: LaTeXProps, previousState: LaTeXState) {
    if (this.state.mathJaxLoaded &&
        (!previousState.mathJaxLoaded || previousProps.content !== this.props.content)) {
      this.typesetMath();
    }
  }

  componentWillUnmount() {
    if (this.typesetContainer) {
      mounted.delete(this.typesetContainer);
      removed.add(this.typesetContainer);
      requestTypeset();
    }
  }

  typesetMath = () => {
    const container = this.containerRef.current;
    if (!container) return;
    this.typesetContainer = container;
    mounted.set(container, this.mathSources);
    requestTypeset();
  };

  render() {
    if (!this.state.mathJaxLoaded) {
      return <div className="latex-container">Loading...</div>;
    }

    if (this.parsedContent !== this.props.content) {
      const latex = new LaTeX2HTML5();
      latex.escapeHtml = true;
      latex.allowAuthorFormatting = true;
      this.parsed = latex.parse(this.props.content);
      this.parsedContent = this.props.content;

      this.children = [];
      this.parsed &&
        this.parsed.forEach &&
        this.parsed.forEach((el: any) => {
          if (ELEMENTS.hasOwnProperty(el.type)) {
            const elementType = el.type as keyof typeof ELEMENTS;
            const Component = ELEMENTS[elementType];
            this.children.push(createElement(Component as any, {
              ...el,
              ...(elementType === 'math' ? { documentContent: this.props.content, registerMath: this.registerMath } : {}),
              key: this.children.length
            }));
          }
        });
    }

    return (
      <div className="latex-container" ref={this.containerRef}>
        {/* The default macro set (\R, \bydef, transform pairs, …) has to be in
            the typeset container ahead of the content so MathJax's newcommand
            package defines them before any math that uses them — the same
            hidden-div approach the html5 and vue renderers use. */}
        {createElement(math, { lines: [macroStr], hidden: true, registerMath: this.registerMath })}
        {this.children}
      </div>
    );
  }
}

export const blockDefinitions = [{
  context: 'web',
  category: 'latex2js',
  name: 'Tex',
  props: [{ name: 'content', type: 'string', required: true }],
}];

function TexBlock({ props }: { props: Record<string, unknown> }) {
  if (typeof props.content !== 'string') {
    return <div role="alert">TeX requires string content.</div>;
  }
  return <LaTeX content={props.content} />;
}

export const blockRegistry = { 'latex2js:Tex': TexBlock };