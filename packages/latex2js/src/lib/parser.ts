import * as pegParser from '../grammar/parser.js';
import { dialectUses } from './dialect';
import { normalizeDialect } from '@latex2js/settings';
import { normalizeArrows, defineColor, resetDefinedColors } from '@latex2js/utils';
import { Counters, SectionLevel } from './counters';

export interface Diagnostic {
  severity: 'error' | 'warning';
  message: string;
  line?: number;
  column?: number;
}

interface Loc {
  line: number;
  column: number;
}

interface LineNode {
  kind: 'line';
  parts: Array<{ kind: 'char'; c: string } | { kind: 'comment' } | CommandNode>;
  hasEol: boolean;
  loc: Loc;
}

interface CommandNode {
  kind: 'command';
  name: string;
  raw: string;
  loc: Loc;
  /** The \psset state where this command was written, attached during the walk. */
  settings?: any;
  /** The units in force there, which rescale the command's coordinates. */
  units?: { xunit: number; yunit: number; runit: number };
}

interface EnvNode {
  kind: 'env';
  name: string;
  verbatim: boolean;
  begin: { name: string; raw: string; loc: Loc };
  end: { name: string; raw: string; loc: Loc } | null;
  content: Array<LineNode | CommandNode | EnvNode | { kind: 'verbatim'; text: string }>;
  loc: Loc;
}

type Segment =
  | LineNode
  | CommandNode
  | EnvNode
  | { kind: 'strayEnd'; name: string; raw: string; loc: Loc }
  | { kind: 'raw'; text: string };

/**
 * Keys `\psset` may declare that are not style defaults for a shape.
 *
 * Units are consumed when the picture is set up and are already folded into
 * every coordinate by the time a command is parsed; copying them onto the
 * shape as well would apply them a second time. The dialect is a document
 * property, not a drawing option.
 */
const PSSET_NON_STYLE = new Set(['unit', 'runit', 'xunit', 'yunit', 'dialect']);

/**
 * `\definecolor{name}{model}{spec}`.
 *
 * A preamble declaration rather than content, so it is intercepted where
 * \psset is: the grammar delivers a command inside the line that holds it,
 * not as a node of its own, and anything not intercepted is rendered as text.
 */
