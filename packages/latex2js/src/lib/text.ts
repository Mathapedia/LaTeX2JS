import { matchrepl, simplerepl } from '@latex2js/utils';
import { decodeHTMLAttribute } from 'entities';

export const Expressions = {
  emph: /\\emph\{[^}]*\}/g,
  bf: /\{*\\bf [^}]*\}/g,
  rm: /\{*\\rm [^}]*\}/g,
  sl: /\{*\\sl [^}]*\}/g,
  it: /\{*\\it [^}]*\}/g,
  tt: /\{*\\tt [^}]*\}/g,
  mdash: /---/g,
  ndash: /--/g,
  openq: /``/g,
  closeq: /''/g,
  TeX: /\\TeX\\|\\TeX/g,
  LaTeX: /\\LaTeX\\|\\LaTeX/g,
  vspace: /\\vspace/g,
  cite: /\\cite\[\d+\]\{[^}]*\}/g,
  href: /\\href\{[^}]*\}\{[^}]*\}/g,
  img: /\\img\{[^}]*\}/g,
  set: /\\set\{[^}]*\}/g,
  youtube: /\\youtube\{[^}]*\}/g,
  euler: /Euler\^/g,
  textbf: /\\textbf\{[^}]*\}/g,
  textit: /\\textit\{[^}]*\}/g,
  texttt: /\\texttt\{[^}]*\}/g,
  textrm: /\\textrm\{[^}]*\}/g,
  textsc: /\\textsc\{[^}]*\}/g,
  underline: /\\underline\{[^}]*\}/g,
  overline: /\\overline\{[^}]*\}/g,
  section: /\\section\*?\{[^}]*\}/,
  subsection: /\\subsection\*?\{[^}]*\}/,
  subsubsection: /\\subsubsection\*?\{[^}]*\}/,
  paragraph: /\\paragraph\{[^}]*\}/,
  hspace: /\\hspace\{[^}]*\}/,
  noindent: /\\noindent/g,
  newpage: /\\newpage/g,
  hrule: /\\hrule/g,
  rule: /\\rule\{[^}]*\}\{[^}]*\}/g,
  textcolor: /\\textcolor\{[^}]*\}\{[^}]*\}/g,
  footnote: /\\footnote\{[^}]*\}/g,
};


/**
 * Renders one sectioning command, numbered unless it is starred.
 *
 * The number comes from the parser through the receiver, so this registry
 * carries no parser internals and a host that supplies neither still renders
 * the heading — just without a number.
 *
 * @param tag - the heading element for this level
 * @param level - the sectioning level, for the counter
 * @param m - the match: [full, star, title]
 * @param parser - the receiver, when the caller supplied one
 * @returns the heading markup
 */
function heading(tag: string, level: string, m: RegExpMatchArray, parser: any): string {
  const starred = m[1] === '*';
  const title = m[2];
  const number = !starred && parser && typeof parser.sectionNumber === 'function'
    ? parser.sectionNumber(level, m[0])
    : null;
  const label = number === null || number === undefined
    ? ''
    : '<span class="section-number">' + number + '</span> ';
  return '<' + tag + '>' + label + title + '</' + tag + '>';
}