const DEFINECOLOR_RE = /\\definecolor\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}/;
const MATH_ENVIRONMENT = /\\begin\{((?:align|alignat|aligned|alignedat|array|cases|equation|eqnarray|gather|gathered|matrix|[bBpPvV]matrix|multline|smallmatrix|split)\*?)\}/;
const TEXT_TOKENS = /<!--.*?(?:-->|$)|<(\/?)([a-zA-Z][\w:-]*)(?=[\s/>])(?:[^<>"']|"[^"]*"|'[^']*')*>|\\(?:href\{[^}]*\}(?=\{)|begin\{[\w*]+\}|end\{[\w*]+\}|.)|\$\$?|[{}]/g;
const AUTHOR_FORMATTING = /^(?:ul|ol|li|em|i|strong|b|h[1-6]|p|br)$/;
const VOID_TAG = /^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/;

function mathCloser(token: string, remaining: RegExpMatchArray[]): string | undefined {
  if (token === '$') {
    let depth = 0;
    const next = remaining.find(([value]) => {
      if (value === '{') depth++;
      if (value === '}') depth--;
      return depth === 0 && (value === '$' || value === '$$');
    });
    return next?.[0] === '$' ? '$' : undefined;
  }
  if (token === '$$') return '$$';
  if (token === '\\(') return '\\)';
  if (token === '\\[') return '\\]';
  const environment = token.match(MATH_ENVIRONMENT)?.[1];
  return environment ? '\\end{' + environment + '}' : undefined;
}

/**
 * The style defaults out of a parsed `\psset`.
 *
 * Kept apart from `settings`, which is not purely psset state: the pspicture
 * parse function is invoked with `settings` as its receiver and assigns the
 * picture bounds onto it, so `settings` also carries x0, y0, x1, y1, w and h.
 * Copying those onto a shape overwrites its computed geometry with the corner
 * of the picture.
 *
 * @param declared - the result of parsing one \psset
 * @returns only the keys that are defaults for a later command
 */
function pssetStyle(declared: any): { [key: string]: any } {
  const style: { [key: string]: any } = {};
  for (const [key, value] of Object.entries(declared || {})) {
    if (PSSET_NON_STYLE.has(key)) continue;
    if (value === undefined) continue;
    style[key] = value;
  }
  return style;
}

/**
 * Applies the `\psset` defaults in force where a command was written.
 *
 * A command's own brackets win, its psset defaults come next, and the
 * hardcoded default in its parse function is only the last resort. That order
 * cannot be expressed by assigning before or after `parseOptions`, because by
 * the time the parse function returns there is no way to tell a hardcoded
 * `linecolor: 'black'` from one the author wrote — so the inline options are
 * re-read here, and a psset key is applied to anything the author left out.
 *
 * Without this, psset parsed and then discarded every style key: a picture
 * opening with `\psset{linewidth=2pt,linestyle=dashed,fillstyle=solid}` drew
 * plain thin outlines.
 *
 * @param data - the parsed command, mutated in place
 * @param settings - the psset state at this command's position in the source
 * @param raw - the command's source, read for its own bracket group
 */
function applyPsset(data: any, style: any, raw: string): void {
  if (!data || !style) return;
  const bracket = typeof raw === 'string' ? raw.match(/\[([^\]]*)\]/) : null;
  const inline = bracket ? bracket[1].split(',').map((p) => p.split('=')[0].trim()) : [];
  for (const [key, value] of Object.entries(style)) {
    if (inline.indexOf(key) !== -1) continue;
    data[key] = value;
  }
}

/**
 * The environment a command's coordinates should be computed against, once the
 * `\psset` above it has changed the units.
 *
 * A picture fixes its units when `\begin{pspicture}` is read, so a later
 * `\psset{xunit=2}` inside it had no effect at all — `\psellipse(0,0)(1,1.5)`
 * came out taller than wide where PSTricks draws it wider than tall.
 *
 * The picture's origin does not move when the units change: the box was laid
 * out with the units in force at `\begin`, and only the coordinates written
 * after the declaration are rescaled. `X(v)` is `(w - x1) * xunit + v * xunit`,
 * so holding the first term at its original value while the second takes the
 * new unit means solving for the `w` that keeps the offset — which is what the
 * adjusted bounds below do.
 *
 * @param env - the picture environment, carrying the units from \begin
 * @param units - the units in force where the command was written
 * @returns `env` itself when nothing changed, else a rescaled copy
 */
function envForUnits(env: any, units: any): any {
  if (!env || !units) return env;
  const xunit = Number(units.xunit);
  const yunit = Number(units.yunit);
  const sameX = !isFinite(xunit) || xunit === env.xunit;
  const sameY = !isFinite(yunit) || yunit === env.yunit;
  const sameR = !isFinite(Number(units.runit)) || Number(units.runit) === env.runit;
  if (sameX && sameY && sameR) return env;

  const scaled = { ...env };
  // A radius follows runit, and needs no origin correction: it is a length,
  // not a position.
  const runit = Number(units.runit);
  if (isFinite(runit) && runit > 0) scaled.runit = runit;
  if (!sameX && xunit > 0) {
    const originX = (env.w - env.x1) * env.xunit;
    scaled.xunit = xunit;
    scaled.w = originX / xunit + env.x1;
  }
  if (!sameY && yunit > 0) {
    const originY = env.y1 * env.yunit;
    scaled.yunit = yunit;
    scaled.y1 = originY / yunit;
  }
  return scaled;
}

/**
 * The brace group of an `\rput`, matched by depth rather than by regex.
 *
 * The rput expression ends in `\{(.*)\}`, which is greedy and brace-blind: on
 * `\rput(0,0){\pscircle(0,0){0.8}}` it captures through the inner group and
 * leaves the tail behind, which is how `0.8}` ended up rendered as a label.
 *
 * @param raw - the command's source
 * @returns the contents of the outermost brace group, empty when unbalanced
 */
function braceGroup(raw: string): string {
  if (typeof raw !== 'string') return '';
  const start = raw.indexOf('{');
  if (start === -1) return '';
  let depth = 0;
  for (let i = start; i < raw.length; i++) {
    if (raw[i] === '{') depth++;
    else if (raw[i] === '}' && --depth === 0) return raw.slice(start + 1, i);
  }
  return '';
}

/**
 * Names the numeric fields of a parsed command that came out non-finite.
 *
 * `X` and `Y` return NaN for a coordinate they cannot compute rather than
 * inventing one at the origin, so this is where that shows up: a command whose
 * geometry is unusable is reported against its own source location instead of
 * drawing a plausible shape in the wrong place.
 *
 * @param value - a parsed command's data
 * @returns the paths of the offending fields, empty when everything is usable
 */
function nonFiniteFields(value: any, path = '', depth = 0): string[] {
  if (depth > 4 || value === null || value === undefined) return [];
  if (typeof value === 'number') return isFinite(value) ? [] : [path || 'value'];
  if (Array.isArray(value)) {
    return value.flatMap((v, i) =>
      typeof v === 'number' && !isFinite(v) ? [`${path}[${i}]`] : nonFiniteFields(v, `${path}[${i}]`, depth + 1)
    );
  }
  if (typeof value !== 'object') return [];
  // `global` is the shared environment, not this command's own geometry.
  return Object.entries(value)
    .filter(([k]) => k !== 'global' && k !== 'env')
    .flatMap(([k, v]) => nonFiniteFields(v, path ? `${path}.${k}` : k, depth + 1));
}

/**
 * Parser: turns a LaTeX-ish document into the flat environment objects the
 * components consume ({type, lines, env, plot}) — but driven by the Peggy
 * grammar in src/grammar instead of per-line regular expressions.
 *
 * The grammar tokenizes structure (balanced environments, commands with args,
 * comments, verbatim). This class interprets that tree using the registries
 * (Text / Headers / Ignore / PSTricks / Delimiters), so the runtime extension
 * API (addEnvironment / addText / addHeaders) keeps working. It also collects
 * diagnostics (unclosed environments, unknown commands, syntax errors) that
 * were previously silent.
 */
class Parser {
  Ignore: any;
  Delimiters: any;
  Text: any;
  PSTricks: any;
  Headers: any;
  objects: any[];
  environment: any;
  settings: any;
  diagnostics: Diagnostic[];
  dialect: 'pstricks' | 'latex2js';
  readonly escapeHtml: boolean;
  readonly allowAuthorFormatting: boolean;
  counters: Counters;
  /** Style defaults declared by \psset, kept apart from `settings`. */
  style: { [key: string]: any };
  /**
   * True after walking a command or environment node: neither consumes the
   * newline that ends the source line it closes on, so the next empty Line
   * node is that EOL — not a blank line — and must not become a paragraph
   * break.
   */
  pendingEol = false;
  private mathLines: string[] = [];

  constructor(LaTeX2JS: any) {
    this.Ignore = LaTeX2JS.Ignore;
    this.Delimiters = LaTeX2JS.Delimiters;
    this.Text = LaTeX2JS.Text;
    this.PSTricks = LaTeX2JS.PSTricks;
    this.Headers = LaTeX2JS.Headers;
    this.escapeHtml = LaTeX2JS.escapeHtml;
    this.allowAuthorFormatting = LaTeX2JS.allowAuthorFormatting;
    this.objects = [];
    this.environment = null;
    this.settings = this.PSTricks.Functions.psset.call(this, [
      '',
      'units=1cm,linecolor=black,linestyle=solid,fillstyle=none'
    ]);
    this.style = pssetStyle(this.settings);
    this.diagnostics = [];
    // The embedding application can declare the dialect once for every document
    // it renders; a document's own \psset overrides it.
    this.dialect = normalizeDialect(LaTeX2JS.dialect) ?? 'pstricks';
    this.counters = new Counters();
  }

  /**
   * The number a sectioning command should carry, or null when it is starred.
   *
   * Text transforms call this through their receiver, so the registry stays
   * free of parser internals and a third-party transform that does not care
   * about numbering keeps working.
   *
   * @param level - which sectioning level is starting
   * @param raw - the command's source, so a starred form can opt out
   * @returns the dotted number, or null for an unnumbered heading
   */
  sectionNumber(level: SectionLevel, raw: string): string | null {
    if (/\\[a-z]+\*/.test(raw)) return null;
    return this.counters.section(level);
  }

  /**
   * The number a theorem-like environment should carry, or null when starred.
   *
   * @param name - the environment name, such as `theorem`
   * @param raw - the `\begin` source, so a starred form can opt out
   * @returns the next number for that kind, or null when unnumbered
   */
  environmentNumber(name: string, raw: string): number | null {
    if (/\{[a-z]+\*\}/.test(raw)) return null;
    return this.counters.environment(name);
  }

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------

  parse(text: string): any[] {
    this.diagnostics = [];
    // A parser instance is reused across documents; without this the second
    // would continue the first one's numbering, and inherit any colour the
    // first defined for itself.
    this.counters.reset();
    resetDefinedColors();
    if (!text) return [];
    const tree = this.parseTree(text);
    this.walk(tree);
    this.objects.forEach((obj) => {
      if (obj.type.match(/pspicture/)) {
        obj.plot = this.parsePSTricks(obj.commands || [], obj.env);
        delete obj.commands;
      }
    });
    return this.objects;
  }

  // -------------------------------------------------------------------------
  // Grammar integration
  // -------------------------------------------------------------------------

  parseTree(text: string): Segment[] {
    try {
      return pegParser.parse(text);
    } catch (err: any) {
      const loc = err.location || { start: { line: 1, column: 1 } };
      this.diagnostics.push({
        severity: 'error',
        message: `parse error: ${err.message || String(err)}`,
        line: loc.start.line,
        column: loc.start.column
      });
      // Degraded fallback: treat the whole input as a math text block.
      return [{ kind: 'raw', text: text }];
    }
  }

  // -------------------------------------------------------------------------
  // Tree walk
  // -------------------------------------------------------------------------

  walk(segments: Segment[]): void {
    this.objects = [];
    this.environment = { type: 'math', lines: [] };
    this.pendingEol = false;
    this.mathLines = [];
    segments.forEach((seg) => this.walkSegment(seg));
    this.newEnvironment('math');
  }

  walkSegment(seg: Segment): void {
    if (seg.kind === 'raw') {
      seg.text.split('\n').forEach((line: string) => this.pushMathLine(line));
      return;
    }
    switch (seg.kind) {
      case 'line':
        this.walkContent(seg);
        break;
      case 'env':
        this.walkEnv(seg as EnvNode);
        break;
      case 'strayEnd':
        if (this.isIgnored(seg.raw)) return;
        this.diagnose('warning', `unexpected \\end{${seg.name}}`, seg.loc);
        break;
    }
  }

  walkEnv(env: EnvNode): void {
    const name = env.name;

    // Ignored wrapper environments (center, document, interactive…) are
    // dropped, but their content is still walked in the current context.
    if (this.isIgnoredEnv(name)) {
      env.content.forEach((c) => this.walkContent(c));
      return;
    }

    const structural = env.verbatim || !!this.Delimiters[name];
    if (!structural) {
      // Non-structural environments (theorem, proof, quotation…) flatten into
      // the current environment as header text (handled by the Headers pass).
      const inPspicture = this.inPspicture();
      if (inPspicture) this.pushLine(env.begin.raw);
      else this.pushMathLine(env.begin.raw);
      this.pendingEol = true;
      env.content.forEach((c) => this.walkContent(c));
      if (env.end) {
        if (inPspicture) this.pushLine(env.end.raw);
        else this.pushMathLine(env.end.raw);
        this.pendingEol = true;
      } else {
        this.diagnose('warning', `unclosed \\begin{${name}}`, env.begin.loc);
      }
      return;
    }

    // Structural environment: close the current one and open a new one.
    this.newEnvironment(name);
    if (!env.verbatim) this.metaData(name, env);

    if (env.verbatim) {
      const v = env.content[0];
      this.environment.lines = v && v.kind === 'verbatim' ? v.text.split('\n') : [];
    } else if (name.match(/pspicture/)) {
      this.environment.commands = [];
      env.content.forEach((c) => this.walkContent(c));
    } else {
      // enumerate / itemize / nicebox: content is text lines (with transforms).
      this.walkTextContent(env.content);
    }

    if (env.end && env.end.name !== name) {
      this.diagnose(
        'warning',
        `\\end{${env.end.name}} does not match \\begin{${name}}`,
        env.end.loc
      );
    } else if (!env.end) {
      this.diagnose('warning', `unclosed environment '${name}'`, env.begin.loc);
    }
    this.newEnvironment('math');
  }

  /**
   * Walk a text environment's content, rejoining the nodes that came from one
   * source line.
   *
   * `EnvContent` matches `Command` before `Line`, and a command's tail stops at
   * the next command, so `\item First with \textbf{bold} text` arrives as two
   * command nodes. Walking them individually renders each as its own line,
   * which broke every list item at its first macro. pspicture keeps the
   * per-node walk, because it depends on receiving commands separately.
   */
  walkTextContent(content: any[]): void {
    let pending: any[] = [];

    const flush = (): void => {
      if (!pending.length) return;
      const text = pending
        .map((n) => (n.kind === 'line' ? this.lineToString(n) : n.raw))
        .join('');
      pending = [];
      this.pushMathLine(text);
    };

    content.forEach((node) => {
      if (node.kind === 'env') {
        flush();
        this.walkEnv(node);
        // The env did not consume the newline that ends the line it closes
        // on; the empty Line node carrying it is that EOL, not a paragraph
        // break.
        this.pendingEol = true;
        return;
      }

      // An empty Line is the newline itself: it closes the line being built,
      // or is a genuine paragraph break when there is nothing to close.
      if (node.kind === 'line' && node.parts.length === 0) {
        if (this.pendingEol && !pending.length) {
          this.pendingEol = false;
          return;
        }
        if (pending.length) flush();
        else this.pushBlankLine(false);
        return;
      }
      this.pendingEol = false;

      const at = node.loc && node.loc.line;
      const open = pending.length ? pending[0].loc && pending[0].loc.line : at;
      if (pending.length && at !== open) flush();
      pending.push(node);

      // A Line node consumed its own EOL, so nothing more belongs to it.
      if (node.kind === 'line') flush();
    });

    flush();
  }

  /**
   * Walk one node of environment content. Behavior depends on the current
   * environment: inside pspicture we collect commands (and raw lines) for plot
   * extraction; elsewhere lines go through the text/header passes.
   */
  walkContent(node: any): void {
    const inPspicture = this.inPspicture();

    switch (node.kind) {
      case 'line': {
        // Comment-only lines are dropped (mirrors the old /^%/ ignore rule).
        const allComments =
          node.parts.length > 0 && node.parts.every((p: any) => p.kind === 'comment');
        if (allComments) return;
        if (node.parts.length === 0) {
          // A command or env does not consume the newline ending its line;
          // the first empty Line after one is that EOL, not a blank line.
          if (this.pendingEol) {
            this.pendingEol = false;
            return;
          }
          this.pushBlankLine(inPspicture);
          return;
        }
        this.pendingEol = false;
        const text = this.lineToString(node);
        if (inPspicture) this.pushLine(text);
        else this.pushMathLine(text);
        break;
      }
      case 'command': {
        if (node.name === 'psset') {
          this.parseUnits(node.raw);
          return;
        }
        // The settings in force at THIS point in the source, not at the end of
        // it. Commands are collected during the walk and parsed afterwards, so
        // reading `this.settings` when they are parsed would give every shape
        // in the picture the last \psset rather than the one above it.
        if (inPspicture) {
          node.settings = { ...this.style };
          // Units are snapshotted separately: they are not style defaults to
          // copy onto a shape, they change how its coordinates are computed.
          node.units = {
            xunit: this.settings.xunit,
            yunit: this.settings.yunit,
            runit: this.settings.runit
          };
          this.environment.commands.push(node);
        }
        else {
          this.pushMathLine(node.raw);
          this.pendingEol = true;
        }
        break;
      }
      case 'env':
        this.walkEnv(node);
        this.pendingEol = true;
        break;
      default:
        break;
    }
  }

  /**
   * Convert a Line node's parts back to a string, dropping comment fragments.
   */
  lineToString(line: LineNode): string {
    return line.parts
      .filter((p) => p.kind !== 'comment')
      .map((p) => (p.kind === 'char' ? p.c : (p as CommandNode).raw))
      .join('');
  }

  // -------------------------------------------------------------------------
  // Line handling
  // -------------------------------------------------------------------------

  inPspicture(): boolean {
    return !!(this.environment && this.environment.type.match(/pspicture/));
  }

  pushBlankLine(inPspicture: boolean): void {
    if (inPspicture) return;
    if (this.inPspicture()) return;
    this.pushBlankTextLine();
  }

  private pushBlankTextLine(): void {
    if (this.environment.type === 'math') this.mathLines.push('');
    else this.environment.lines.push('<br>');
  }

  pushMathLine(text: string): void {
    if (this.isIgnored(text)) return;
    if (!text.trim().length) {
      this.pushBlankTextLine();
      return;
    }
    if (this.PSTricks.Expressions.psset.test(text)) {
      this.parseUnits(text);
      return;
    }
    if (DEFINECOLOR_RE.test(text)) {
      this.parseDefineColor(text);
      return;
    }
    if (this.environment.type === 'math') {
      this.mathLines.push(text);
    } else {
      const processed = this.parseText(text);
      if (processed.trim().length) this.environment.lines.push(processed);
    }
  }

  /** Raw line inside a pspicture: no text/header transforms (they corrupt
   *  PSTricks content). */
  pushLine(line: string): void {
    var add = true;
    this.Ignore.forEach((exp: RegExp) => {
      if (exp.test(line)) {
        add = false;
      }
    });
    if (add && typeof line === 'string' && line.trim().length) {
      if (this.PSTricks.Expressions.psset.test(line)) {
        this.parseUnits(line);
      } else if (DEFINECOLOR_RE.test(line)) {
        this.parseDefineColor(line);
      } else {
        this.environment.lines.push(line);
      }
    }
  }

  isIgnored(line: string): boolean {
    return this.Ignore.some((exp: RegExp) => exp.test(line));
  }

  isIgnoredEnv(name: string): boolean {
    return this.isIgnored('\\begin{' + name + '}');
  }

  /**
   * Groups lines into paragraphs, the way TeX does.
   *
   * TeX has no concept of a blank line as vertical space: a run of them, of
   * any length, is a single `\par`, and the gap between paragraphs comes from
   * `\parskip` — a style, set once for the document, not something an author
   * dials in by pressing return more times. Two blank lines and one are the
   * same input.
   *
   * This used to emit one `<br>` per blank line, so the gap was however many
   * times the author happened to hit return, and no stylesheet could adjust
   * it. Paragraphs are real elements now and the spacing is theirs, which is
   * both what TeX means and the only version a theme can restyle.
   *
   * Block elements are passed through untouched: a heading, list or picture is
   * not part of a paragraph and brings its own margins.
   *
   * @param lines - the environment's rendered lines
   * @returns the lines with runs of text wrapped in paragraphs
   */
  paragraphize(lines: string[]): string[] {
    const isBlock = (l: string) =>
      /^\s*<\/?(h[1-6]|ul|ol|li|p|div|table|blockquote|pre|figure)\b/i.test(l);
    // Display-math environments MathJax recognizes in running text. One is a
    // single unit however many lines it spans: splitting it across paragraph
    // elements breaks the begin/end into separate text nodes, and MathJax can
    // only match them within one node — the environment then renders as raw
    // source.
    const out: string[] = [];
    let para: string[] = [];
    let mathEnv: string[] | null = null;
    let mathEnd: string | undefined;
    let mathDepth = 0;
    let displayInParagraph = false;
    let authorBlock: string | undefined;

    const flush = (): void => {
      if (!para.length) return;
      out.push('<p class="para">' + para.join('\n') + '</p>');
      para = [];
    };

    const tokenLines = lines.map(line => [...line.matchAll(TEXT_TOKENS)]);
    for (const [lineIndex, line] of lines.entries()) {
      const wasInMath = !!mathEnd;
      const wasInline = mathEnd === '$' || mathEnd === '\\)';
      const matches = tokenLines[lineIndex];
      for (const [index, match] of matches.entries()) {
        if (mathEnd) {
          if (match[0] === '{') mathDepth++;
          if (match[0] === '}') mathDepth = Math.max(0, mathDepth - 1);
          if (match[0] === mathEnd && mathDepth === 0) mathEnd = undefined;
        } else {
          mathEnd = mathCloser(match[0], match[0] === '$'
            ? this.remainingMathTokens(lines, tokenLines, lineIndex, index)
            : []);
        }
      }
      if (wasInMath || mathEnd) {
        const closesInlineIntoNamedBlock = wasInline &&
          /^\\end\{(?:align|alignat|equation|eqnarray|gather|multline)\*?\}$/.test(mathEnd ?? '');
        if (!mathEnv && !closesInlineIntoNamedBlock &&
            (wasInline || displayInParagraph || mathEnd === '$' || mathEnd === '\\)')) {
          if (line !== '<br>') para.push(line);
          displayInParagraph = !!mathEnd && mathEnd !== '$' && mathEnd !== '\\)';
          continue;
        }
        if (!mathEnv) {
          flush();
          mathEnv = [];
        }
        if (line !== '<br>') mathEnv.push(line);
        if (!mathEnd) {
          out.push(mathEnv.join('\n'));
          mathEnv = null;
        }
        continue;
      }
      if (this.allowAuthorFormatting && authorBlock && !isBlock(line)) {
        out.push(line);
        if (line.includes('</' + authorBlock + '>')) authorBlock = undefined;
        continue;
      }
      // Any run of these ends the paragraph, and a run is one break however
      // long it is — consecutive flushes after the first do nothing.
      if (line === '<br>') {
        flush();
        continue;
      }
      if (isBlock(line)) {
        flush();
        out.push(line);
        if (this.allowAuthorFormatting) {
          const tag = line.match(/^\s*<(p|li|h[1-6])>/)?.[1];
          authorBlock = tag && !line.includes('</' + tag + '>') ? tag : undefined;
        }
        continue;
      }
      para.push(line);
    }
    // An unclosed environment is author error; emit what we have rather than
    // dropping it.
    if (mathEnv) out.push(mathEnv.join('\n'));
    flush();
    return out;
  }

  newEnvironment(type: string): void {
    if (this.mathLines.length) {
      const lines = this.mathLines;
      const tokenLines = lines.map(line => [...line.matchAll(TEXT_TOKENS)]);
      const formatting = this.authorFormattingTokens(lines, tokenLines);
      this.environment.lines = lines.map((line, index) => {
        if (!line) return '<br>';
        return this.parseText(line, tokenLines[index].filter(token => formatting.has(token)));
      }).filter(line => line.trim().length);
      this.mathLines = [];
    }
    if (
      this.environment &&
      (this.environment.lines.length || this.environment.type !== 'math')
    ) {
      this.environment.settings = { ...this.settings };
      // Only the plain text environment. A list keeps its \item lines for its
      // own component to turn into <li>, verbatim is literal, a picture is
      // commands, and a nicebox is a single inline run — wrapping any of those
      // in paragraphs breaks the element that consumes them.
      if (this.environment.type === 'math') {
        this.environment.lines = this.paragraphize(this.environment.lines);
      }
      this.objects.push(this.environment);
    }
    this.environment = {
      type: type,
      lines: []
    };
  }

  /**
   * Records a `\definecolor{name}{model}{spec}`.
   *
   * xcolor lets a document define its own colours, and a document that wants a
   * shade xcolor does not name — a browser colour such as `lightblue`, say —
   * can define it rather than rely on the renderer guessing. That is what makes
   * such a page valid LaTeX instead of only valid here.
   */
  parseDefineColor(text: string, loc?: any): void {
    const m = String(text || '').match(DEFINECOLOR_RE);
    if (!m) return;
    if (!defineColor(m[1], m[2], m[3])) {
      this.diagnose(
        'warning',
        `\\definecolor{${m[1]}}: the ${JSON.stringify(m[2])} model with ` +
          `${JSON.stringify(m[3])} is not one this understands; the colour is left undefined`,
        loc
      );
    }
  }

  parseUnits(line: string): void {
    var m = line.replace(/\n/g, ' ').match(this.PSTricks.Expressions.psset);
    const declared = this.PSTricks.Functions.psset.call(this, m);
    if (declared.dialect) this.dialect = declared.dialect;
    Object.assign(this.settings, declared);
    Object.assign(this.style, pssetStyle(declared));
  }

  metaData(environment: string, envNode: EnvNode): void {
    if (this.PSTricks.Expressions.hasOwnProperty(environment)) {
      this.environment.match = envNode.begin.raw
        .replace(/\n/g, ' ')
        .match(this.PSTricks.Expressions[environment]);
      if (!this.environment.match) {
        this.diagnose(
          'error',
          `could not parse \\begin{${environment}} arguments`,
          envNode.begin.loc
        );
        this.environment.env = {};
        this.environment.env.xunit = this.settings.xunit;
        this.environment.env.yunit = this.settings.yunit;
        return;
      }
      this.environment.env = this.PSTricks.Functions[environment].call(
        this.settings,
        this.environment.match
      );
      if (environment.match(/pspicture/)) {
        if (typeof this.environment.env.xunit === 'undefined') {
          this.environment.env.xunit = this.settings.xunit;
        }
        if (typeof this.environment.env.yunit === 'undefined') {
          this.environment.env.yunit = this.settings.yunit;
        }
        // A radius is scaled by runit, not by xunit, so it has to reach the
        // env too or every circle falls back to the coordinate unit.
        if (typeof this.environment.env.runit === 'undefined') {
          this.environment.env.runit = this.settings.runit;
        }
        // Renderers read the dialect for the handful of semantics it changes.
        this.environment.env.dialect = this.dialect;
      }
    }
  }

  // -------------------------------------------------------------------------
  // PSTricks command extraction (ordered)
  // -------------------------------------------------------------------------

  /**
   * Extract plot data from the ordered command nodes of a pspicture.
   * Returns the grouped `plot` map (keyed by command type, used by the
   * interactive re-render paths) and records the ordered `elements` list on
   * the env for source-order initial rendering.
   */
  parsePSTricks(commands: CommandNode[], env: any): any {
    var plot: { [key: string]: any[] } = {};
    const entries = Object.entries(this.PSTricks.Expressions);
    entries.forEach(([k, _exp]) => {
      plot[k] = [];
    });

    const elements: any[] = [];
    this.extractCommands(commands, env, plot, elements);
    env.elements = elements;
    return plot;
  }

  /**
   * Extract one command node into `plot` (grouped) and `elements` (ordered).
   * Recurses into `\multido` bodies (expanded, counter substituted) and
   * `\pscustom` bodies (the renderer re-parses those itself — the command is
   * kept as a single element with its raw body).
   */
  extractCommands(
    commands: CommandNode[],
    env: any,
    plot: { [key: string]: any[] },
    elements: any[]
  ): void {
    commands.forEach((node) => {
      const k = node.name;
      const exp = this.PSTricks.Expressions[k];
      if (!exp) {
        this.diagnose('warning', `unknown command \\${k} in pspicture`, node.loc);
        return;
      }
      // The grammar captures commands across lines; the semantic regexes are
      // single-line, so collapse internal newlines before matching.
      const raw = node.raw.replace(/\n/g, ' ');
      const m = raw.match(exp);
      if (!m) {
        this.diagnose(
          'warning',
          `could not parse \\${k}: ${JSON.stringify(node.raw)}`,
          node.loc
        );
        return;
      }
      // Units declared inside the picture rescale what comes after them.
      const cmdEnv = envForUnits(env, node.units);
      const data = this.PSTricks.Functions[k].call(cmdEnv, m);
      applyPsset(data, node.settings, node.raw);
      // An `arrows` declared by \psset arrives as a string after the parse
      // function has already turned its own into flags, so it is normalized
      // once more here rather than in each of them.
      normalizeArrows(data);

      // \multido{var=start+step}{count}{body} — expand and recurse.
      if (k === 'multido') {
        this.expandMultido(data, env, plot, elements, node);
        return;
      }

      // \pscustom{...} — pre-extract the inner commands into pixel data so
      // the renderer can build a single filled/stroked path.
      if (k === 'pscustom' && data.body) {
        data.commands = this.extractCustomBody(data.body, cmdEnv);
      }

      // \rput(x,y){...} places its contents at (x,y). The contents are usually
      // a label, and were assumed to be one — so a graphics command inside an
      // rput drew nothing at all, and the tail the greedy regex left over was
      // set as text. Graphics are placed by translating a group, which keeps
      // them in document order among the other shapes rather than in the
      // separate DOM pass the labels go through.
      if (k === 'rput') {
        const children = this.extractCustomBody(braceGroup(node.raw), cmdEnv);
        if (children.length) {
          // The contents' own origin lands on (x,y), so the offset is the
          // command's position measured from where (0,0) falls.
          const originX = (cmdEnv.w - cmdEnv.x1) * cmdEnv.xunit;
          const originY = cmdEnv.y1 * cmdEnv.yunit;
          elements.push({
            name: 'rputgroup',
            data: { dx: data.x - originX, dy: data.y - originY, children },
            match: m,
            fn: this.PSTricks.Functions[k],
            loc: node.loc
          });
          return;
        }
        if (typeof data.text === 'string') {
          data.text = this.parseLabel(data.text);
        }
      }

      plot[k].push({ data: data, env: env, match: m, fn: this.PSTricks.Functions[k] });
      // Under the PSTricks reading, anything this project added is worth
      // naming. A document that declares the LaTeX2JS dialect has said it means
      // to use them, so it is not told again.
      if (this.dialect === 'pstricks') {
        // `data` carries the command's parsed options, which is what the
        // detector inspects alongside the raw source.
        for (const use of dialectUses(k, node.raw ?? '', data)) {
          this.diagnose(
            'warning',
            `${use.construct} is a LaTeX2JS extension: ${use.detail}. ` +
              'Declare \\psset{dialect=latex2js} if that is intended.',
            node.loc
          );
        }
      }

      if (data && data.plotpointsIgnored !== undefined) {
        this.diagnose(
          'warning',
          `plotpoints=${data.plotpointsIgnored} needs at least 2 samples to mean anything; ` +
            'the default sampling was used instead',
          node.loc
        );
      }

      const bad = nonFiniteFields(data);
      if (bad.length) {
        this.diagnose(
          'warning',
          `\\${k} produced no usable value for ${bad.join(', ')}; it will not be drawn`,
          node.loc
        );
      }

      elements.push({ name: k, data: data, match: m, fn: this.PSTricks.Functions[k], loc: node.loc });

      // side effects preserved from the old parser:
      if (k === 'psaxes' && plot[k].length > 0) {
        const axesData = plot[k][plot[k].length - 1].data;
        if (axesData && axesData.dx !== undefined) {
          env.dx = axesData.dx;
          env.dy = axesData.dy;
          env.origin = axesData.origin;
        }
      }
      if (k === 'uservariable') {
        env.variables = env.variables || {};
        env.variables[data.name] = data.value;
      }
    });
  }

  /** Expand a \multido loop into its constituent commands. */
  expandMultido(
    data: any,
    env: any,
    plot: { [key: string]: any[] },
    elements: any[],
    node: CommandNode
  ): void {
    if (!data.variable || !(data.count > 0) || !data.body) return;
    const re = new RegExp('\\\\' + data.variable + '\\b', 'g');
    for (let i = 0; i < data.count; i++) {
      const value = data.start + i * data.step;
      const body = data.body.replace(re, String(value));
      this.commandNodesFrom(this.parseTree(body)).forEach((cmd) => {
        this.extractCommands([cmd], env, plot, elements);
      });
    }
  }

  /**
   * Extract the inner commands of a \pscustom body into pixel data for the
   * renderer. Commands that need DOM/runtime handling (rput, slider, psset,
   * nested pscustom, multido) are skipped.
   */
  extractCustomBody(body: string, env: any): any[] {
    const out: any[] = [];
    const skip = ['rput', 'slider', 'psset', 'pspicture', 'pscustom', 'multido', 'uservariable'];
    this.commandNodesFrom(this.parseTree(body)).forEach((node) => {
      const k = node.name;
      if (skip.indexOf(k) !== -1) return;
      const exp = this.PSTricks.Expressions[k];
      if (!exp) return;
      const m = node.raw.replace(/\n/g, ' ').match(exp);
      if (!m) return;
      try {
        const data = this.PSTricks.Functions[k].call(env, m);
        if (data) out.push({ key: k, data: data });
      } catch (err) {
        /* ignore malformed inner commands */
      }
    });
    return out;
  }

  /**
   * Flatten parsed segments into an ordered list of command nodes, walking
   * into line parts and nested environments.
   */
  commandNodesFrom(segs: Segment[]): CommandNode[] {
    const out: CommandNode[] = [];
    const walk = (seg: any): void => {
      if (seg.kind === 'command') out.push(seg);
      else if (seg.kind === 'line') {
        (seg.parts || []).forEach((p: any) => {
          if (p.kind === 'command') out.push(p);
        });
      } else if (seg.kind === 'env') {
        (seg.content || []).forEach(walk);
      }
    };
    segs.forEach(walk);
    return out;
  }

  // -------------------------------------------------------------------------
  // Text / header transforms (reused from the old parser, string-based)
  // -------------------------------------------------------------------------

  /**
   * Text transforms run in sequence over one line, so each must match the
   * value the previous ones produced. Matching the pristine line instead makes
   * `matchrepl` search `contents` for a literal that an earlier transform has
   * already rewritten, and the replacement silently does nothing — which is
   * why `\section{Cauchy--Schwarz}` survived as source text once `--` had
   * become an en dash.
   */
  parseTextExpression(_line: string, exp: RegExp, k: string, contents: string): string {
    var match = contents.match(exp);
    if (match) {
      return this.Text.Functions[k].call(this, match, contents);
    }
    return contents;
  }

  parseHeadersExpression(line: string, exp: RegExp, k: string, contents: string): string {
    var match = line.match(exp);
    if (match) {
      // The match is passed so a numbered environment can see whether its
      // \begin was starred, which is how LaTeX spells "do not number this one".
      return this.Headers.Functions[k].call(this, match);
    }
    return contents;
  }

  parseText(line: string, formatting?: RegExpMatchArray[]): string {
    var contents = this.parseTextTransforms(line, formatting);

    // HEADERS
    Object.entries(this.Headers.Expressions).forEach(([k, exp]: [string, any]) => {
      contents = this.parseHeadersExpression(line, exp, k, contents);
    });

    return contents;
  }

  parseLabel(line: string): string {
    var contents = '';
    var textStart = 0;
    var mathStart = -1;

    for (var i = 0; i < line.length; i++) {
      if (line[i] !== '$') {
        continue;
      }
      if (mathStart === -1) {
        contents += this.parseTextTransforms(line.slice(textStart, i));
        mathStart = i;
      } else {
        contents += this.escapeText(line.slice(mathStart, i + 1));
        textStart = i + 1;
        mathStart = -1;
      }
    }

    if (mathStart === -1) {
      contents += this.parseTextTransforms(line.slice(textStart));
    } else {
      contents += this.parseTextTransforms(line.slice(mathStart));
    }

    return contents;
  }

  escapeText(text: string): string {
    return this.escapeHtml
      ? text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      : text;
  }

  private remainingMathTokens(
    lines: string[], tokenLines: RegExpMatchArray[][], lineIndex: number, tokenIndex: number
  ): RegExpMatchArray[] {
    const rest = tokenLines[lineIndex].slice(tokenIndex + 1);
    for (let i = lineIndex + 1; i < lines.length && lines[i] && lines[i] !== '<br>'; i++) {
      const dollars = tokenLines[i].filter(([token]) => token === '$').length;
      if (dollars > 0 && dollars % 2 === 0) break;
      rest.push(...tokenLines[i]);
    }
    return rest;
  }

  private authorFormattingTokens(lines: string[], tokenLines: RegExpMatchArray[][]): Set<RegExpMatchArray> {
    const formatting = new Set<RegExpMatchArray>();
    if (!this.escapeHtml || !this.allowAuthorFormatting) return formatting;

    const stack: { name: string; valid: boolean; tokens: RegExpMatchArray[] }[] = [];
    let mathEnd: string | undefined;
    let mathDepth = 0;
    let comment = false;
    for (const [lineIndex, matches] of tokenLines.entries()) {
      const line = lines[lineIndex];
      let commentEnd = -1;
      if (comment) {
        commentEnd = line.indexOf('-->');
        if (commentEnd < 0) continue;
        comment = false;
        commentEnd += 3;
      }
      for (const [index, match] of matches.entries()) {
        if (match.index! < commentEnd) continue;
        const [token, close, spelling] = match;
        if (mathEnd) {
          if (token === '{') mathDepth++;
          if (token === '}') mathDepth = Math.max(0, mathDepth - 1);
          if (token === mathEnd && mathDepth === 0) mathEnd = undefined;
          continue;
        }
        if (token.startsWith('<!--')) {
          comment = !token.endsWith('-->');
          continue;
        }
        if (!spelling) {
          mathEnd = mathCloser(token, token === '$' ? this.remainingMathTokens(lines, tokenLines, lineIndex, index) : []);
          continue;
        }
        const name = spelling.toLowerCase();
        const parent = stack[stack.length - 1];
        const exact = AUTHOR_FORMATTING.test(name) &&
          (token === '<' + close + name + '>' || token === '<br/>') &&
          line[match.index! - 1] !== '<' && line[match.index! + token.length] !== '>';
        if (VOID_TAG.test(name)) {
          if (exact && !close && parent?.valid !== false) {
            if (parent) parent.tokens.push(match);
            else formatting.add(match);
          }
        } else if (!close) {
          if (token.endsWith('/>')) continue;
          stack.push({ name, valid: exact && parent?.valid !== false, tokens: [match] });
        } else {
          const open = stack.map(tag => tag.name).lastIndexOf(name);
          if (open === -1) continue;
          const [element, ...unclosed] = stack.splice(open);
          if (!element.valid || !exact || unclosed.length) continue;
          const outer = stack[stack.length - 1];
          element.tokens.push(match);
          if (outer) outer.tokens.push(...element.tokens);
          else for (const tag of element.tokens) formatting.add(tag);
        }
      }
    }
    return formatting;
  }

  private escapeProse(text: string, formatting: RegExpMatchArray[]): string {
    let result = '';
    let end = 0;
    for (const match of formatting) {
      const start = match.index!;
      const token = match[0];
      result += this.escapeText(text.slice(end, start));
      result += token === '<br>' ? '<br/>' : token;
      end = start + token.length;
    }
    return result + this.escapeText(text.slice(end));
  }

  parseTextTransforms(line: string, formatting?: RegExpMatchArray[]): string {
    var contents = formatting ? this.escapeProse(line, formatting) : this.escapeText(line);
    Object.entries(this.Text.Expressions).forEach(([k, exp]: [string, any]) => {
      contents = this.parseTextExpression(line, exp, k, contents);
    });

    return contents;
  }

  // -------------------------------------------------------------------------
  // Diagnostics
  // -------------------------------------------------------------------------

  diagnose(severity: 'error' | 'warning', message: string, loc?: Loc): void {
    this.diagnostics.push({
      severity: severity,
      message: message,
      line: loc ? loc.line : undefined,
      column: loc ? loc.column : undefined
    });
  }
}

export default Parser;