function attribute(value: string, escapeHtml = false): string {
  return escapeHtml ? value.replace(/["'<>\\]/g, c => '&#' + c.charCodeAt(0) + ';') : value;
}

function url(value: string, escapeHtml: boolean): string | undefined {
  if (!escapeHtml) return value;
  const source = value.replace(/&(amp|lt|gt);/g, entity => decodeHTMLAttribute(entity));
  const trimmed = decodeHTMLAttribute(source).trim();
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return;
  if (/^[^/?#]*:/.test(trimmed) && !/^(?:https?|mailto|tel):/i.test(trimmed)) return;
  return attribute(trimmed.replace(/&/g, '&amp;'), true);
}

export const Functions = {
  cite: function(this: { escapeHtml?: boolean }, m: any[], contents: string): string {
    m.forEach((match: any) => {
      var m2 = match.match(/\\cite\[(\d+)\]\{([^}]*)\}/);
      var m = location.pathname.match(/\/books\/(\d+)\//);
      var book_id: number = 0;
      if (m) {
        book_id = parseInt(m[1], 10);
      }
      contents = contents.replace(
        m2.input,
        () => '<a data-bypass="true" href="/references/' +
          book_id +
          '/' +
          attribute(m2[2], this?.escapeHtml) +
          '">[p' +
          m2[1] +
          ']</a>'
      );
    });
    return contents;
  },
  img: matchrepl(/\\img\{([^}]*)\}/, function(m: RegExpMatchArray) {
    const src = url(m[1], this?.escapeHtml);
    if (src === undefined) return m[0];
    return (
      '<div class="latex2js-figure"><img src="' +
      src +
      '"></div>'
    );
  }),
  youtube: matchrepl(/\\youtube\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return (
      '<div class="latex2js-figure"><iframe width="560" height="315" src="https://www.youtube.com/embed/' +
      attribute(m[1], this?.escapeHtml) +
      '" frameborder="0" allowfullscreen></iframe></div>'
    );
  }),
  href: matchrepl(/\\href\{([^}]*)\}\{([^}]*)\}/, function(m: RegExpMatchArray) {
    const href = url(m[1], this?.escapeHtml);
    return href === undefined ? m[2] : '<a href="' + href + '">' + m[2] + '</a>';
  }),
  set: matchrepl(/\\set\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<i>' + m[1] + '</i>';
  }),
  euler: simplerepl(/Euler\^/, 'exp'),
  emph: matchrepl(/\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<i>' + m[1] + '</i>';
  }),
  bf: matchrepl(/\{*\\bf ([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<b>' + m[1] + '</b>';
  }),
  rm: matchrepl(/\{*\\rm ([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<span class="rm">' + m[1] + '</span>';
  }),
  sl: matchrepl(/\{*\\sl ([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<i>' + m[1] + '</i>';
  }),
  it: matchrepl(/\{*\\it ([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<i>' + m[1] + '</i>';
  }),
  tt: matchrepl(/\{*\\tt ([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<span class="tt">' + m[1] + '</span>';
  }),
  ndash: simplerepl(/--/g, '&ndash;'),
  mdash: simplerepl(/---/g, '&mdash;'),
  openq: simplerepl(/``/g, '&ldquo;'),
  closeq: simplerepl(/''/g, '&rdquo;'),
  vspace: simplerepl(/\\vspace/g, '<br>'),
  TeX: simplerepl(/\\TeX\\|\\TeX/g, '$\\TeX$'),
  LaTeX: simplerepl(/\\LaTeX\\|\\LaTeX/g, '$\\LaTeX$'),
  textbf: matchrepl(/\\textbf\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<b>' + m[1] + '</b>';
  }),
  textit: matchrepl(/\\textit\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<i>' + m[1] + '</i>';
  }),
  texttt: matchrepl(/\\texttt\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<span class="tt">' + m[1] + '</span>';
  }),
  textrm: matchrepl(/\\textrm\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<span class="rm">' + m[1] + '</span>';
  }),
  textsc: matchrepl(/\\textsc\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<span style="font-variant: small-caps;">' + m[1] + '</span>';
  }),
  underline: matchrepl(/\\underline\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<u>' + m[1] + '</u>';
  }),
  overline: matchrepl(/\\overline\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<span style="text-decoration: overline;">' + m[1] + '</span>';
  }),
  section: matchrepl(/\\section(\*?)\{([^}]*)\}/, function(this: any, m: RegExpMatchArray) {
    return heading('h2', 'section', m, this);
  }),
  subsection: matchrepl(/\\subsection(\*?)\{([^}]*)\}/, function(this: any, m: RegExpMatchArray) {
    return heading('h3', 'subsection', m, this);
  }),
  subsubsection: matchrepl(/\\subsubsection(\*?)\{([^}]*)\}/, function(this: any, m: RegExpMatchArray) {
    return heading('h4', 'subsubsection', m, this);
  }),
  paragraph: matchrepl(/\\paragraph\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<h5>' + m[1] + '</h5>';
  }),
  hspace: matchrepl(/\\hspace\{([^}]*)\}/, function(_m: RegExpMatchArray) {
    return '&nbsp; ';
  }),
  noindent: simplerepl(/\\noindent/g, ''),
  newpage: simplerepl(/\\newpage/g, '<br><br>'),
  hrule: simplerepl(/\\hrule/g, '<hr>'),
  rule: matchrepl(/\\rule\{([^}]*)\}\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return (
      '<span style="display:inline-block;width:' +
      attribute(m[1], this?.escapeHtml) +
      ';height:' +
      attribute(m[2], this?.escapeHtml) +
      ';background:currentColor;"></span>'
    );
  }),
  textcolor: matchrepl(/\\textcolor\{([^}]*)\}\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<span style="color:' + attribute(m[1], this?.escapeHtml) + ';">' + m[2] + '</span>';
  }),
  footnote: matchrepl(/\\footnote\{([^}]*)\}/, function(m: RegExpMatchArray) {
    return '<sup class="footnote">' + m[1] + '</sup>';
  }),
};

export default {
  Expressions,
  Functions,
};
