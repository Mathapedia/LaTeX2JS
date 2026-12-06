"use strict";
var LaTeX2HTML5 = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // ../latex2js/src/grammar/parser.js
  var require_parser = __commonJS({
    "../latex2js/src/grammar/parser.js"(exports, module) {
      "use strict";
      var peg$SyntaxError = class extends SyntaxError {
        constructor(message, expected, found, location2) {
          super(message);
          this.expected = expected;
          this.found = found;
          this.location = location2;
          this.name = "SyntaxError";
        }
        format(sources) {
          let str = "Error: " + this.message;
          if (this.location) {
            let src = null;
            const st = sources.find((s2) => s2.source === this.location.source);
            if (st) {
              src = st.text.split(/\r\n|\n|\r/g);
            }
            const s = this.location.start;
            const offset_s = this.location.source && typeof this.location.source.offset === "function" ? this.location.source.offset(s) : s;
            const loc = this.location.source + ":" + offset_s.line + ":" + offset_s.column;
            if (src) {
              const e = this.location.end;
              const filler = "".padEnd(offset_s.line.toString().length, " ");
              const line = src[s.line - 1];
              const last = s.line === e.line ? e.column : line.length + 1;
              const hatLen = last - s.column || 1;
              str += "\n --> " + loc + "\n" + filler + " |\n" + offset_s.line + " | " + line + "\n" + filler + " | " + "".padEnd(s.column - 1, " ") + "".padEnd(hatLen, "^");
            } else {
              str += "\n at " + loc;
            }
          }
          return str;
        }
        static buildMessage(expected, found) {
          function hex(ch) {
            return ch.codePointAt(0).toString(16).toUpperCase();
          }
          const nonPrintable = Object.prototype.hasOwnProperty.call(RegExp.prototype, "unicode") ? new RegExp("[\\p{C}\\p{Mn}\\p{Mc}]", "gu") : null;
          function unicodeEscape(s) {
            if (nonPrintable) {
              return s.replace(nonPrintable, (ch) => "\\u{" + hex(ch) + "}");
            }
            return s;
          }
          function literalEscape(s) {
            return unicodeEscape(s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, (ch) => "\\x0" + hex(ch)).replace(/[\x10-\x1F\x7F-\x9F]/g, (ch) => "\\x" + hex(ch)));
          }
          function classEscape(s) {
            return unicodeEscape(s.replace(/\\/g, "\\\\").replace(/\]/g, "\\]").replace(/\^/g, "\\^").replace(/-/g, "\\-").replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, (ch) => "\\x0" + hex(ch)).replace(/[\x10-\x1F\x7F-\x9F]/g, (ch) => "\\x" + hex(ch)));
          }
          const DESCRIBE_EXPECTATION_FNS = {
            literal(expectation) {
              return '"' + literalEscape(expectation.text) + '"';
            },
            class(expectation) {
              const escapedParts = expectation.parts.map(
                (part) => Array.isArray(part) ? classEscape(part[0]) + "-" + classEscape(part[1]) : classEscape(part)
              );
              return "[" + (expectation.inverted ? "^" : "") + escapedParts.join("") + "]" + (expectation.unicode ? "u" : "");
            },
            any() {
              return "any character";
            },
            end() {
              return "end of input";
            },
            other(expectation) {
              return expectation.description;
            }
          };
          function describeExpectation(expectation) {
            return DESCRIBE_EXPECTATION_FNS[expectation.type](expectation);
          }
          function describeExpected(expected2) {
            const descriptions = expected2.map(describeExpectation);
            descriptions.sort();
            if (descriptions.length > 0) {
              let j = 1;
              for (let i = 1; i < descriptions.length; i++) {
                if (descriptions[i - 1] !== descriptions[i]) {
                  descriptions[j] = descriptions[i];
                  j++;
                }
              }
              descriptions.length = j;
            }
            switch (descriptions.length) {
              case 1:
                return descriptions[0];
              case 2:
                return descriptions[0] + " or " + descriptions[1];
              default:
                return descriptions.slice(0, -1).join(", ") + ", or " + descriptions[descriptions.length - 1];
            }
          }
          function describeFound(found2) {
            return found2 ? '"' + literalEscape(found2) + '"' : "end of input";
          }
          return "Expected " + describeExpected(expected) + " but " + describeFound(found) + " found.";
        }
      };
      function peg$parse(input, options) {
        options = options !== void 0 ? options : {};
        const peg$FAILED = {};
        const peg$source = options.grammarSource;
        const peg$startRuleFunctions = {
          Document: peg$parseDocument
        };
        let peg$startRuleFunction = peg$parseDocument;
        const peg$c0 = "\\begin{";
        const peg$c1 = "verbatim";
        const peg$c2 = "print";
        const peg$c3 = "}";
        const peg$c4 = "\\end{";
        const peg$c5 = "\\";
        const peg$c6 = "begin{";
        const peg$c7 = "end{";
        const peg$c8 = "%";
        const peg$c9 = "\r\n";
        const peg$r0 = /^[a-zA-Z*]/;
        const peg$r1 = /^[a-zA-Z@]/;
        const peg$r2 = /^[([{]/;
        const peg$r3 = /^[)\]}]/;
        const peg$r4 = /^[\n\r]/;
        const peg$r5 = /^[ \t]/;
        const peg$e0 = peg$anyExpectation();
        const peg$e1 = peg$literalExpectation("\\begin{", false);
        const peg$e2 = peg$literalExpectation("verbatim", false);
        const peg$e3 = peg$literalExpectation("print", false);
        const peg$e4 = peg$literalExpectation("}", false);
        const peg$e5 = peg$literalExpectation("\\end{", false);
        const peg$e6 = peg$classExpectation([["a", "z"], ["A", "Z"], "*"], false, false, false);
        const peg$e7 = peg$literalExpectation("\\", false);
        const peg$e8 = peg$literalExpectation("begin{", false);
        const peg$e9 = peg$literalExpectation("end{", false);
        const peg$e10 = peg$classExpectation([["a", "z"], ["A", "Z"], "@"], false, false, false);
        const peg$e11 = peg$literalExpectation("%", false);
        const peg$e12 = peg$classExpectation(["(", "[", "{"], false, false, false);
        const peg$e13 = peg$classExpectation([")", "]", "}"], false, false, false);
        const peg$e14 = peg$literalExpectation("\r\n", false);
        const peg$e15 = peg$classExpectation(["\n", "\r"], false, false, false);
        const peg$e16 = peg$classExpectation([" ", "	"], false, false, false);
        function peg$f0(segs) {
          return segs;
        }
        function peg$f1(e) {
          return { kind: "strayEnd", name: e.name, raw: e.raw, loc: loc() };
        }
        function peg$f2(start, content, end) {
          return {
            kind: "env",
            name: start.name,
            verbatim: true,
            begin: start,
            end: { name: start.name, raw: "\\end{" + end + "}", loc: loc() },
            content: [{
              kind: "verbatim",
              text: content.map((pair) => pair[1]).join("").replace(/\n$/, "")
            }],
            loc: loc()
          };
        }
        function peg$f3(n) {
          return { name: n, raw: "\\begin{" + n + "}", loc: loc() };
        }
        function peg$f4(n) {
          return n;
        }
        function peg$f5(b, content, e) {
          return { kind: "env", name: b.name, verbatim: false, begin: b, end: e || null, content, loc: loc() };
        }
        function peg$f6(name, tail) {
          return { name, raw: "\\begin{" + name + "}" + tail, loc: loc() };
        }
        function peg$f7(name) {
          return { name, raw: "\\end{" + name + "}", loc: loc() };
        }
        function peg$f8(chars) {
          return chars.join("");
        }
        function peg$f9(start, tail) {
          depth = 0;
          return { kind: "command", name: start.name, raw: start.raw + tail, loc: loc() };
        }
        function peg$f10(chars) {
          return { name: chars.join(""), raw: "\\" + chars.join("") };
        }
        function peg$f11(parts) {
          return parts.join("");
        }
        function peg$f12() {
          depth++;
          return text();
        }
        function peg$f13() {
          depth = Math.max(0, depth - 1);
          return text();
        }
        function peg$f14() {
          return depth === 0;
        }
        function peg$f15(c) {
          return c;
        }
        function peg$f16() {
          return depth > 0;
        }
        function peg$f17(c) {
          return c;
        }
        function peg$f18() {
          return "";
        }
        function peg$f19(parts, eol) {
          return { kind: "line", parts, hasEol: !!eol, loc: loc() };
        }
        function peg$f20(eol) {
          return { kind: "line", parts: [], hasEol: true, loc: loc() };
        }
        function peg$f21(c) {
          return { kind: "char", c, loc: loc() };
        }
        let peg$currPos = options.peg$currPos | 0;
        let peg$savedPos = peg$currPos;
        const peg$posDetailsCache = [{ line: 1, column: 1 }];
        let peg$maxFailPos = peg$currPos;
        let peg$maxFailExpected = options.peg$maxFailExpected || [];
        let peg$silentFails = options.peg$silentFails | 0;
        let peg$result;
        if (options.startRule) {
          if (!(options.startRule in peg$startRuleFunctions)) {
            throw new Error(`Can't start parsing from rule "` + options.startRule + '".');
          }
          peg$startRuleFunction = peg$startRuleFunctions[options.startRule];
        }
        function text() {
          return input.substring(peg$savedPos, peg$currPos);
        }
        function offset() {
          return peg$savedPos;
        }
        function range() {
          return {
            source: peg$source,
            start: peg$savedPos,
            end: peg$currPos
          };
        }
        function location2() {
          return peg$computeLocation(peg$savedPos, peg$currPos);
        }
        function expected(description, location3) {
          location3 = location3 !== void 0 ? location3 : peg$computeLocation(peg$savedPos, peg$currPos);
          throw peg$buildStructuredError(
            [peg$otherExpectation(description)],
            input.substring(peg$savedPos, peg$currPos),
            location3
          );
        }
        function error(message, location3) {
          location3 = location3 !== void 0 ? location3 : peg$computeLocation(peg$savedPos, peg$currPos);
          throw peg$buildSimpleError(message, location3);
        }
        function peg$getUnicode(pos = peg$currPos) {
          const cp = input.codePointAt(pos);
          if (cp === void 0) {
            return "";
          }
          return String.fromCodePoint(cp);
        }
        function peg$literalExpectation(text2, ignoreCase) {
          return { type: "literal", text: text2, ignoreCase };
        }
        function peg$classExpectation(parts, inverted, ignoreCase, unicode) {
          return { type: "class", parts, inverted, ignoreCase, unicode };
        }
        function peg$anyExpectation() {
          return { type: "any" };
        }
        function peg$endExpectation() {
          return { type: "end" };
        }
        function peg$otherExpectation(description) {
          return { type: "other", description };
        }
        function peg$computePosDetails(pos) {
          let details = peg$posDetailsCache[pos];
          let p;
          if (details) {
            return details;
          } else {
            if (pos >= peg$posDetailsCache.length) {
              p = peg$posDetailsCache.length - 1;
            } else {
              p = pos;
              while (!peg$posDetailsCache[--p]) {
              }
            }
            details = peg$posDetailsCache[p];
            details = {
              line: details.line,
              column: details.column
            };
            while (p < pos) {
              if (input.charCodeAt(p) === 10) {
                details.line++;
                details.column = 1;
              } else {
                details.column++;
              }
              p++;
            }
            peg$posDetailsCache[pos] = details;
            return details;
          }
        }
        function peg$computeLocation(startPos, endPos, offset2) {
          const startPosDetails = peg$computePosDetails(startPos);
          const endPosDetails = peg$computePosDetails(endPos);
          const res = {
            source: peg$source,
            start: {
              offset: startPos,
              line: startPosDetails.line,
              column: startPosDetails.column
            },
            end: {
              offset: endPos,
              line: endPosDetails.line,
              column: endPosDetails.column
            }
          };
          if (offset2 && peg$source && typeof peg$source.offset === "function") {
            res.start = peg$source.offset(res.start);
            res.end = peg$source.offset(res.end);
          }
          return res;
        }
        function peg$fail(expected2) {
          if (peg$currPos < peg$maxFailPos) {
            return;
          }
          if (peg$currPos > peg$maxFailPos) {
            peg$maxFailPos = peg$currPos;
            peg$maxFailExpected = [];
          }
          peg$maxFailExpected.push(expected2);
        }
        function peg$buildSimpleError(message, location3) {
          return new peg$SyntaxError(message, null, null, location3);
        }
        function peg$buildStructuredError(expected2, found, location3) {
          return new peg$SyntaxError(
            peg$SyntaxError.buildMessage(expected2, found),
            expected2,
            found,
            location3
          );
        }
        function peg$parseDocument() {
          let s0, s1, s2;
          s0 = peg$currPos;
          s1 = [];
          s2 = peg$parseSegment();
          while (s2 !== peg$FAILED) {
            s1.push(s2);
            s2 = peg$parseSegment();
          }
          peg$savedPos = s0;
          s1 = peg$f0(s1);
          s0 = s1;
          return s0;
        }
        function peg$parseSegment() {
          let s0;
          s0 = peg$parseEnv();
          if (s0 === peg$FAILED) {
            s0 = peg$parseStrayEnd();
            if (s0 === peg$FAILED) {
              s0 = peg$parseLine();
            }
          }
          return s0;
        }
        function peg$parseStrayEnd() {
          let s0, s1;
          s0 = peg$currPos;
          s1 = peg$parseEndTag();
          if (s1 !== peg$FAILED) {
            peg$savedPos = s0;
            s1 = peg$f1(s1);
          }
          s0 = s1;
          return s0;
        }
        function peg$parseEnv() {
          let s0;
          s0 = peg$parseVerbatimEnv();
          if (s0 === peg$FAILED) {
            s0 = peg$parseRegularEnv();
          }
          return s0;
        }
        function peg$parseVerbatimEnv() {
          let s0, s1, s2, s3, s4, s5;
          s0 = peg$currPos;
          s1 = peg$parseBeginVerb();
          if (s1 !== peg$FAILED) {
            s2 = [];
            s3 = peg$currPos;
            s4 = peg$currPos;
            peg$silentFails++;
            s5 = peg$parseEndVerb();
            peg$silentFails--;
            if (s5 === peg$FAILED) {
              s4 = void 0;
            } else {
              peg$currPos = s4;
              s4 = peg$FAILED;
            }
            if (s4 !== peg$FAILED) {
              if (input.length > peg$currPos) {
                s5 = input.charAt(peg$currPos);
                peg$currPos++;
              } else {
                s5 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e0);
                }
              }
              if (s5 !== peg$FAILED) {
                s4 = [s4, s5];
                s3 = s4;
              } else {
                peg$currPos = s3;
                s3 = peg$FAILED;
              }
            } else {
              peg$currPos = s3;
              s3 = peg$FAILED;
            }
            while (s3 !== peg$FAILED) {
              s2.push(s3);
              s3 = peg$currPos;
              s4 = peg$currPos;
              peg$silentFails++;
              s5 = peg$parseEndVerb();
              peg$silentFails--;
              if (s5 === peg$FAILED) {
                s4 = void 0;
              } else {
                peg$currPos = s4;
                s4 = peg$FAILED;
              }
              if (s4 !== peg$FAILED) {
                if (input.length > peg$currPos) {
                  s5 = input.charAt(peg$currPos);
                  peg$currPos++;
                } else {
                  s5 = peg$FAILED;
                  if (peg$silentFails === 0) {
                    peg$fail(peg$e0);
                  }
                }
                if (s5 !== peg$FAILED) {
                  s4 = [s4, s5];
                  s3 = s4;
                } else {
                  peg$currPos = s3;
                  s3 = peg$FAILED;
                }
              } else {
                peg$currPos = s3;
                s3 = peg$FAILED;
              }
            }
            s3 = peg$parseEndVerb();
            if (s3 !== peg$FAILED) {
              peg$savedPos = s0;
              s0 = peg$f2(s1, s2, s3);
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
          return s0;
        }
        function peg$parseBeginVerb() {
          let s0, s1, s2, s3;
          s0 = peg$currPos;
          if (input.substr(peg$currPos, 7) === peg$c0) {
            s1 = peg$c0;
            peg$currPos += 7;
          } else {
            s1 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e1);
            }
          }
          if (s1 !== peg$FAILED) {
            if (input.substr(peg$currPos, 8) === peg$c1) {
              s2 = peg$c1;
              peg$currPos += 8;
            } else {
              s2 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e2);
              }
            }
            if (s2 === peg$FAILED) {
              if (input.substr(peg$currPos, 5) === peg$c2) {
                s2 = peg$c2;
                peg$currPos += 5;
              } else {
                s2 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e3);
                }
              }
            }
            if (s2 !== peg$FAILED) {
              if (input.charCodeAt(peg$currPos) === 125) {
                s3 = peg$c3;
                peg$currPos++;
              } else {
                s3 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e4);
                }
              }
              if (s3 !== peg$FAILED) {
                peg$savedPos = s0;
                s0 = peg$f3(s2);
              } else {
                peg$currPos = s0;
                s0 = peg$FAILED;
              }
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
          return s0;
        }
        function peg$parseEndVerb() {
          let s0, s1, s2, s3;
          s0 = peg$currPos;
          if (input.substr(peg$currPos, 5) === peg$c4) {
            s1 = peg$c4;
            peg$currPos += 5;
          } else {
            s1 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e5);
            }
          }
          if (s1 !== peg$FAILED) {
            if (input.substr(peg$currPos, 8) === peg$c1) {
              s2 = peg$c1;
              peg$currPos += 8;
            } else {
              s2 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e2);
              }
            }
            if (s2 === peg$FAILED) {
              if (input.substr(peg$currPos, 5) === peg$c2) {
                s2 = peg$c2;
                peg$currPos += 5;
              } else {
                s2 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e3);
                }
              }
            }
            if (s2 !== peg$FAILED) {
              if (input.charCodeAt(peg$currPos) === 125) {
                s3 = peg$c3;
                peg$currPos++;
              } else {
                s3 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e4);
                }
              }
              if (s3 !== peg$FAILED) {
                peg$savedPos = s0;
                s0 = peg$f4(s2);
              } else {
                peg$currPos = s0;
                s0 = peg$FAILED;
              }
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
          return s0;
        }
        function peg$parseRegularEnv() {
          let s0, s1, s2, s3, s4, s5;
          s0 = peg$currPos;
          s1 = peg$parseBeginTag();
          if (s1 !== peg$FAILED) {
            s2 = peg$parse_();
            s3 = [];
            s4 = peg$parseEnvContent();
            while (s4 !== peg$FAILED) {
              s3.push(s4);
              s4 = peg$parseEnvContent();
            }
            s4 = peg$parse_();
            s5 = peg$parseEndTag();
            if (s5 === peg$FAILED) {
              s5 = null;
            }
            peg$savedPos = s0;
            s0 = peg$f5(s1, s3, s5);
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
          return s0;
        }
        function peg$parseBeginTag() {
          let s0, s1, s2, s3, s4;
          s0 = peg$currPos;
          if (input.substr(peg$currPos, 7) === peg$c0) {
            s1 = peg$c0;
            peg$currPos += 7;
          } else {
            s1 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e1);
            }
          }
          if (s1 !== peg$FAILED) {
            s2 = peg$parseEnvName();
            if (s2 !== peg$FAILED) {
              if (input.charCodeAt(peg$currPos) === 125) {
                s3 = peg$c3;
                peg$currPos++;
              } else {
                s3 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e4);
                }
              }
              if (s3 !== peg$FAILED) {
                s4 = peg$parseTail();
                peg$savedPos = s0;
                s0 = peg$f6(s2, s4);
              } else {
                peg$currPos = s0;
                s0 = peg$FAILED;
              }
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
          return s0;
        }
        function peg$parseEndTag() {
          let s0, s1, s2, s3;
          s0 = peg$currPos;
          if (input.substr(peg$currPos, 5) === peg$c4) {
            s1 = peg$c4;
            peg$currPos += 5;
          } else {
            s1 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e5);
            }
          }
          if (s1 !== peg$FAILED) {
            s2 = peg$parseEnvName();
            if (s2 !== peg$FAILED) {
              if (input.charCodeAt(peg$currPos) === 125) {
                s3 = peg$c3;
                peg$currPos++;
              } else {
                s3 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e4);
                }
              }
              if (s3 !== peg$FAILED) {
                peg$savedPos = s0;
                s0 = peg$f7(s2);
              } else {
                peg$currPos = s0;
                s0 = peg$FAILED;
              }
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
          return s0;
        }
        function peg$parseEnvName() {
          let s0, s1, s2;
          s0 = peg$currPos;
          s1 = [];
          s2 = input.charAt(peg$currPos);
          if (peg$r0.test(s2)) {
            peg$currPos++;
          } else {
            s2 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e6);
            }
          }
          if (s2 !== peg$FAILED) {
            while (s2 !== peg$FAILED) {
              s1.push(s2);
              s2 = input.charAt(peg$currPos);
              if (peg$r0.test(s2)) {
                peg$currPos++;
              } else {
                s2 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e6);
                }
              }
            }
          } else {
            s1 = peg$FAILED;
          }
          if (s1 !== peg$FAILED) {
            peg$savedPos = s0;
            s1 = peg$f8(s1);
          }
          s0 = s1;
          return s0;
        }
        function peg$parseEnvContent() {
          let s0;
          s0 = peg$parseEnv();
          if (s0 === peg$FAILED) {
            s0 = peg$parseCommand();
            if (s0 === peg$FAILED) {
              s0 = peg$parseLine();
            }
          }
          return s0;
        }
        function peg$parseCommand() {
          let s0, s1, s2;
          s0 = peg$currPos;
          s1 = peg$parseCommandStart();
          if (s1 !== peg$FAILED) {
            s2 = peg$parseTail();
            peg$savedPos = s0;
            s0 = peg$f9(s1, s2);
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
          return s0;
        }
        function peg$parseCommandStart() {
          let s0, s1, s2, s3, s4, s5;
          s0 = peg$currPos;
          if (input.charCodeAt(peg$currPos) === 92) {
            s1 = peg$c5;
            peg$currPos++;
          } else {
            s1 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e7);
            }
          }
          if (s1 !== peg$FAILED) {
            s2 = peg$currPos;
            peg$silentFails++;
            if (input.substr(peg$currPos, 6) === peg$c6) {
              s3 = peg$c6;
              peg$currPos += 6;
            } else {
              s3 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e8);
              }
            }
            peg$silentFails--;
            if (s3 === peg$FAILED) {
              s2 = void 0;
            } else {
              peg$currPos = s2;
              s2 = peg$FAILED;
            }
            if (s2 !== peg$FAILED) {
              s3 = peg$currPos;
              peg$silentFails++;
              if (input.substr(peg$currPos, 4) === peg$c7) {
                s4 = peg$c7;
                peg$currPos += 4;
              } else {
                s4 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e9);
                }
              }
              peg$silentFails--;
              if (s4 === peg$FAILED) {
                s3 = void 0;
              } else {
                peg$currPos = s3;
                s3 = peg$FAILED;
              }
              if (s3 !== peg$FAILED) {
                s4 = [];
                s5 = input.charAt(peg$currPos);
                if (peg$r1.test(s5)) {
                  peg$currPos++;
                } else {
                  s5 = peg$FAILED;
                  if (peg$silentFails === 0) {
                    peg$fail(peg$e10);
                  }
                }
                if (s5 !== peg$FAILED) {
                  while (s5 !== peg$FAILED) {
                    s4.push(s5);
                    s5 = input.charAt(peg$currPos);
                    if (peg$r1.test(s5)) {
                      peg$currPos++;
                    } else {
                      s5 = peg$FAILED;
                      if (peg$silentFails === 0) {
                        peg$fail(peg$e10);
                      }
                    }
                  }
                } else {
                  s4 = peg$FAILED;
                }
                if (s4 !== peg$FAILED) {
                  peg$savedPos = s0;
                  s0 = peg$f10(s4);
                } else {
                  peg$currPos = s0;
                  s0 = peg$FAILED;
                }
              } else {
                peg$currPos = s0;
                s0 = peg$FAILED;
              }
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
          return s0;
        }
        function peg$parseTail() {
          let s0, s1, s2;
          s0 = peg$currPos;
          s1 = [];
          s2 = peg$parseTailPart();
          while (s2 !== peg$FAILED) {
            s1.push(s2);
            s2 = peg$parseTailPart();
          }
          peg$savedPos = s0;
          s1 = peg$f11(s1);
          s0 = s1;
          return s0;
        }
        function peg$parseTailPart() {
          let s0, s1, s2, s3, s4, s5, s6;
          s0 = peg$parseComment();
          if (s0 === peg$FAILED) {
            s0 = peg$currPos;
            s1 = peg$parseOpen();
            if (s1 !== peg$FAILED) {
              peg$savedPos = s0;
              s1 = peg$f12();
            }
            s0 = s1;
            if (s0 === peg$FAILED) {
              s0 = peg$currPos;
              s1 = peg$parseClose();
              if (s1 !== peg$FAILED) {
                peg$savedPos = s0;
                s1 = peg$f13();
              }
              s0 = s1;
              if (s0 === peg$FAILED) {
                s0 = peg$currPos;
                peg$savedPos = peg$currPos;
                s1 = peg$f14();
                if (s1) {
                  s1 = void 0;
                } else {
                  s1 = peg$FAILED;
                }
                if (s1 !== peg$FAILED) {
                  s2 = peg$currPos;
                  peg$silentFails++;
                  s3 = peg$parseEOL();
                  peg$silentFails--;
                  if (s3 === peg$FAILED) {
                    s2 = void 0;
                  } else {
                    peg$currPos = s2;
                    s2 = peg$FAILED;
                  }
                  if (s2 !== peg$FAILED) {
                    s3 = peg$currPos;
                    peg$silentFails++;
                    s4 = peg$parseCommandStart();
                    peg$silentFails--;
                    if (s4 === peg$FAILED) {
                      s3 = void 0;
                    } else {
                      peg$currPos = s3;
                      s3 = peg$FAILED;
                    }
                    if (s3 !== peg$FAILED) {
                      s4 = peg$currPos;
                      peg$silentFails++;
                      s5 = peg$parseBeginStart();
                      peg$silentFails--;
                      if (s5 === peg$FAILED) {
                        s4 = void 0;
                      } else {
                        peg$currPos = s4;
                        s4 = peg$FAILED;
                      }
                      if (s4 !== peg$FAILED) {
                        s5 = peg$currPos;
                        peg$silentFails++;
                        s6 = peg$parseEndStart();
                        peg$silentFails--;
                        if (s6 === peg$FAILED) {
                          s5 = void 0;
                        } else {
                          peg$currPos = s5;
                          s5 = peg$FAILED;
                        }
                        if (s5 !== peg$FAILED) {
                          if (input.length > peg$currPos) {
                            s6 = input.charAt(peg$currPos);
                            peg$currPos++;
                          } else {
                            s6 = peg$FAILED;
                            if (peg$silentFails === 0) {
                              peg$fail(peg$e0);
                            }
                          }
                          if (s6 !== peg$FAILED) {
                            peg$savedPos = s0;
                            s0 = peg$f15(s6);
                          } else {
                            peg$currPos = s0;
                            s0 = peg$FAILED;
                          }
                        } else {
                          peg$currPos = s0;
                          s0 = peg$FAILED;
                        }
                      } else {
                        peg$currPos = s0;
                        s0 = peg$FAILED;
                      }
                    } else {
                      peg$currPos = s0;
                      s0 = peg$FAILED;
                    }
                  } else {
                    peg$currPos = s0;
                    s0 = peg$FAILED;
                  }
                } else {
                  peg$currPos = s0;
                  s0 = peg$FAILED;
                }
                if (s0 === peg$FAILED) {
                  s0 = peg$currPos;
                  peg$savedPos = peg$currPos;
                  s1 = peg$f16();
                  if (s1) {
                    s1 = void 0;
                  } else {
                    s1 = peg$FAILED;
                  }
                  if (s1 !== peg$FAILED) {
                    if (input.length > peg$currPos) {
                      s2 = input.charAt(peg$currPos);
                      peg$currPos++;
                    } else {
                      s2 = peg$FAILED;
                      if (peg$silentFails === 0) {
                        peg$fail(peg$e0);
                      }
                    }
                    if (s2 !== peg$FAILED) {
                      peg$savedPos = s0;
                      s0 = peg$f17(s2);
                    } else {
                      peg$currPos = s0;
                      s0 = peg$FAILED;
                    }
                  } else {
                    peg$currPos = s0;
                    s0 = peg$FAILED;
                  }
                }
              }
            }
          }
          return s0;
        }
        function peg$parseComment() {
          let s0, s1, s2, s3, s4, s5;
          s0 = peg$currPos;
          if (input.charCodeAt(peg$currPos) === 37) {
            s1 = peg$c8;
            peg$currPos++;
          } else {
            s1 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e11);
            }
          }
          if (s1 !== peg$FAILED) {
            s2 = [];
            s3 = peg$currPos;
            s4 = peg$currPos;
            peg$silentFails++;
            s5 = peg$parseEOL();
            peg$silentFails--;
            if (s5 === peg$FAILED) {
              s4 = void 0;
            } else {
              peg$currPos = s4;
              s4 = peg$FAILED;
            }
            if (s4 !== peg$FAILED) {
              if (input.length > peg$currPos) {
                s5 = input.charAt(peg$currPos);
                peg$currPos++;
              } else {
                s5 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e0);
                }
              }
              if (s5 !== peg$FAILED) {
                s4 = [s4, s5];
                s3 = s4;
              } else {
                peg$currPos = s3;
                s3 = peg$FAILED;
              }
            } else {
              peg$currPos = s3;
              s3 = peg$FAILED;
            }
            while (s3 !== peg$FAILED) {
              s2.push(s3);
              s3 = peg$currPos;
              s4 = peg$currPos;
              peg$silentFails++;
              s5 = peg$parseEOL();
              peg$silentFails--;
              if (s5 === peg$FAILED) {
                s4 = void 0;
              } else {
                peg$currPos = s4;
                s4 = peg$FAILED;
              }
              if (s4 !== peg$FAILED) {
                if (input.length > peg$currPos) {
                  s5 = input.charAt(peg$currPos);
                  peg$currPos++;
                } else {
                  s5 = peg$FAILED;
                  if (peg$silentFails === 0) {
                    peg$fail(peg$e0);
                  }
                }
                if (s5 !== peg$FAILED) {
                  s4 = [s4, s5];
                  s3 = s4;
                } else {
                  peg$currPos = s3;
                  s3 = peg$FAILED;
                }
              } else {
                peg$currPos = s3;
                s3 = peg$FAILED;
              }
            }
            peg$savedPos = s0;
            s0 = peg$f18();
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
          return s0;
        }
        function peg$parseOpen() {
          let s0;
          s0 = input.charAt(peg$currPos);
          if (peg$r2.test(s0)) {
            peg$currPos++;
          } else {
            s0 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e12);
            }
          }
          return s0;
        }
        function peg$parseClose() {
          let s0;
          s0 = input.charAt(peg$currPos);
          if (peg$r3.test(s0)) {
            peg$currPos++;
          } else {
            s0 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e13);
            }
          }
          return s0;
        }
        function peg$parseBeginStart() {
          let s0;
          if (input.substr(peg$currPos, 7) === peg$c0) {
            s0 = peg$c0;
            peg$currPos += 7;
          } else {
            s0 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e1);
            }
          }
          return s0;
        }
        function peg$parseEndStart() {
          let s0;
          if (input.substr(peg$currPos, 5) === peg$c4) {
            s0 = peg$c4;
            peg$currPos += 5;
          } else {
            s0 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e5);
            }
          }
          return s0;
        }
        function peg$parseLine() {
          let s0, s1, s2;
          s0 = peg$currPos;
          s1 = [];
          s2 = peg$parseLinePart();
          if (s2 !== peg$FAILED) {
            while (s2 !== peg$FAILED) {
              s1.push(s2);
              s2 = peg$parseLinePart();
            }
          } else {
            s1 = peg$FAILED;
          }
          if (s1 !== peg$FAILED) {
            s2 = peg$parseEOL();
            if (s2 === peg$FAILED) {
              s2 = null;
            }
            peg$savedPos = s0;
            s0 = peg$f19(s1, s2);
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
          if (s0 === peg$FAILED) {
            s0 = peg$currPos;
            s1 = peg$parseEOL();
            if (s1 !== peg$FAILED) {
              peg$savedPos = s0;
              s1 = peg$f20(s1);
            }
            s0 = s1;
          }
          return s0;
        }
        function peg$parseLinePart() {
          let s0, s1, s2, s3, s4;
          s0 = peg$parseComment();
          if (s0 === peg$FAILED) {
            s0 = peg$parseCommand();
            if (s0 === peg$FAILED) {
              s0 = peg$currPos;
              s1 = peg$currPos;
              peg$silentFails++;
              s2 = peg$parseBeginStart();
              peg$silentFails--;
              if (s2 === peg$FAILED) {
                s1 = void 0;
              } else {
                peg$currPos = s1;
                s1 = peg$FAILED;
              }
              if (s1 !== peg$FAILED) {
                s2 = peg$currPos;
                peg$silentFails++;
                s3 = peg$parseEndStart();
                peg$silentFails--;
                if (s3 === peg$FAILED) {
                  s2 = void 0;
                } else {
                  peg$currPos = s2;
                  s2 = peg$FAILED;
                }
                if (s2 !== peg$FAILED) {
                  s3 = peg$currPos;
                  peg$silentFails++;
                  s4 = peg$parseEOL();
                  peg$silentFails--;
                  if (s4 === peg$FAILED) {
                    s3 = void 0;
                  } else {
                    peg$currPos = s3;
                    s3 = peg$FAILED;
                  }
                  if (s3 !== peg$FAILED) {
                    if (input.length > peg$currPos) {
                      s4 = input.charAt(peg$currPos);
                      peg$currPos++;
                    } else {
                      s4 = peg$FAILED;
                      if (peg$silentFails === 0) {
                        peg$fail(peg$e0);
                      }
                    }
                    if (s4 !== peg$FAILED) {
                      peg$savedPos = s0;
                      s0 = peg$f21(s4);
                    } else {
                      peg$currPos = s0;
                      s0 = peg$FAILED;
                    }
                  } else {
                    peg$currPos = s0;
                    s0 = peg$FAILED;
                  }
                } else {
                  peg$currPos = s0;
                  s0 = peg$FAILED;
                }
              } else {
                peg$currPos = s0;
                s0 = peg$FAILED;
              }
            }
          }
          return s0;
        }
        function peg$parseEOL() {
          let s0;
          if (input.substr(peg$currPos, 2) === peg$c9) {
            s0 = peg$c9;
            peg$currPos += 2;
          } else {
            s0 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e14);
            }
          }
          if (s0 === peg$FAILED) {
            s0 = input.charAt(peg$currPos);
            if (peg$r4.test(s0)) {
              peg$currPos++;
            } else {
              s0 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e15);
              }
            }
          }
          return s0;
        }
        function peg$parse_() {
          let s0, s1;
          s0 = [];
          s1 = input.charAt(peg$currPos);
          if (peg$r5.test(s1)) {
            peg$currPos++;
          } else {
            s1 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e16);
            }
          }
          while (s1 !== peg$FAILED) {
            s0.push(s1);
            s1 = input.charAt(peg$currPos);
            if (peg$r5.test(s1)) {
              peg$currPos++;
            } else {
              s1 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e16);
              }
            }
          }
          return s0;
        }
        let depth = 0;
        function loc() {
          const l = location2();
          return { line: l.start.line, column: l.start.column };
        }
        peg$result = peg$startRuleFunction();
        const peg$success = peg$result !== peg$FAILED && peg$currPos === input.length;
        function peg$throw() {
          if (peg$result !== peg$FAILED && peg$currPos < input.length) {
            peg$fail(peg$endExpectation());
          }
          throw peg$buildStructuredError(
            peg$maxFailExpected,
            peg$maxFailPos < input.length ? peg$getUnicode(peg$maxFailPos) : null,
            peg$maxFailPos < input.length ? peg$computeLocation(peg$maxFailPos, peg$maxFailPos + 1) : peg$computeLocation(peg$maxFailPos, peg$maxFailPos)
          );
        }
        if (options.peg$library) {
          return (
            /** @type {any} */
            {
              peg$result,
              peg$currPos,
              peg$FAILED,
              peg$maxFailExpected,
              peg$maxFailPos,
              peg$success,
              peg$throw: peg$success ? void 0 : peg$throw
            }
          );
        }
        if (peg$success) {
          return peg$result;
        } else {
          peg$throw();
        }
      }
      module.exports = {
        StartRules: ["Document"],
        SyntaxError: peg$SyntaxError,
        parse: peg$parse
      };
    }
  });

  // src/index.ts
  var index_exports = {};
  __export(index_exports, {
    DEFAULT_CONFIG: () => DEFAULT_CONFIG,
    default: () => render8,
    enumerate: () => render3,
    init: () => init,
    list: () => render4,
    macros: () => render7,
    math: () => render6,
    nicebox: () => render2,
    pspicture: () => render,
    verbatim: () => render5
  });

  // ../utils/src/expression.ts
  var ExpressionError = class extends Error {
    constructor(message, position) {
      super(message);
      this.name = "ExpressionError";
      this.position = position;
      this.line = 0;
      this.column = 0;
    }
  };
  var OPS = ["<=", ">=", "==", "!=", "<", ">", "?", ":", "+", "-", "*", "/", "^", ","];
  function tokenize(source) {
    const tokens = [];
    let i = 0;
    const n = source.length;
    const numberRe = /^\d*\.?\d+(?:[eE][+-]?\d+)?/;
    const identRe = /^[a-zA-Z_][a-zA-Z0-9_]*/;
    while (i < n) {
      const ch = source[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      if (ch === "\u03C0") {
        tokens.push({ type: "ident", value: "\u03C0", pos: i });
        i++;
        continue;
      }
      if (ch === "(" || ch === ")") {
        tokens.push({ type: "paren", value: ch, pos: i });
        i++;
        continue;
      }
      const num = source.slice(i).match(numberRe);
      if (num) {
        tokens.push({ type: "number", value: num[0], pos: i });
        i += num[0].length;
        continue;
      }
      const ident = source.slice(i).match(identRe);
      if (ident) {
        tokens.push({ type: "ident", value: ident[0], pos: i });
        i += ident[0].length;
        continue;
      }
      const op = OPS.find((o) => source.startsWith(o, i));
      if (op) {
        tokens.push({ type: op === "(" || op === ")" ? "paren" : "op", value: op, pos: i });
        i += op.length;
        continue;
      }
      throw new ExpressionError(`unexpected character '${ch}'`, i);
    }
    tokens.push({ type: "eof", value: "", pos: n });
    return tokens;
  }
  var Parser = class {
    constructor(source) {
      this.source = source;
      this.index = 0;
      this.tokens = tokenize(source);
      if (this.tokens.length <= 1) {
        throw new ExpressionError("empty expression", 0);
      }
    }
    peek() {
      return this.tokens[this.index];
    }
    next() {
      return this.tokens[this.index++];
    }
    expect(value) {
      const t = this.peek();
      if (t.value !== value) {
        throw new ExpressionError(`expected '${value}' but found '${t.value || "end of input"}'`, t.pos);
      }
      return this.next();
    }
    parse() {
      const node = this.parseTernary();
      const t = this.peek();
      if (t.type !== "eof") {
        throw new ExpressionError(`unexpected '${t.value}'`, t.pos);
      }
      return node;
    }
    parseTernary() {
      const cond = this.parseComparison();
      if (this.peek().value === "?") {
        this.next();
        const then = this.parseTernary();
        this.expect(":");
        const els = this.parseTernary();
        return { type: "ternary", cond, then, els };
      }
      return cond;
    }
    parseComparison() {
      let left = this.parseAdditive();
      for (; ; ) {
        const op = this.peek().value;
        if (op === "<" || op === ">" || op === "<=" || op === ">=" || op === "==" || op === "!=") {
          this.next();
          const right = this.parseAdditive();
          left = { type: "binary", op, left, right };
        } else {
          return left;
        }
      }
    }
    parseAdditive() {
      let left = this.parseMultiplicative();
      for (; ; ) {
        const op = this.peek().value;
        if (op === "+" || op === "-") {
          this.next();
          const right = this.parseMultiplicative();
          left = { type: "binary", op, left, right };
        } else {
          return left;
        }
      }
    }
    parseMultiplicative() {
      let left = this.parseUnary();
      for (; ; ) {
        const op = this.peek().value;
        if (op === "*" || op === "/") {
          this.next();
          const right = this.parseUnary();
          left = { type: "binary", op, left, right };
        } else if (this.isImplicitStart(this.peek())) {
          const right = this.parseUnary();
          left = { type: "binary", op: "*", left, right };
        } else {
          return left;
        }
      }
    }
    parseUnary() {
      const op = this.peek().value;
      if (op === "-" || op === "+") {
        this.next();
        return { type: "unary", op, operand: this.parseUnary() };
      }
      return this.parsePower();
    }
    parsePower() {
      const left = this.parsePrimary();
      if (this.peek().value === "^") {
        this.next();
        const right = this.parseUnary();
        return { type: "binary", op: "^", left, right };
      }
      return left;
    }
    parsePrimary() {
      const t = this.peek();
      if (t.type === "number") {
        this.next();
        return { type: "number", value: t.value };
      }
      if (t.type === "ident") {
        this.next();
        if (this.peek().value === "(" && MATH_FUNCTIONS.hasOwnProperty(t.value)) {
          this.next();
          const args = [];
          if (this.peek().value !== ")") {
            args.push(this.parseTernary());
            while (this.peek().value === ",") {
              this.next();
              args.push(this.parseTernary());
            }
          }
          this.expect(")");
          return { type: "call", name: t.value, args };
        }
        return { type: "var", name: t.value };
      }
      if (t.value === "(") {
        this.next();
        const node = this.parseTernary();
        this.expect(")");
        return node;
      }
      throw new ExpressionError(
        `unexpected '${t.value || "end of input"}' in expression`,
        t.pos
      );
    }
    /** A token that can start an implicit multiplication operand. */
    isImplicitStart(t) {
      return t.type === "number" || t.type === "ident" || t.value === "(";
    }
  };
  var MATH_FUNCTIONS = {
    cos: "Math.cos",
    sin: "Math.sin",
    tan: "Math.tan",
    atan: "Math.atan",
    atan2: "Math.atan2",
    asin: "Math.asin",
    acos: "Math.acos",
    exp: "Math.exp",
    ln: "Math.log",
    log: "Math.log",
    log10: "Math.log10",
    sqrt: "Math.sqrt",
    cbrt: "Math.cbrt",
    abs: "Math.abs",
    sign: "Math.sign",
    floor: "Math.floor",
    ceil: "Math.ceil",
    round: "Math.round",
    pow: "Math.pow",
    min: "Math.min",
    max: "Math.max",
    sinh: "Math.sinh",
    cosh: "Math.cosh",
    tanh: "Math.tanh"
  };
  var MATH_CONSTANTS = {
    pi: "Math.PI",
    \u03C0: "Math.PI",
    PI: "Math.PI",
    // pst-plot's own spelling, used by \psplot expressions.
    Pi: "Math.PI",
    E: "Math.E"
  };
  function compileNode(node, variableNames) {
    switch (node.type) {
      case "number":
        return node.value;
      case "var": {
        if (MATH_CONSTANTS.hasOwnProperty(node.name)) {
          return MATH_CONSTANTS[node.name];
        }
        variableNames.add(node.name);
        return "v." + node.name;
      }
      case "call": {
        const target = MATH_FUNCTIONS.hasOwnProperty(node.name) ? MATH_FUNCTIONS[node.name] : "(v." + node.name + ")";
        return target + "(" + node.args.map((a) => compileNode(a, variableNames)).join(",") + ")";
      }
      case "unary":
        return "(" + node.op + compileNode(node.operand, variableNames) + ")";
      case "binary": {
        const op = node.op === "^" ? "**" : node.op;
        return "(" + compileNode(node.left, variableNames) + op + compileNode(node.right, variableNames) + ")";
      }
      case "ternary":
        return "(" + compileNode(node.cond, variableNames) + "?" + compileNode(node.then, variableNames) + ":" + compileNode(node.els, variableNames) + ")";
      default:
        throw new Error("unknown node type " + node.type);
    }
  }
  function parseExpression(source) {
    const trimmed = source.trim();
    if (!trimmed) {
      throw new ExpressionError("empty expression", 0);
    }
    const parser = new Parser(trimmed);
    const ast = parser.parse();
    const variableNames = /* @__PURE__ */ new Set();
    const js = compileNode(ast, variableNames);
    let fn;
    try {
      fn = new Function("v", "return (" + js + ");");
    } catch (err) {
      throw new ExpressionError("could not compile expression: " + err.message, 0);
    }
    return {
      source: trimmed,
      toJS: () => js,
      variables: () => Array.from(variableNames),
      evaluate: (scope) => fn(scope || {})
    };
  }

  // ../utils/src/svg-utils.ts
  var SVGSelection = class _SVGSelection {
    constructor(elements) {
      if (elements instanceof Element) {
        this.elements = [elements];
      } else if (elements instanceof NodeList) {
        this.elements = Array.from(elements).filter((node) => node.nodeType === Node.ELEMENT_NODE);
      } else {
        this.elements = Array.isArray(elements) ? elements : [];
      }
    }
    append(tagName) {
      const newElements = [];
      this.elements.forEach((parent) => {
        const elementName = tagName.startsWith("svg:") ? tagName.substring(4) : tagName;
        const element = document.createElementNS("http://www.w3.org/2000/svg", elementName);
        parent.appendChild(element);
        newElements.push(element);
      });
      return new _SVGSelection(newElements);
    }
    attr(name, value) {
      this.elements.forEach((el) => {
        el.setAttribute(name, String(value));
      });
      return this;
    }
    style(name, value) {
      this.elements.forEach((el) => {
        if (el instanceof SVGElement || el instanceof HTMLElement) {
          el.style[name] = String(value);
        }
      });
      return this;
    }
    selectAll(selector) {
      const selected = [];
      this.elements.forEach((parent) => {
        const found = parent.querySelectorAll(selector);
        selected.push(...Array.from(found));
      });
      return new _SVGSelection(selected);
    }
    remove() {
      this.elements.forEach((el) => {
        if (el.parentNode) {
          el.parentNode.removeChild(el);
        }
      });
      return this;
    }
    on(event, handler) {
      this.elements.forEach((el) => {
        el.addEventListener(event, handler);
      });
      return this;
    }
    node() {
      return this.elements[0] || null;
    }
    /**
     * Sets an element's text content.
     *
     * `textContent` is defined on every Element, so no narrowing is needed — and
     * testing `instanceof SVGTextElement` threw a ReferenceError outright in any
     * DOM that does not expose that constructor as a global, jsdom included.
     */
    text(content) {
      this.elements.forEach((el) => {
        el.textContent = content;
      });
      return this;
    }
  };
  function select(selector) {
    if (typeof selector === "string") {
      const element = document.querySelector(selector);
      return new SVGSelection(element ? [element] : []);
    }
    return new SVGSelection(selector);
  }

  // ../utils/src/index.ts
  var simplerepl = function(regex, replace) {
    return function(_m, contents) {
      return contents.replace(regex, replace);
    };
  };
  var matchrepl = function(regex, callback) {
    return function(m, contents) {
      if (Array.isArray(m)) {
        m.forEach((match) => {
          var m2 = match.match(regex);
          contents = contents.replace(m2.input, () => callback.call(this, m2));
        });
      }
      return contents;
    };
  };
  var convertUnits = function(value) {
    var m = null;
    if (m = value.match(/([^c]+)\s*cm/)) {
      var num1 = Number(m[1]);
      return num1 * 50;
    } else if (m = value.match(/([^i]+)\s*in/)) {
      var num2 = Number(m[1]);
      return num2 * 20;
    } else if (m = value.match(/(.*)/)) {
      var num3 = Number(m[1]);
      return num3 * 50;
    } else {
      var num4 = Number(value);
      return num4;
    }
  };
  var RE = {
    options: "(\\[[^\\]]*\\])?",
    type: "(\\{[^\\}]*\\})?",
    squiggle: "\\{([^\\}]*)\\}",
    squiggleOpt: "(\\{[^\\}]*\\})?",
    coordsOpt: "(\\(\\s*([^\\)]*),([^\\)]*)\\s*\\))?",
    coords: "\\(\\s*([^\\)]*),([^\\)]*)\\s*\\)"
  };
  var COLOR_KEYS = ["linecolor", "fillcolor", "hatchcolor", "gridcolor", "bordercolor", "shadowcolor", "labelcolor"];
  var BASE_COLORS = {
    red: [255, 0, 0],
    green: [0, 255, 0],
    blue: [0, 0, 255],
    cyan: [0, 255, 255],
    magenta: [255, 0, 255],
    yellow: [255, 255, 0],
    black: [0, 0, 0],
    white: [255, 255, 255],
    gray: [128, 128, 128],
    grey: [128, 128, 128],
    darkgray: [64, 64, 64],
    lightgray: [191, 191, 191],
    brown: [191, 128, 64],
    lime: [191, 255, 0],
    orange: [255, 128, 0],
    pink: [255, 191, 191],
    purple: [191, 0, 64],
    teal: [0, 128, 128],
    violet: [128, 0, 128],
    olive: [128, 128, 0]
  };
  var DEFINED_COLORS = {};
  var resetDefinedColors = function() {
    for (const name of Object.keys(DEFINED_COLORS)) delete DEFINED_COLORS[name];
  };
  var clamp255 = (n) => Math.max(0, Math.min(255, Math.round(n)));
  var defineColor = function(name, model, spec) {
    const key = String(name ?? "").trim().toLowerCase();
    if (!key) return false;
    const parts = String(spec ?? "").split(",").map((p) => Number(p.trim()));
    const m = String(model ?? "").trim();
    if (m === "rgb" && parts.length >= 3 && parts.every(isFinite)) {
      DEFINED_COLORS[key] = [clamp255(parts[0] * 255), clamp255(parts[1] * 255), clamp255(parts[2] * 255)];
      return true;
    }
    if (m === "RGB" && parts.length >= 3 && parts.every(isFinite)) {
      DEFINED_COLORS[key] = [clamp255(parts[0]), clamp255(parts[1]), clamp255(parts[2])];
      return true;
    }
    if (m === "gray" && parts.length >= 1 && isFinite(parts[0])) {
      const g = clamp255(parts[0] * 255);
      DEFINED_COLORS[key] = [g, g, g];
      return true;
    }
    if (m === "cmyk" && parts.length >= 4 && parts.every(isFinite)) {
      const [c, y2, y3, k] = parts;
      DEFINED_COLORS[key] = [
        clamp255(255 * (1 - Math.min(1, c + k))),
        clamp255(255 * (1 - Math.min(1, y2 + k))),
        clamp255(255 * (1 - Math.min(1, y3 + k)))
      ];
      return true;
    }
    if (m === "HTML") {
      const hex = String(spec ?? "").trim().replace(/^#/, "");
      if (/^[0-9a-fA-F]{6}$/.test(hex)) {
        DEFINED_COLORS[key] = [
          parseInt(hex.slice(0, 2), 16),
          parseInt(hex.slice(2, 4), 16),
          parseInt(hex.slice(4, 6), 16)
        ];
        return true;
      }
    }
    return false;
  };
  var resolveColor = function(value) {
    const parts = String(value).split("!").map((p) => p.trim());
    const rgb = (name) => DEFINED_COLORS[name.toLowerCase()] ?? BASE_COLORS[name.toLowerCase()] ?? null;
    if (parts.length < 2) {
      const plain = rgb(parts[0]);
      return plain ? "rgb(" + plain[0] + "," + plain[1] + "," + plain[2] + ")" : value;
    }
    let current = rgb(parts[0]);
    if (!current) return value;
    for (let i = 1; i < parts.length; i += 2) {
      const pct = Number(parts[i]);
      if (!isFinite(pct)) return value;
      const against = parts[i + 1] ? rgb(parts[i + 1]) : [255, 255, 255];
      if (!against) return value;
      const w = Math.max(0, Math.min(100, pct)) / 100;
      current = [
        Math.round(current[0] * w + against[0] * (1 - w)),
        Math.round(current[1] * w + against[1] * (1 - w)),
        Math.round(current[2] * w + against[2] * (1 - w))
      ];
    }
    return "rgb(" + current[0] + "," + current[1] + "," + current[2] + ")";
  };
  var parseOptions = function(opts) {
    var options = opts.replace(/[\]\[]/g, "");
    var all = options.split(",");
    var obj = {};
    all.forEach((option) => {
      var kv = option.split("=");
      if (kv.length == 2) {
        const key = kv[0].trim();
        const value = kv[1].trim();
        obj[key] = COLOR_KEYS.indexOf(key) === -1 ? value : resolveColor(value);
      }
    });
    return obj;
  };
  var parseArrows = function(m) {
    var lineType = m;
    var arrows = [0, 0];
    var dots = [0, 0];
    if (lineType) {
      var type = lineType.match(/\{?([^\-{}]*)\-([^\-{}]*)\}?/);
      if (type) {
        if (type[1]) {
          if (type[1].match(/\*/)) {
            dots[0] = 1;
          } else if (type[1].match(/</)) {
            arrows[0] = 1;
          }
        }
        if (type[2]) {
          if (type[2].match(/\*/)) {
            dots[1] = 1;
          } else if (type[2].match(/>/)) {
            arrows[1] = 1;
          }
        }
      }
    }
    return {
      arrows,
      dots
    };
  };
  var normalizeArrows = function(obj) {
    if (!obj || typeof obj.arrows !== "string") return;
    const parsed = parseArrows(obj.arrows);
    obj.arrows = parsed.arrows;
    if (parsed.dots[0] || parsed.dots[1]) obj.dots = parsed.dots;
  };
  var evaluate = function(exp) {
    const num = Number(exp);
    if (!isNaN(num)) return num;
    this.variables = this.variables || {};
    try {
      return getCompiled(exp).evaluate(this.variables);
    } catch (e) {
      console.warn("Evaluation error:", e.message);
      return NaN;
    }
  };
  var expressionCache = /* @__PURE__ */ new Map();
  var EXPRESSION_CACHE_MAX = 500;
  function getCompiled(exp) {
    let compiled = expressionCache.get(exp);
    if (!compiled) {
      compiled = parseExpression(exp);
      if (expressionCache.size >= EXPRESSION_CACHE_MAX) {
        expressionCache.clear();
      }
      expressionCache.set(exp, compiled);
    }
    return compiled;
  }
  var X = function(v) {
    const numV = typeof v === "string" ? parseFloat(v) : v;
    if (isNaN(numV)) return NaN;
    if (isNaN(this.w) || isNaN(this.x1) || isNaN(this.xunit)) return NaN;
    if (this.xunit <= 0) return NaN;
    const result = (this.w - (this.x1 - numV)) * this.xunit;
    if (!isFinite(result)) return NaN;
    return Math.round(result * 100) / 100;
  };
  var Xinv = function(v) {
    return Number(v) / this.xunit - this.w + this.x1;
  };
  var Y = function(v) {
    const numV = typeof v === "string" ? parseFloat(v) : v;
    if (isNaN(numV)) return NaN;
    if (isNaN(this.y1) || isNaN(this.yunit)) return NaN;
    if (this.yunit <= 0) return NaN;
    const result = (this.y1 - numV) * this.yunit;
    if (!isFinite(result)) return NaN;
    return Math.round(result * 100) / 100;
  };
  var Yinv = function(v) {
    return this.y1 - Number(v) / this.yunit;
  };

  // ../../node_modules/.pnpm/entities@6.0.1/node_modules/entities/dist/esm/generated/decode-data-html.js
  var htmlDecodeTree = /* @__PURE__ */ new Uint16Array(
    // prettier-ignore
    /* @__PURE__ */ '\u1D41<\xD5\u0131\u028A\u049D\u057B\u05D0\u0675\u06DE\u07A2\u07D6\u080F\u0A4A\u0A91\u0DA1\u0E6D\u0F09\u0F26\u10CA\u1228\u12E1\u1415\u149D\u14C3\u14DF\u1525\0\0\0\0\0\0\u156B\u16CD\u198D\u1C12\u1DDD\u1F7E\u2060\u21B0\u228D\u23C0\u23FB\u2442\u2824\u2912\u2D08\u2E48\u2FCE\u3016\u32BA\u3639\u37AC\u38FE\u3A28\u3A71\u3AE0\u3B2E\u0800EMabcfglmnoprstu\\bfms\x7F\x84\x8B\x90\x95\x98\xA6\xB3\xB9\xC8\xCFlig\u803B\xC6\u40C6P\u803B&\u4026cute\u803B\xC1\u40C1reve;\u4102\u0100iyx}rc\u803B\xC2\u40C2;\u4410r;\uC000\u{1D504}rave\u803B\xC0\u40C0pha;\u4391acr;\u4100d;\u6A53\u0100gp\x9D\xA1on;\u4104f;\uC000\u{1D538}plyFunction;\u6061ing\u803B\xC5\u40C5\u0100cs\xBE\xC3r;\uC000\u{1D49C}ign;\u6254ilde\u803B\xC3\u40C3ml\u803B\xC4\u40C4\u0400aceforsu\xE5\xFB\xFE\u0117\u011C\u0122\u0127\u012A\u0100cr\xEA\xF2kslash;\u6216\u0176\xF6\xF8;\u6AE7ed;\u6306y;\u4411\u0180crt\u0105\u010B\u0114ause;\u6235noullis;\u612Ca;\u4392r;\uC000\u{1D505}pf;\uC000\u{1D539}eve;\u42D8c\xF2\u0113mpeq;\u624E\u0700HOacdefhilorsu\u014D\u0151\u0156\u0180\u019E\u01A2\u01B5\u01B7\u01BA\u01DC\u0215\u0273\u0278\u027Ecy;\u4427PY\u803B\xA9\u40A9\u0180cpy\u015D\u0162\u017Aute;\u4106\u0100;i\u0167\u0168\u62D2talDifferentialD;\u6145leys;\u612D\u0200aeio\u0189\u018E\u0194\u0198ron;\u410Cdil\u803B\xC7\u40C7rc;\u4108nint;\u6230ot;\u410A\u0100dn\u01A7\u01ADilla;\u40B8terDot;\u40B7\xF2\u017Fi;\u43A7rcle\u0200DMPT\u01C7\u01CB\u01D1\u01D6ot;\u6299inus;\u6296lus;\u6295imes;\u6297o\u0100cs\u01E2\u01F8kwiseContourIntegral;\u6232eCurly\u0100DQ\u0203\u020FoubleQuote;\u601Duote;\u6019\u0200lnpu\u021E\u0228\u0247\u0255on\u0100;e\u0225\u0226\u6237;\u6A74\u0180git\u022F\u0236\u023Aruent;\u6261nt;\u622FourIntegral;\u622E\u0100fr\u024C\u024E;\u6102oduct;\u6210nterClockwiseContourIntegral;\u6233oss;\u6A2Fcr;\uC000\u{1D49E}p\u0100;C\u0284\u0285\u62D3ap;\u624D\u0580DJSZacefios\u02A0\u02AC\u02B0\u02B4\u02B8\u02CB\u02D7\u02E1\u02E6\u0333\u048D\u0100;o\u0179\u02A5trahd;\u6911cy;\u4402cy;\u4405cy;\u440F\u0180grs\u02BF\u02C4\u02C7ger;\u6021r;\u61A1hv;\u6AE4\u0100ay\u02D0\u02D5ron;\u410E;\u4414l\u0100;t\u02DD\u02DE\u6207a;\u4394r;\uC000\u{1D507}\u0100af\u02EB\u0327\u0100cm\u02F0\u0322ritical\u0200ADGT\u0300\u0306\u0316\u031Ccute;\u40B4o\u0174\u030B\u030D;\u42D9bleAcute;\u42DDrave;\u4060ilde;\u42DCond;\u62C4ferentialD;\u6146\u0470\u033D\0\0\0\u0342\u0354\0\u0405f;\uC000\u{1D53B}\u0180;DE\u0348\u0349\u034D\u40A8ot;\u60DCqual;\u6250ble\u0300CDLRUV\u0363\u0372\u0382\u03CF\u03E2\u03F8ontourIntegra\xEC\u0239o\u0274\u0379\0\0\u037B\xBB\u0349nArrow;\u61D3\u0100eo\u0387\u03A4ft\u0180ART\u0390\u0396\u03A1rrow;\u61D0ightArrow;\u61D4e\xE5\u02CAng\u0100LR\u03AB\u03C4eft\u0100AR\u03B3\u03B9rrow;\u67F8ightArrow;\u67FAightArrow;\u67F9ight\u0100AT\u03D8\u03DErrow;\u61D2ee;\u62A8p\u0241\u03E9\0\0\u03EFrrow;\u61D1ownArrow;\u61D5erticalBar;\u6225n\u0300ABLRTa\u0412\u042A\u0430\u045E\u047F\u037Crrow\u0180;BU\u041D\u041E\u0422\u6193ar;\u6913pArrow;\u61F5reve;\u4311eft\u02D2\u043A\0\u0446\0\u0450ightVector;\u6950eeVector;\u695Eector\u0100;B\u0459\u045A\u61BDar;\u6956ight\u01D4\u0467\0\u0471eeVector;\u695Fector\u0100;B\u047A\u047B\u61C1ar;\u6957ee\u0100;A\u0486\u0487\u62A4rrow;\u61A7\u0100ct\u0492\u0497r;\uC000\u{1D49F}rok;\u4110\u0800NTacdfglmopqstux\u04BD\u04C0\u04C4\u04CB\u04DE\u04E2\u04E7\u04EE\u04F5\u0521\u052F\u0536\u0552\u055D\u0560\u0565G;\u414AH\u803B\xD0\u40D0cute\u803B\xC9\u40C9\u0180aiy\u04D2\u04D7\u04DCron;\u411Arc\u803B\xCA\u40CA;\u442Dot;\u4116r;\uC000\u{1D508}rave\u803B\xC8\u40C8ement;\u6208\u0100ap\u04FA\u04FEcr;\u4112ty\u0253\u0506\0\0\u0512mallSquare;\u65FBerySmallSquare;\u65AB\u0100gp\u0526\u052Aon;\u4118f;\uC000\u{1D53C}silon;\u4395u\u0100ai\u053C\u0549l\u0100;T\u0542\u0543\u6A75ilde;\u6242librium;\u61CC\u0100ci\u0557\u055Ar;\u6130m;\u6A73a;\u4397ml\u803B\xCB\u40CB\u0100ip\u056A\u056Fsts;\u6203onentialE;\u6147\u0280cfios\u0585\u0588\u058D\u05B2\u05CCy;\u4424r;\uC000\u{1D509}lled\u0253\u0597\0\0\u05A3mallSquare;\u65FCerySmallSquare;\u65AA\u0370\u05BA\0\u05BF\0\0\u05C4f;\uC000\u{1D53D}All;\u6200riertrf;\u6131c\xF2\u05CB\u0600JTabcdfgorst\u05E8\u05EC\u05EF\u05FA\u0600\u0612\u0616\u061B\u061D\u0623\u066C\u0672cy;\u4403\u803B>\u403Emma\u0100;d\u05F7\u05F8\u4393;\u43DCreve;\u411E\u0180eiy\u0607\u060C\u0610dil;\u4122rc;\u411C;\u4413ot;\u4120r;\uC000\u{1D50A};\u62D9pf;\uC000\u{1D53E}eater\u0300EFGLST\u0635\u0644\u064E\u0656\u065B\u0666qual\u0100;L\u063E\u063F\u6265ess;\u62DBullEqual;\u6267reater;\u6AA2ess;\u6277lantEqual;\u6A7Eilde;\u6273cr;\uC000\u{1D4A2};\u626B\u0400Aacfiosu\u0685\u068B\u0696\u069B\u069E\u06AA\u06BE\u06CARDcy;\u442A\u0100ct\u0690\u0694ek;\u42C7;\u405Eirc;\u4124r;\u610ClbertSpace;\u610B\u01F0\u06AF\0\u06B2f;\u610DizontalLine;\u6500\u0100ct\u06C3\u06C5\xF2\u06A9rok;\u4126mp\u0144\u06D0\u06D8ownHum\xF0\u012Fqual;\u624F\u0700EJOacdfgmnostu\u06FA\u06FE\u0703\u0707\u070E\u071A\u071E\u0721\u0728\u0744\u0778\u078B\u078F\u0795cy;\u4415lig;\u4132cy;\u4401cute\u803B\xCD\u40CD\u0100iy\u0713\u0718rc\u803B\xCE\u40CE;\u4418ot;\u4130r;\u6111rave\u803B\xCC\u40CC\u0180;ap\u0720\u072F\u073F\u0100cg\u0734\u0737r;\u412AinaryI;\u6148lie\xF3\u03DD\u01F4\u0749\0\u0762\u0100;e\u074D\u074E\u622C\u0100gr\u0753\u0758ral;\u622Bsection;\u62C2isible\u0100CT\u076C\u0772omma;\u6063imes;\u6062\u0180gpt\u077F\u0783\u0788on;\u412Ef;\uC000\u{1D540}a;\u4399cr;\u6110ilde;\u4128\u01EB\u079A\0\u079Ecy;\u4406l\u803B\xCF\u40CF\u0280cfosu\u07AC\u07B7\u07BC\u07C2\u07D0\u0100iy\u07B1\u07B5rc;\u4134;\u4419r;\uC000\u{1D50D}pf;\uC000\u{1D541}\u01E3\u07C7\0\u07CCr;\uC000\u{1D4A5}rcy;\u4408kcy;\u4404\u0380HJacfos\u07E4\u07E8\u07EC\u07F1\u07FD\u0802\u0808cy;\u4425cy;\u440Cppa;\u439A\u0100ey\u07F6\u07FBdil;\u4136;\u441Ar;\uC000\u{1D50E}pf;\uC000\u{1D542}cr;\uC000\u{1D4A6}\u0580JTaceflmost\u0825\u0829\u082C\u0850\u0863\u09B3\u09B8\u09C7\u09CD\u0A37\u0A47cy;\u4409\u803B<\u403C\u0280cmnpr\u0837\u083C\u0841\u0844\u084Dute;\u4139bda;\u439Bg;\u67EAlacetrf;\u6112r;\u619E\u0180aey\u0857\u085C\u0861ron;\u413Ddil;\u413B;\u441B\u0100fs\u0868\u0970t\u0500ACDFRTUVar\u087E\u08A9\u08B1\u08E0\u08E6\u08FC\u092F\u095B\u0390\u096A\u0100nr\u0883\u088FgleBracket;\u67E8row\u0180;BR\u0899\u089A\u089E\u6190ar;\u61E4ightArrow;\u61C6eiling;\u6308o\u01F5\u08B7\0\u08C3bleBracket;\u67E6n\u01D4\u08C8\0\u08D2eeVector;\u6961ector\u0100;B\u08DB\u08DC\u61C3ar;\u6959loor;\u630Aight\u0100AV\u08EF\u08F5rrow;\u6194ector;\u694E\u0100er\u0901\u0917e\u0180;AV\u0909\u090A\u0910\u62A3rrow;\u61A4ector;\u695Aiangle\u0180;BE\u0924\u0925\u0929\u62B2ar;\u69CFqual;\u62B4p\u0180DTV\u0937\u0942\u094CownVector;\u6951eeVector;\u6960ector\u0100;B\u0956\u0957\u61BFar;\u6958ector\u0100;B\u0965\u0966\u61BCar;\u6952ight\xE1\u039Cs\u0300EFGLST\u097E\u098B\u0995\u099D\u09A2\u09ADqualGreater;\u62DAullEqual;\u6266reater;\u6276ess;\u6AA1lantEqual;\u6A7Dilde;\u6272r;\uC000\u{1D50F}\u0100;e\u09BD\u09BE\u62D8ftarrow;\u61DAidot;\u413F\u0180npw\u09D4\u0A16\u0A1Bg\u0200LRlr\u09DE\u09F7\u0A02\u0A10eft\u0100AR\u09E6\u09ECrrow;\u67F5ightArrow;\u67F7ightArrow;\u67F6eft\u0100ar\u03B3\u0A0Aight\xE1\u03BFight\xE1\u03CAf;\uC000\u{1D543}er\u0100LR\u0A22\u0A2CeftArrow;\u6199ightArrow;\u6198\u0180cht\u0A3E\u0A40\u0A42\xF2\u084C;\u61B0rok;\u4141;\u626A\u0400acefiosu\u0A5A\u0A5D\u0A60\u0A77\u0A7C\u0A85\u0A8B\u0A8Ep;\u6905y;\u441C\u0100dl\u0A65\u0A6FiumSpace;\u605Flintrf;\u6133r;\uC000\u{1D510}nusPlus;\u6213pf;\uC000\u{1D544}c\xF2\u0A76;\u439C\u0480Jacefostu\u0AA3\u0AA7\u0AAD\u0AC0\u0B14\u0B19\u0D91\u0D97\u0D9Ecy;\u440Acute;\u4143\u0180aey\u0AB4\u0AB9\u0ABEron;\u4147dil;\u4145;\u441D\u0180gsw\u0AC7\u0AF0\u0B0Eative\u0180MTV\u0AD3\u0ADF\u0AE8ediumSpace;\u600Bhi\u0100cn\u0AE6\u0AD8\xEB\u0AD9eryThi\xEE\u0AD9ted\u0100GL\u0AF8\u0B06reaterGreate\xF2\u0673essLes\xF3\u0A48Line;\u400Ar;\uC000\u{1D511}\u0200Bnpt\u0B22\u0B28\u0B37\u0B3Areak;\u6060BreakingSpace;\u40A0f;\u6115\u0680;CDEGHLNPRSTV\u0B55\u0B56\u0B6A\u0B7C\u0BA1\u0BEB\u0C04\u0C5E\u0C84\u0CA6\u0CD8\u0D61\u0D85\u6AEC\u0100ou\u0B5B\u0B64ngruent;\u6262pCap;\u626DoubleVerticalBar;\u6226\u0180lqx\u0B83\u0B8A\u0B9Bement;\u6209ual\u0100;T\u0B92\u0B93\u6260ilde;\uC000\u2242\u0338ists;\u6204reater\u0380;EFGLST\u0BB6\u0BB7\u0BBD\u0BC9\u0BD3\u0BD8\u0BE5\u626Fqual;\u6271ullEqual;\uC000\u2267\u0338reater;\uC000\u226B\u0338ess;\u6279lantEqual;\uC000\u2A7E\u0338ilde;\u6275ump\u0144\u0BF2\u0BFDownHump;\uC000\u224E\u0338qual;\uC000\u224F\u0338e\u0100fs\u0C0A\u0C27tTriangle\u0180;BE\u0C1A\u0C1B\u0C21\u62EAar;\uC000\u29CF\u0338qual;\u62ECs\u0300;EGLST\u0C35\u0C36\u0C3C\u0C44\u0C4B\u0C58\u626Equal;\u6270reater;\u6278ess;\uC000\u226A\u0338lantEqual;\uC000\u2A7D\u0338ilde;\u6274ested\u0100GL\u0C68\u0C79reaterGreater;\uC000\u2AA2\u0338essLess;\uC000\u2AA1\u0338recedes\u0180;ES\u0C92\u0C93\u0C9B\u6280qual;\uC000\u2AAF\u0338lantEqual;\u62E0\u0100ei\u0CAB\u0CB9verseElement;\u620CghtTriangle\u0180;BE\u0CCB\u0CCC\u0CD2\u62EBar;\uC000\u29D0\u0338qual;\u62ED\u0100qu\u0CDD\u0D0CuareSu\u0100bp\u0CE8\u0CF9set\u0100;E\u0CF0\u0CF3\uC000\u228F\u0338qual;\u62E2erset\u0100;E\u0D03\u0D06\uC000\u2290\u0338qual;\u62E3\u0180bcp\u0D13\u0D24\u0D4Eset\u0100;E\u0D1B\u0D1E\uC000\u2282\u20D2qual;\u6288ceeds\u0200;EST\u0D32\u0D33\u0D3B\u0D46\u6281qual;\uC000\u2AB0\u0338lantEqual;\u62E1ilde;\uC000\u227F\u0338erset\u0100;E\u0D58\u0D5B\uC000\u2283\u20D2qual;\u6289ilde\u0200;EFT\u0D6E\u0D6F\u0D75\u0D7F\u6241qual;\u6244ullEqual;\u6247ilde;\u6249erticalBar;\u6224cr;\uC000\u{1D4A9}ilde\u803B\xD1\u40D1;\u439D\u0700Eacdfgmoprstuv\u0DBD\u0DC2\u0DC9\u0DD5\u0DDB\u0DE0\u0DE7\u0DFC\u0E02\u0E20\u0E22\u0E32\u0E3F\u0E44lig;\u4152cute\u803B\xD3\u40D3\u0100iy\u0DCE\u0DD3rc\u803B\xD4\u40D4;\u441Eblac;\u4150r;\uC000\u{1D512}rave\u803B\xD2\u40D2\u0180aei\u0DEE\u0DF2\u0DF6cr;\u414Cga;\u43A9cron;\u439Fpf;\uC000\u{1D546}enCurly\u0100DQ\u0E0E\u0E1AoubleQuote;\u601Cuote;\u6018;\u6A54\u0100cl\u0E27\u0E2Cr;\uC000\u{1D4AA}ash\u803B\xD8\u40D8i\u016C\u0E37\u0E3Cde\u803B\xD5\u40D5es;\u6A37ml\u803B\xD6\u40D6er\u0100BP\u0E4B\u0E60\u0100ar\u0E50\u0E53r;\u603Eac\u0100ek\u0E5A\u0E5C;\u63DEet;\u63B4arenthesis;\u63DC\u0480acfhilors\u0E7F\u0E87\u0E8A\u0E8F\u0E92\u0E94\u0E9D\u0EB0\u0EFCrtialD;\u6202y;\u441Fr;\uC000\u{1D513}i;\u43A6;\u43A0usMinus;\u40B1\u0100ip\u0EA2\u0EADncareplan\xE5\u069Df;\u6119\u0200;eio\u0EB9\u0EBA\u0EE0\u0EE4\u6ABBcedes\u0200;EST\u0EC8\u0EC9\u0ECF\u0EDA\u627Aqual;\u6AAFlantEqual;\u627Cilde;\u627Eme;\u6033\u0100dp\u0EE9\u0EEEuct;\u620Fortion\u0100;a\u0225\u0EF9l;\u621D\u0100ci\u0F01\u0F06r;\uC000\u{1D4AB};\u43A8\u0200Ufos\u0F11\u0F16\u0F1B\u0F1FOT\u803B"\u4022r;\uC000\u{1D514}pf;\u611Acr;\uC000\u{1D4AC}\u0600BEacefhiorsu\u0F3E\u0F43\u0F47\u0F60\u0F73\u0FA7\u0FAA\u0FAD\u1096\u10A9\u10B4\u10BEarr;\u6910G\u803B\xAE\u40AE\u0180cnr\u0F4E\u0F53\u0F56ute;\u4154g;\u67EBr\u0100;t\u0F5C\u0F5D\u61A0l;\u6916\u0180aey\u0F67\u0F6C\u0F71ron;\u4158dil;\u4156;\u4420\u0100;v\u0F78\u0F79\u611Cerse\u0100EU\u0F82\u0F99\u0100lq\u0F87\u0F8Eement;\u620Builibrium;\u61CBpEquilibrium;\u696Fr\xBB\u0F79o;\u43A1ght\u0400ACDFTUVa\u0FC1\u0FEB\u0FF3\u1022\u1028\u105B\u1087\u03D8\u0100nr\u0FC6\u0FD2gleBracket;\u67E9row\u0180;BL\u0FDC\u0FDD\u0FE1\u6192ar;\u61E5eftArrow;\u61C4eiling;\u6309o\u01F5\u0FF9\0\u1005bleBracket;\u67E7n\u01D4\u100A\0\u1014eeVector;\u695Dector\u0100;B\u101D\u101E\u61C2ar;\u6955loor;\u630B\u0100er\u102D\u1043e\u0180;AV\u1035\u1036\u103C\u62A2rrow;\u61A6ector;\u695Biangle\u0180;BE\u1050\u1051\u1055\u62B3ar;\u69D0qual;\u62B5p\u0180DTV\u1063\u106E\u1078ownVector;\u694FeeVector;\u695Cector\u0100;B\u1082\u1083\u61BEar;\u6954ector\u0100;B\u1091\u1092\u61C0ar;\u6953\u0100pu\u109B\u109Ef;\u611DndImplies;\u6970ightarrow;\u61DB\u0100ch\u10B9\u10BCr;\u611B;\u61B1leDelayed;\u69F4\u0680HOacfhimoqstu\u10E4\u10F1\u10F7\u10FD\u1119\u111E\u1151\u1156\u1161\u1167\u11B5\u11BB\u11BF\u0100Cc\u10E9\u10EEHcy;\u4429y;\u4428FTcy;\u442Ccute;\u415A\u0280;aeiy\u1108\u1109\u110E\u1113\u1117\u6ABCron;\u4160dil;\u415Erc;\u415C;\u4421r;\uC000\u{1D516}ort\u0200DLRU\u112A\u1134\u113E\u1149ownArrow\xBB\u041EeftArrow\xBB\u089AightArrow\xBB\u0FDDpArrow;\u6191gma;\u43A3allCircle;\u6218pf;\uC000\u{1D54A}\u0272\u116D\0\0\u1170t;\u621Aare\u0200;ISU\u117B\u117C\u1189\u11AF\u65A1ntersection;\u6293u\u0100bp\u118F\u119Eset\u0100;E\u1197\u1198\u628Fqual;\u6291erset\u0100;E\u11A8\u11A9\u6290qual;\u6292nion;\u6294cr;\uC000\u{1D4AE}ar;\u62C6\u0200bcmp\u11C8\u11DB\u1209\u120B\u0100;s\u11CD\u11CE\u62D0et\u0100;E\u11CD\u11D5qual;\u6286\u0100ch\u11E0\u1205eeds\u0200;EST\u11ED\u11EE\u11F4\u11FF\u627Bqual;\u6AB0lantEqual;\u627Dilde;\u627FTh\xE1\u0F8C;\u6211\u0180;es\u1212\u1213\u1223\u62D1rset\u0100;E\u121C\u121D\u6283qual;\u6287et\xBB\u1213\u0580HRSacfhiors\u123E\u1244\u1249\u1255\u125E\u1271\u1276\u129F\u12C2\u12C8\u12D1ORN\u803B\xDE\u40DEADE;\u6122\u0100Hc\u124E\u1252cy;\u440By;\u4426\u0100bu\u125A\u125C;\u4009;\u43A4\u0180aey\u1265\u126A\u126Fron;\u4164dil;\u4162;\u4422r;\uC000\u{1D517}\u0100ei\u127B\u1289\u01F2\u1280\0\u1287efore;\u6234a;\u4398\u0100cn\u128E\u1298kSpace;\uC000\u205F\u200ASpace;\u6009lde\u0200;EFT\u12AB\u12AC\u12B2\u12BC\u623Cqual;\u6243ullEqual;\u6245ilde;\u6248pf;\uC000\u{1D54B}ipleDot;\u60DB\u0100ct\u12D6\u12DBr;\uC000\u{1D4AF}rok;\u4166\u0AE1\u12F7\u130E\u131A\u1326\0\u132C\u1331\0\0\0\0\0\u1338\u133D\u1377\u1385\0\u13FF\u1404\u140A\u1410\u0100cr\u12FB\u1301ute\u803B\xDA\u40DAr\u0100;o\u1307\u1308\u619Fcir;\u6949r\u01E3\u1313\0\u1316y;\u440Eve;\u416C\u0100iy\u131E\u1323rc\u803B\xDB\u40DB;\u4423blac;\u4170r;\uC000\u{1D518}rave\u803B\xD9\u40D9acr;\u416A\u0100di\u1341\u1369er\u0100BP\u1348\u135D\u0100ar\u134D\u1350r;\u405Fac\u0100ek\u1357\u1359;\u63DFet;\u63B5arenthesis;\u63DDon\u0100;P\u1370\u1371\u62C3lus;\u628E\u0100gp\u137B\u137Fon;\u4172f;\uC000\u{1D54C}\u0400ADETadps\u1395\u13AE\u13B8\u13C4\u03E8\u13D2\u13D7\u13F3rrow\u0180;BD\u1150\u13A0\u13A4ar;\u6912ownArrow;\u61C5ownArrow;\u6195quilibrium;\u696Eee\u0100;A\u13CB\u13CC\u62A5rrow;\u61A5own\xE1\u03F3er\u0100LR\u13DE\u13E8eftArrow;\u6196ightArrow;\u6197i\u0100;l\u13F9\u13FA\u43D2on;\u43A5ing;\u416Ecr;\uC000\u{1D4B0}ilde;\u4168ml\u803B\xDC\u40DC\u0480Dbcdefosv\u1427\u142C\u1430\u1433\u143E\u1485\u148A\u1490\u1496ash;\u62ABar;\u6AEBy;\u4412ash\u0100;l\u143B\u143C\u62A9;\u6AE6\u0100er\u1443\u1445;\u62C1\u0180bty\u144C\u1450\u147Aar;\u6016\u0100;i\u144F\u1455cal\u0200BLST\u1461\u1465\u146A\u1474ar;\u6223ine;\u407Ceparator;\u6758ilde;\u6240ThinSpace;\u600Ar;\uC000\u{1D519}pf;\uC000\u{1D54D}cr;\uC000\u{1D4B1}dash;\u62AA\u0280cefos\u14A7\u14AC\u14B1\u14B6\u14BCirc;\u4174dge;\u62C0r;\uC000\u{1D51A}pf;\uC000\u{1D54E}cr;\uC000\u{1D4B2}\u0200fios\u14CB\u14D0\u14D2\u14D8r;\uC000\u{1D51B};\u439Epf;\uC000\u{1D54F}cr;\uC000\u{1D4B3}\u0480AIUacfosu\u14F1\u14F5\u14F9\u14FD\u1504\u150F\u1514\u151A\u1520cy;\u442Fcy;\u4407cy;\u442Ecute\u803B\xDD\u40DD\u0100iy\u1509\u150Drc;\u4176;\u442Br;\uC000\u{1D51C}pf;\uC000\u{1D550}cr;\uC000\u{1D4B4}ml;\u4178\u0400Hacdefos\u1535\u1539\u153F\u154B\u154F\u155D\u1560\u1564cy;\u4416cute;\u4179\u0100ay\u1544\u1549ron;\u417D;\u4417ot;\u417B\u01F2\u1554\0\u155BoWidt\xE8\u0AD9a;\u4396r;\u6128pf;\u6124cr;\uC000\u{1D4B5}\u0BE1\u1583\u158A\u1590\0\u15B0\u15B6\u15BF\0\0\0\0\u15C6\u15DB\u15EB\u165F\u166D\0\u1695\u169B\u16B2\u16B9\0\u16BEcute\u803B\xE1\u40E1reve;\u4103\u0300;Ediuy\u159C\u159D\u15A1\u15A3\u15A8\u15AD\u623E;\uC000\u223E\u0333;\u623Frc\u803B\xE2\u40E2te\u80BB\xB4\u0306;\u4430lig\u803B\xE6\u40E6\u0100;r\xB2\u15BA;\uC000\u{1D51E}rave\u803B\xE0\u40E0\u0100ep\u15CA\u15D6\u0100fp\u15CF\u15D4sym;\u6135\xE8\u15D3ha;\u43B1\u0100ap\u15DFc\u0100cl\u15E4\u15E7r;\u4101g;\u6A3F\u0264\u15F0\0\0\u160A\u0280;adsv\u15FA\u15FB\u15FF\u1601\u1607\u6227nd;\u6A55;\u6A5Clope;\u6A58;\u6A5A\u0380;elmrsz\u1618\u1619\u161B\u161E\u163F\u164F\u1659\u6220;\u69A4e\xBB\u1619sd\u0100;a\u1625\u1626\u6221\u0461\u1630\u1632\u1634\u1636\u1638\u163A\u163C\u163E;\u69A8;\u69A9;\u69AA;\u69AB;\u69AC;\u69AD;\u69AE;\u69AFt\u0100;v\u1645\u1646\u621Fb\u0100;d\u164C\u164D\u62BE;\u699D\u0100pt\u1654\u1657h;\u6222\xBB\xB9arr;\u637C\u0100gp\u1663\u1667on;\u4105f;\uC000\u{1D552}\u0380;Eaeiop\u12C1\u167B\u167D\u1682\u1684\u1687\u168A;\u6A70cir;\u6A6F;\u624Ad;\u624Bs;\u4027rox\u0100;e\u12C1\u1692\xF1\u1683ing\u803B\xE5\u40E5\u0180cty\u16A1\u16A6\u16A8r;\uC000\u{1D4B6};\u402Amp\u0100;e\u12C1\u16AF\xF1\u0288ilde\u803B\xE3\u40E3ml\u803B\xE4\u40E4\u0100ci\u16C2\u16C8onin\xF4\u0272nt;\u6A11\u0800Nabcdefiklnoprsu\u16ED\u16F1\u1730\u173C\u1743\u1748\u1778\u177D\u17E0\u17E6\u1839\u1850\u170D\u193D\u1948\u1970ot;\u6AED\u0100cr\u16F6\u171Ek\u0200ceps\u1700\u1705\u170D\u1713ong;\u624Cpsilon;\u43F6rime;\u6035im\u0100;e\u171A\u171B\u623Dq;\u62CD\u0176\u1722\u1726ee;\u62BDed\u0100;g\u172C\u172D\u6305e\xBB\u172Drk\u0100;t\u135C\u1737brk;\u63B6\u0100oy\u1701\u1741;\u4431quo;\u601E\u0280cmprt\u1753\u175B\u1761\u1764\u1768aus\u0100;e\u010A\u0109ptyv;\u69B0s\xE9\u170Cno\xF5\u0113\u0180ahw\u176F\u1771\u1773;\u43B2;\u6136een;\u626Cr;\uC000\u{1D51F}g\u0380costuvw\u178D\u179D\u17B3\u17C1\u17D5\u17DB\u17DE\u0180aiu\u1794\u1796\u179A\xF0\u0760rc;\u65EFp\xBB\u1371\u0180dpt\u17A4\u17A8\u17ADot;\u6A00lus;\u6A01imes;\u6A02\u0271\u17B9\0\0\u17BEcup;\u6A06ar;\u6605riangle\u0100du\u17CD\u17D2own;\u65BDp;\u65B3plus;\u6A04e\xE5\u1444\xE5\u14ADarow;\u690D\u0180ako\u17ED\u1826\u1835\u0100cn\u17F2\u1823k\u0180lst\u17FA\u05AB\u1802ozenge;\u69EBriangle\u0200;dlr\u1812\u1813\u1818\u181D\u65B4own;\u65BEeft;\u65C2ight;\u65B8k;\u6423\u01B1\u182B\0\u1833\u01B2\u182F\0\u1831;\u6592;\u65914;\u6593ck;\u6588\u0100eo\u183E\u184D\u0100;q\u1843\u1846\uC000=\u20E5uiv;\uC000\u2261\u20E5t;\u6310\u0200ptwx\u1859\u185E\u1867\u186Cf;\uC000\u{1D553}\u0100;t\u13CB\u1863om\xBB\u13CCtie;\u62C8\u0600DHUVbdhmptuv\u1885\u1896\u18AA\u18BB\u18D7\u18DB\u18EC\u18FF\u1905\u190A\u1910\u1921\u0200LRlr\u188E\u1890\u1892\u1894;\u6557;\u6554;\u6556;\u6553\u0280;DUdu\u18A1\u18A2\u18A4\u18A6\u18A8\u6550;\u6566;\u6569;\u6564;\u6567\u0200LRlr\u18B3\u18B5\u18B7\u18B9;\u655D;\u655A;\u655C;\u6559\u0380;HLRhlr\u18CA\u18CB\u18CD\u18CF\u18D1\u18D3\u18D5\u6551;\u656C;\u6563;\u6560;\u656B;\u6562;\u655Fox;\u69C9\u0200LRlr\u18E4\u18E6\u18E8\u18EA;\u6555;\u6552;\u6510;\u650C\u0280;DUdu\u06BD\u18F7\u18F9\u18FB\u18FD;\u6565;\u6568;\u652C;\u6534inus;\u629Flus;\u629Eimes;\u62A0\u0200LRlr\u1919\u191B\u191D\u191F;\u655B;\u6558;\u6518;\u6514\u0380;HLRhlr\u1930\u1931\u1933\u1935\u1937\u1939\u193B\u6502;\u656A;\u6561;\u655E;\u653C;\u6524;\u651C\u0100ev\u0123\u1942bar\u803B\xA6\u40A6\u0200ceio\u1951\u1956\u195A\u1960r;\uC000\u{1D4B7}mi;\u604Fm\u0100;e\u171A\u171Cl\u0180;bh\u1968\u1969\u196B\u405C;\u69C5sub;\u67C8\u016C\u1974\u197El\u0100;e\u1979\u197A\u6022t\xBB\u197Ap\u0180;Ee\u012F\u1985\u1987;\u6AAE\u0100;q\u06DC\u06DB\u0CE1\u19A7\0\u19E8\u1A11\u1A15\u1A32\0\u1A37\u1A50\0\0\u1AB4\0\0\u1AC1\0\0\u1B21\u1B2E\u1B4D\u1B52\0\u1BFD\0\u1C0C\u0180cpr\u19AD\u19B2\u19DDute;\u4107\u0300;abcds\u19BF\u19C0\u19C4\u19CA\u19D5\u19D9\u6229nd;\u6A44rcup;\u6A49\u0100au\u19CF\u19D2p;\u6A4Bp;\u6A47ot;\u6A40;\uC000\u2229\uFE00\u0100eo\u19E2\u19E5t;\u6041\xEE\u0693\u0200aeiu\u19F0\u19FB\u1A01\u1A05\u01F0\u19F5\0\u19F8s;\u6A4Don;\u410Ddil\u803B\xE7\u40E7rc;\u4109ps\u0100;s\u1A0C\u1A0D\u6A4Cm;\u6A50ot;\u410B\u0180dmn\u1A1B\u1A20\u1A26il\u80BB\xB8\u01ADptyv;\u69B2t\u8100\xA2;e\u1A2D\u1A2E\u40A2r\xE4\u01B2r;\uC000\u{1D520}\u0180cei\u1A3D\u1A40\u1A4Dy;\u4447ck\u0100;m\u1A47\u1A48\u6713ark\xBB\u1A48;\u43C7r\u0380;Ecefms\u1A5F\u1A60\u1A62\u1A6B\u1AA4\u1AAA\u1AAE\u65CB;\u69C3\u0180;el\u1A69\u1A6A\u1A6D\u42C6q;\u6257e\u0261\u1A74\0\0\u1A88rrow\u0100lr\u1A7C\u1A81eft;\u61BAight;\u61BB\u0280RSacd\u1A92\u1A94\u1A96\u1A9A\u1A9F\xBB\u0F47;\u64C8st;\u629Birc;\u629Aash;\u629Dnint;\u6A10id;\u6AEFcir;\u69C2ubs\u0100;u\u1ABB\u1ABC\u6663it\xBB\u1ABC\u02EC\u1AC7\u1AD4\u1AFA\0\u1B0Aon\u0100;e\u1ACD\u1ACE\u403A\u0100;q\xC7\xC6\u026D\u1AD9\0\0\u1AE2a\u0100;t\u1ADE\u1ADF\u402C;\u4040\u0180;fl\u1AE8\u1AE9\u1AEB\u6201\xEE\u1160e\u0100mx\u1AF1\u1AF6ent\xBB\u1AE9e\xF3\u024D\u01E7\u1AFE\0\u1B07\u0100;d\u12BB\u1B02ot;\u6A6Dn\xF4\u0246\u0180fry\u1B10\u1B14\u1B17;\uC000\u{1D554}o\xE4\u0254\u8100\xA9;s\u0155\u1B1Dr;\u6117\u0100ao\u1B25\u1B29rr;\u61B5ss;\u6717\u0100cu\u1B32\u1B37r;\uC000\u{1D4B8}\u0100bp\u1B3C\u1B44\u0100;e\u1B41\u1B42\u6ACF;\u6AD1\u0100;e\u1B49\u1B4A\u6AD0;\u6AD2dot;\u62EF\u0380delprvw\u1B60\u1B6C\u1B77\u1B82\u1BAC\u1BD4\u1BF9arr\u0100lr\u1B68\u1B6A;\u6938;\u6935\u0270\u1B72\0\0\u1B75r;\u62DEc;\u62DFarr\u0100;p\u1B7F\u1B80\u61B6;\u693D\u0300;bcdos\u1B8F\u1B90\u1B96\u1BA1\u1BA5\u1BA8\u622Arcap;\u6A48\u0100au\u1B9B\u1B9Ep;\u6A46p;\u6A4Aot;\u628Dr;\u6A45;\uC000\u222A\uFE00\u0200alrv\u1BB5\u1BBF\u1BDE\u1BE3rr\u0100;m\u1BBC\u1BBD\u61B7;\u693Cy\u0180evw\u1BC7\u1BD4\u1BD8q\u0270\u1BCE\0\0\u1BD2re\xE3\u1B73u\xE3\u1B75ee;\u62CEedge;\u62CFen\u803B\xA4\u40A4earrow\u0100lr\u1BEE\u1BF3eft\xBB\u1B80ight\xBB\u1BBDe\xE4\u1BDD\u0100ci\u1C01\u1C07onin\xF4\u01F7nt;\u6231lcty;\u632D\u0980AHabcdefhijlorstuwz\u1C38\u1C3B\u1C3F\u1C5D\u1C69\u1C75\u1C8A\u1C9E\u1CAC\u1CB7\u1CFB\u1CFF\u1D0D\u1D7B\u1D91\u1DAB\u1DBB\u1DC6\u1DCDr\xF2\u0381ar;\u6965\u0200glrs\u1C48\u1C4D\u1C52\u1C54ger;\u6020eth;\u6138\xF2\u1133h\u0100;v\u1C5A\u1C5B\u6010\xBB\u090A\u016B\u1C61\u1C67arow;\u690Fa\xE3\u0315\u0100ay\u1C6E\u1C73ron;\u410F;\u4434\u0180;ao\u0332\u1C7C\u1C84\u0100gr\u02BF\u1C81r;\u61CAtseq;\u6A77\u0180glm\u1C91\u1C94\u1C98\u803B\xB0\u40B0ta;\u43B4ptyv;\u69B1\u0100ir\u1CA3\u1CA8sht;\u697F;\uC000\u{1D521}ar\u0100lr\u1CB3\u1CB5\xBB\u08DC\xBB\u101E\u0280aegsv\u1CC2\u0378\u1CD6\u1CDC\u1CE0m\u0180;os\u0326\u1CCA\u1CD4nd\u0100;s\u0326\u1CD1uit;\u6666amma;\u43DDin;\u62F2\u0180;io\u1CE7\u1CE8\u1CF8\u40F7de\u8100\xF7;o\u1CE7\u1CF0ntimes;\u62C7n\xF8\u1CF7cy;\u4452c\u026F\u1D06\0\0\u1D0Arn;\u631Eop;\u630D\u0280lptuw\u1D18\u1D1D\u1D22\u1D49\u1D55lar;\u4024f;\uC000\u{1D555}\u0280;emps\u030B\u1D2D\u1D37\u1D3D\u1D42q\u0100;d\u0352\u1D33ot;\u6251inus;\u6238lus;\u6214quare;\u62A1blebarwedg\xE5\xFAn\u0180adh\u112E\u1D5D\u1D67ownarrow\xF3\u1C83arpoon\u0100lr\u1D72\u1D76ef\xF4\u1CB4igh\xF4\u1CB6\u0162\u1D7F\u1D85karo\xF7\u0F42\u026F\u1D8A\0\0\u1D8Ern;\u631Fop;\u630C\u0180cot\u1D98\u1DA3\u1DA6\u0100ry\u1D9D\u1DA1;\uC000\u{1D4B9};\u4455l;\u69F6rok;\u4111\u0100dr\u1DB0\u1DB4ot;\u62F1i\u0100;f\u1DBA\u1816\u65BF\u0100ah\u1DC0\u1DC3r\xF2\u0429a\xF2\u0FA6angle;\u69A6\u0100ci\u1DD2\u1DD5y;\u445Fgrarr;\u67FF\u0900Dacdefglmnopqrstux\u1E01\u1E09\u1E19\u1E38\u0578\u1E3C\u1E49\u1E61\u1E7E\u1EA5\u1EAF\u1EBD\u1EE1\u1F2A\u1F37\u1F44\u1F4E\u1F5A\u0100Do\u1E06\u1D34o\xF4\u1C89\u0100cs\u1E0E\u1E14ute\u803B\xE9\u40E9ter;\u6A6E\u0200aioy\u1E22\u1E27\u1E31\u1E36ron;\u411Br\u0100;c\u1E2D\u1E2E\u6256\u803B\xEA\u40EAlon;\u6255;\u444Dot;\u4117\u0100Dr\u1E41\u1E45ot;\u6252;\uC000\u{1D522}\u0180;rs\u1E50\u1E51\u1E57\u6A9Aave\u803B\xE8\u40E8\u0100;d\u1E5C\u1E5D\u6A96ot;\u6A98\u0200;ils\u1E6A\u1E6B\u1E72\u1E74\u6A99nters;\u63E7;\u6113\u0100;d\u1E79\u1E7A\u6A95ot;\u6A97\u0180aps\u1E85\u1E89\u1E97cr;\u4113ty\u0180;sv\u1E92\u1E93\u1E95\u6205et\xBB\u1E93p\u01001;\u1E9D\u1EA4\u0133\u1EA1\u1EA3;\u6004;\u6005\u6003\u0100gs\u1EAA\u1EAC;\u414Bp;\u6002\u0100gp\u1EB4\u1EB8on;\u4119f;\uC000\u{1D556}\u0180als\u1EC4\u1ECE\u1ED2r\u0100;s\u1ECA\u1ECB\u62D5l;\u69E3us;\u6A71i\u0180;lv\u1EDA\u1EDB\u1EDF\u43B5on\xBB\u1EDB;\u43F5\u0200csuv\u1EEA\u1EF3\u1F0B\u1F23\u0100io\u1EEF\u1E31rc\xBB\u1E2E\u0269\u1EF9\0\0\u1EFB\xED\u0548ant\u0100gl\u1F02\u1F06tr\xBB\u1E5Dess\xBB\u1E7A\u0180aei\u1F12\u1F16\u1F1Als;\u403Dst;\u625Fv\u0100;D\u0235\u1F20D;\u6A78parsl;\u69E5\u0100Da\u1F2F\u1F33ot;\u6253rr;\u6971\u0180cdi\u1F3E\u1F41\u1EF8r;\u612Fo\xF4\u0352\u0100ah\u1F49\u1F4B;\u43B7\u803B\xF0\u40F0\u0100mr\u1F53\u1F57l\u803B\xEB\u40EBo;\u60AC\u0180cip\u1F61\u1F64\u1F67l;\u4021s\xF4\u056E\u0100eo\u1F6C\u1F74ctatio\xEE\u0559nential\xE5\u0579\u09E1\u1F92\0\u1F9E\0\u1FA1\u1FA7\0\0\u1FC6\u1FCC\0\u1FD3\0\u1FE6\u1FEA\u2000\0\u2008\u205Allingdotse\xF1\u1E44y;\u4444male;\u6640\u0180ilr\u1FAD\u1FB3\u1FC1lig;\u8000\uFB03\u0269\u1FB9\0\0\u1FBDg;\u8000\uFB00ig;\u8000\uFB04;\uC000\u{1D523}lig;\u8000\uFB01lig;\uC000fj\u0180alt\u1FD9\u1FDC\u1FE1t;\u666Dig;\u8000\uFB02ns;\u65B1of;\u4192\u01F0\u1FEE\0\u1FF3f;\uC000\u{1D557}\u0100ak\u05BF\u1FF7\u0100;v\u1FFC\u1FFD\u62D4;\u6AD9artint;\u6A0D\u0100ao\u200C\u2055\u0100cs\u2011\u2052\u03B1\u201A\u2030\u2038\u2045\u2048\0\u2050\u03B2\u2022\u2025\u2027\u202A\u202C\0\u202E\u803B\xBD\u40BD;\u6153\u803B\xBC\u40BC;\u6155;\u6159;\u615B\u01B3\u2034\0\u2036;\u6154;\u6156\u02B4\u203E\u2041\0\0\u2043\u803B\xBE\u40BE;\u6157;\u615C5;\u6158\u01B6\u204C\0\u204E;\u615A;\u615D8;\u615El;\u6044wn;\u6322cr;\uC000\u{1D4BB}\u0880Eabcdefgijlnorstv\u2082\u2089\u209F\u20A5\u20B0\u20B4\u20F0\u20F5\u20FA\u20FF\u2103\u2112\u2138\u0317\u213E\u2152\u219E\u0100;l\u064D\u2087;\u6A8C\u0180cmp\u2090\u2095\u209Dute;\u41F5ma\u0100;d\u209C\u1CDA\u43B3;\u6A86reve;\u411F\u0100iy\u20AA\u20AErc;\u411D;\u4433ot;\u4121\u0200;lqs\u063E\u0642\u20BD\u20C9\u0180;qs\u063E\u064C\u20C4lan\xF4\u0665\u0200;cdl\u0665\u20D2\u20D5\u20E5c;\u6AA9ot\u0100;o\u20DC\u20DD\u6A80\u0100;l\u20E2\u20E3\u6A82;\u6A84\u0100;e\u20EA\u20ED\uC000\u22DB\uFE00s;\u6A94r;\uC000\u{1D524}\u0100;g\u0673\u061Bmel;\u6137cy;\u4453\u0200;Eaj\u065A\u210C\u210E\u2110;\u6A92;\u6AA5;\u6AA4\u0200Eaes\u211B\u211D\u2129\u2134;\u6269p\u0100;p\u2123\u2124\u6A8Arox\xBB\u2124\u0100;q\u212E\u212F\u6A88\u0100;q\u212E\u211Bim;\u62E7pf;\uC000\u{1D558}\u0100ci\u2143\u2146r;\u610Am\u0180;el\u066B\u214E\u2150;\u6A8E;\u6A90\u8300>;cdlqr\u05EE\u2160\u216A\u216E\u2173\u2179\u0100ci\u2165\u2167;\u6AA7r;\u6A7Aot;\u62D7Par;\u6995uest;\u6A7C\u0280adels\u2184\u216A\u2190\u0656\u219B\u01F0\u2189\0\u218Epro\xF8\u209Er;\u6978q\u0100lq\u063F\u2196les\xF3\u2088i\xED\u066B\u0100en\u21A3\u21ADrtneqq;\uC000\u2269\uFE00\xC5\u21AA\u0500Aabcefkosy\u21C4\u21C7\u21F1\u21F5\u21FA\u2218\u221D\u222F\u2268\u227Dr\xF2\u03A0\u0200ilmr\u21D0\u21D4\u21D7\u21DBrs\xF0\u1484f\xBB\u2024il\xF4\u06A9\u0100dr\u21E0\u21E4cy;\u444A\u0180;cw\u08F4\u21EB\u21EFir;\u6948;\u61ADar;\u610Firc;\u4125\u0180alr\u2201\u220E\u2213rts\u0100;u\u2209\u220A\u6665it\xBB\u220Alip;\u6026con;\u62B9r;\uC000\u{1D525}s\u0100ew\u2223\u2229arow;\u6925arow;\u6926\u0280amopr\u223A\u223E\u2243\u225E\u2263rr;\u61FFtht;\u623Bk\u0100lr\u2249\u2253eftarrow;\u61A9ightarrow;\u61AAf;\uC000\u{1D559}bar;\u6015\u0180clt\u226F\u2274\u2278r;\uC000\u{1D4BD}as\xE8\u21F4rok;\u4127\u0100bp\u2282\u2287ull;\u6043hen\xBB\u1C5B\u0AE1\u22A3\0\u22AA\0\u22B8\u22C5\u22CE\0\u22D5\u22F3\0\0\u22F8\u2322\u2367\u2362\u237F\0\u2386\u23AA\u23B4cute\u803B\xED\u40ED\u0180;iy\u0771\u22B0\u22B5rc\u803B\xEE\u40EE;\u4438\u0100cx\u22BC\u22BFy;\u4435cl\u803B\xA1\u40A1\u0100fr\u039F\u22C9;\uC000\u{1D526}rave\u803B\xEC\u40EC\u0200;ino\u073E\u22DD\u22E9\u22EE\u0100in\u22E2\u22E6nt;\u6A0Ct;\u622Dfin;\u69DCta;\u6129lig;\u4133\u0180aop\u22FE\u231A\u231D\u0180cgt\u2305\u2308\u2317r;\u412B\u0180elp\u071F\u230F\u2313in\xE5\u078Ear\xF4\u0720h;\u4131f;\u62B7ed;\u41B5\u0280;cfot\u04F4\u232C\u2331\u233D\u2341are;\u6105in\u0100;t\u2338\u2339\u621Eie;\u69DDdo\xF4\u2319\u0280;celp\u0757\u234C\u2350\u235B\u2361al;\u62BA\u0100gr\u2355\u2359er\xF3\u1563\xE3\u234Darhk;\u6A17rod;\u6A3C\u0200cgpt\u236F\u2372\u2376\u237By;\u4451on;\u412Ff;\uC000\u{1D55A}a;\u43B9uest\u803B\xBF\u40BF\u0100ci\u238A\u238Fr;\uC000\u{1D4BE}n\u0280;Edsv\u04F4\u239B\u239D\u23A1\u04F3;\u62F9ot;\u62F5\u0100;v\u23A6\u23A7\u62F4;\u62F3\u0100;i\u0777\u23AElde;\u4129\u01EB\u23B8\0\u23BCcy;\u4456l\u803B\xEF\u40EF\u0300cfmosu\u23CC\u23D7\u23DC\u23E1\u23E7\u23F5\u0100iy\u23D1\u23D5rc;\u4135;\u4439r;\uC000\u{1D527}ath;\u4237pf;\uC000\u{1D55B}\u01E3\u23EC\0\u23F1r;\uC000\u{1D4BF}rcy;\u4458kcy;\u4454\u0400acfghjos\u240B\u2416\u2422\u2427\u242D\u2431\u2435\u243Bppa\u0100;v\u2413\u2414\u43BA;\u43F0\u0100ey\u241B\u2420dil;\u4137;\u443Ar;\uC000\u{1D528}reen;\u4138cy;\u4445cy;\u445Cpf;\uC000\u{1D55C}cr;\uC000\u{1D4C0}\u0B80ABEHabcdefghjlmnoprstuv\u2470\u2481\u2486\u248D\u2491\u250E\u253D\u255A\u2580\u264E\u265E\u2665\u2679\u267D\u269A\u26B2\u26D8\u275D\u2768\u278B\u27C0\u2801\u2812\u0180art\u2477\u247A\u247Cr\xF2\u09C6\xF2\u0395ail;\u691Barr;\u690E\u0100;g\u0994\u248B;\u6A8Bar;\u6962\u0963\u24A5\0\u24AA\0\u24B1\0\0\0\0\0\u24B5\u24BA\0\u24C6\u24C8\u24CD\0\u24F9ute;\u413Amptyv;\u69B4ra\xEE\u084Cbda;\u43BBg\u0180;dl\u088E\u24C1\u24C3;\u6991\xE5\u088E;\u6A85uo\u803B\xAB\u40ABr\u0400;bfhlpst\u0899\u24DE\u24E6\u24E9\u24EB\u24EE\u24F1\u24F5\u0100;f\u089D\u24E3s;\u691Fs;\u691D\xEB\u2252p;\u61ABl;\u6939im;\u6973l;\u61A2\u0180;ae\u24FF\u2500\u2504\u6AABil;\u6919\u0100;s\u2509\u250A\u6AAD;\uC000\u2AAD\uFE00\u0180abr\u2515\u2519\u251Drr;\u690Crk;\u6772\u0100ak\u2522\u252Cc\u0100ek\u2528\u252A;\u407B;\u405B\u0100es\u2531\u2533;\u698Bl\u0100du\u2539\u253B;\u698F;\u698D\u0200aeuy\u2546\u254B\u2556\u2558ron;\u413E\u0100di\u2550\u2554il;\u413C\xEC\u08B0\xE2\u2529;\u443B\u0200cqrs\u2563\u2566\u256D\u257Da;\u6936uo\u0100;r\u0E19\u1746\u0100du\u2572\u2577har;\u6967shar;\u694Bh;\u61B2\u0280;fgqs\u258B\u258C\u0989\u25F3\u25FF\u6264t\u0280ahlrt\u2598\u25A4\u25B7\u25C2\u25E8rrow\u0100;t\u0899\u25A1a\xE9\u24F6arpoon\u0100du\u25AF\u25B4own\xBB\u045Ap\xBB\u0966eftarrows;\u61C7ight\u0180ahs\u25CD\u25D6\u25DErrow\u0100;s\u08F4\u08A7arpoon\xF3\u0F98quigarro\xF7\u21F0hreetimes;\u62CB\u0180;qs\u258B\u0993\u25FAlan\xF4\u09AC\u0280;cdgs\u09AC\u260A\u260D\u261D\u2628c;\u6AA8ot\u0100;o\u2614\u2615\u6A7F\u0100;r\u261A\u261B\u6A81;\u6A83\u0100;e\u2622\u2625\uC000\u22DA\uFE00s;\u6A93\u0280adegs\u2633\u2639\u263D\u2649\u264Bppro\xF8\u24C6ot;\u62D6q\u0100gq\u2643\u2645\xF4\u0989gt\xF2\u248C\xF4\u099Bi\xED\u09B2\u0180ilr\u2655\u08E1\u265Asht;\u697C;\uC000\u{1D529}\u0100;E\u099C\u2663;\u6A91\u0161\u2669\u2676r\u0100du\u25B2\u266E\u0100;l\u0965\u2673;\u696Alk;\u6584cy;\u4459\u0280;acht\u0A48\u2688\u268B\u2691\u2696r\xF2\u25C1orne\xF2\u1D08ard;\u696Bri;\u65FA\u0100io\u269F\u26A4dot;\u4140ust\u0100;a\u26AC\u26AD\u63B0che\xBB\u26AD\u0200Eaes\u26BB\u26BD\u26C9\u26D4;\u6268p\u0100;p\u26C3\u26C4\u6A89rox\xBB\u26C4\u0100;q\u26CE\u26CF\u6A87\u0100;q\u26CE\u26BBim;\u62E6\u0400abnoptwz\u26E9\u26F4\u26F7\u271A\u272F\u2741\u2747\u2750\u0100nr\u26EE\u26F1g;\u67ECr;\u61FDr\xEB\u08C1g\u0180lmr\u26FF\u270D\u2714eft\u0100ar\u09E6\u2707ight\xE1\u09F2apsto;\u67FCight\xE1\u09FDparrow\u0100lr\u2725\u2729ef\xF4\u24EDight;\u61AC\u0180afl\u2736\u2739\u273Dr;\u6985;\uC000\u{1D55D}us;\u6A2Dimes;\u6A34\u0161\u274B\u274Fst;\u6217\xE1\u134E\u0180;ef\u2757\u2758\u1800\u65CAnge\xBB\u2758ar\u0100;l\u2764\u2765\u4028t;\u6993\u0280achmt\u2773\u2776\u277C\u2785\u2787r\xF2\u08A8orne\xF2\u1D8Car\u0100;d\u0F98\u2783;\u696D;\u600Eri;\u62BF\u0300achiqt\u2798\u279D\u0A40\u27A2\u27AE\u27BBquo;\u6039r;\uC000\u{1D4C1}m\u0180;eg\u09B2\u27AA\u27AC;\u6A8D;\u6A8F\u0100bu\u252A\u27B3o\u0100;r\u0E1F\u27B9;\u601Arok;\u4142\u8400<;cdhilqr\u082B\u27D2\u2639\u27DC\u27E0\u27E5\u27EA\u27F0\u0100ci\u27D7\u27D9;\u6AA6r;\u6A79re\xE5\u25F2mes;\u62C9arr;\u6976uest;\u6A7B\u0100Pi\u27F5\u27F9ar;\u6996\u0180;ef\u2800\u092D\u181B\u65C3r\u0100du\u2807\u280Dshar;\u694Ahar;\u6966\u0100en\u2817\u2821rtneqq;\uC000\u2268\uFE00\xC5\u281E\u0700Dacdefhilnopsu\u2840\u2845\u2882\u288E\u2893\u28A0\u28A5\u28A8\u28DA\u28E2\u28E4\u0A83\u28F3\u2902Dot;\u623A\u0200clpr\u284E\u2852\u2863\u287Dr\u803B\xAF\u40AF\u0100et\u2857\u2859;\u6642\u0100;e\u285E\u285F\u6720se\xBB\u285F\u0100;s\u103B\u2868to\u0200;dlu\u103B\u2873\u2877\u287Bow\xEE\u048Cef\xF4\u090F\xF0\u13D1ker;\u65AE\u0100oy\u2887\u288Cmma;\u6A29;\u443Cash;\u6014asuredangle\xBB\u1626r;\uC000\u{1D52A}o;\u6127\u0180cdn\u28AF\u28B4\u28C9ro\u803B\xB5\u40B5\u0200;acd\u1464\u28BD\u28C0\u28C4s\xF4\u16A7ir;\u6AF0ot\u80BB\xB7\u01B5us\u0180;bd\u28D2\u1903\u28D3\u6212\u0100;u\u1D3C\u28D8;\u6A2A\u0163\u28DE\u28E1p;\u6ADB\xF2\u2212\xF0\u0A81\u0100dp\u28E9\u28EEels;\u62A7f;\uC000\u{1D55E}\u0100ct\u28F8\u28FDr;\uC000\u{1D4C2}pos\xBB\u159D\u0180;lm\u2909\u290A\u290D\u43BCtimap;\u62B8\u0C00GLRVabcdefghijlmoprstuvw\u2942\u2953\u297E\u2989\u2998\u29DA\u29E9\u2A15\u2A1A\u2A58\u2A5D\u2A83\u2A95\u2AA4\u2AA8\u2B04\u2B07\u2B44\u2B7F\u2BAE\u2C34\u2C67\u2C7C\u2CE9\u0100gt\u2947\u294B;\uC000\u22D9\u0338\u0100;v\u2950\u0BCF\uC000\u226B\u20D2\u0180elt\u295A\u2972\u2976ft\u0100ar\u2961\u2967rrow;\u61CDightarrow;\u61CE;\uC000\u22D8\u0338\u0100;v\u297B\u0C47\uC000\u226A\u20D2ightarrow;\u61CF\u0100Dd\u298E\u2993ash;\u62AFash;\u62AE\u0280bcnpt\u29A3\u29A7\u29AC\u29B1\u29CCla\xBB\u02DEute;\u4144g;\uC000\u2220\u20D2\u0280;Eiop\u0D84\u29BC\u29C0\u29C5\u29C8;\uC000\u2A70\u0338d;\uC000\u224B\u0338s;\u4149ro\xF8\u0D84ur\u0100;a\u29D3\u29D4\u666El\u0100;s\u29D3\u0B38\u01F3\u29DF\0\u29E3p\u80BB\xA0\u0B37mp\u0100;e\u0BF9\u0C00\u0280aeouy\u29F4\u29FE\u2A03\u2A10\u2A13\u01F0\u29F9\0\u29FB;\u6A43on;\u4148dil;\u4146ng\u0100;d\u0D7E\u2A0Aot;\uC000\u2A6D\u0338p;\u6A42;\u443Dash;\u6013\u0380;Aadqsx\u0B92\u2A29\u2A2D\u2A3B\u2A41\u2A45\u2A50rr;\u61D7r\u0100hr\u2A33\u2A36k;\u6924\u0100;o\u13F2\u13F0ot;\uC000\u2250\u0338ui\xF6\u0B63\u0100ei\u2A4A\u2A4Ear;\u6928\xED\u0B98ist\u0100;s\u0BA0\u0B9Fr;\uC000\u{1D52B}\u0200Eest\u0BC5\u2A66\u2A79\u2A7C\u0180;qs\u0BBC\u2A6D\u0BE1\u0180;qs\u0BBC\u0BC5\u2A74lan\xF4\u0BE2i\xED\u0BEA\u0100;r\u0BB6\u2A81\xBB\u0BB7\u0180Aap\u2A8A\u2A8D\u2A91r\xF2\u2971rr;\u61AEar;\u6AF2\u0180;sv\u0F8D\u2A9C\u0F8C\u0100;d\u2AA1\u2AA2\u62FC;\u62FAcy;\u445A\u0380AEadest\u2AB7\u2ABA\u2ABE\u2AC2\u2AC5\u2AF6\u2AF9r\xF2\u2966;\uC000\u2266\u0338rr;\u619Ar;\u6025\u0200;fqs\u0C3B\u2ACE\u2AE3\u2AEFt\u0100ar\u2AD4\u2AD9rro\xF7\u2AC1ightarro\xF7\u2A90\u0180;qs\u0C3B\u2ABA\u2AEAlan\xF4\u0C55\u0100;s\u0C55\u2AF4\xBB\u0C36i\xED\u0C5D\u0100;r\u0C35\u2AFEi\u0100;e\u0C1A\u0C25i\xE4\u0D90\u0100pt\u2B0C\u2B11f;\uC000\u{1D55F}\u8180\xAC;in\u2B19\u2B1A\u2B36\u40ACn\u0200;Edv\u0B89\u2B24\u2B28\u2B2E;\uC000\u22F9\u0338ot;\uC000\u22F5\u0338\u01E1\u0B89\u2B33\u2B35;\u62F7;\u62F6i\u0100;v\u0CB8\u2B3C\u01E1\u0CB8\u2B41\u2B43;\u62FE;\u62FD\u0180aor\u2B4B\u2B63\u2B69r\u0200;ast\u0B7B\u2B55\u2B5A\u2B5Flle\xEC\u0B7Bl;\uC000\u2AFD\u20E5;\uC000\u2202\u0338lint;\u6A14\u0180;ce\u0C92\u2B70\u2B73u\xE5\u0CA5\u0100;c\u0C98\u2B78\u0100;e\u0C92\u2B7D\xF1\u0C98\u0200Aait\u2B88\u2B8B\u2B9D\u2BA7r\xF2\u2988rr\u0180;cw\u2B94\u2B95\u2B99\u619B;\uC000\u2933\u0338;\uC000\u219D\u0338ghtarrow\xBB\u2B95ri\u0100;e\u0CCB\u0CD6\u0380chimpqu\u2BBD\u2BCD\u2BD9\u2B04\u0B78\u2BE4\u2BEF\u0200;cer\u0D32\u2BC6\u0D37\u2BC9u\xE5\u0D45;\uC000\u{1D4C3}ort\u026D\u2B05\0\0\u2BD6ar\xE1\u2B56m\u0100;e\u0D6E\u2BDF\u0100;q\u0D74\u0D73su\u0100bp\u2BEB\u2BED\xE5\u0CF8\xE5\u0D0B\u0180bcp\u2BF6\u2C11\u2C19\u0200;Ees\u2BFF\u2C00\u0D22\u2C04\u6284;\uC000\u2AC5\u0338et\u0100;e\u0D1B\u2C0Bq\u0100;q\u0D23\u2C00c\u0100;e\u0D32\u2C17\xF1\u0D38\u0200;Ees\u2C22\u2C23\u0D5F\u2C27\u6285;\uC000\u2AC6\u0338et\u0100;e\u0D58\u2C2Eq\u0100;q\u0D60\u2C23\u0200gilr\u2C3D\u2C3F\u2C45\u2C47\xEC\u0BD7lde\u803B\xF1\u40F1\xE7\u0C43iangle\u0100lr\u2C52\u2C5Ceft\u0100;e\u0C1A\u2C5A\xF1\u0C26ight\u0100;e\u0CCB\u2C65\xF1\u0CD7\u0100;m\u2C6C\u2C6D\u43BD\u0180;es\u2C74\u2C75\u2C79\u4023ro;\u6116p;\u6007\u0480DHadgilrs\u2C8F\u2C94\u2C99\u2C9E\u2CA3\u2CB0\u2CB6\u2CD3\u2CE3ash;\u62ADarr;\u6904p;\uC000\u224D\u20D2ash;\u62AC\u0100et\u2CA8\u2CAC;\uC000\u2265\u20D2;\uC000>\u20D2nfin;\u69DE\u0180Aet\u2CBD\u2CC1\u2CC5rr;\u6902;\uC000\u2264\u20D2\u0100;r\u2CCA\u2CCD\uC000<\u20D2ie;\uC000\u22B4\u20D2\u0100At\u2CD8\u2CDCrr;\u6903rie;\uC000\u22B5\u20D2im;\uC000\u223C\u20D2\u0180Aan\u2CF0\u2CF4\u2D02rr;\u61D6r\u0100hr\u2CFA\u2CFDk;\u6923\u0100;o\u13E7\u13E5ear;\u6927\u1253\u1A95\0\0\0\0\0\0\0\0\0\0\0\0\0\u2D2D\0\u2D38\u2D48\u2D60\u2D65\u2D72\u2D84\u1B07\0\0\u2D8D\u2DAB\0\u2DC8\u2DCE\0\u2DDC\u2E19\u2E2B\u2E3E\u2E43\u0100cs\u2D31\u1A97ute\u803B\xF3\u40F3\u0100iy\u2D3C\u2D45r\u0100;c\u1A9E\u2D42\u803B\xF4\u40F4;\u443E\u0280abios\u1AA0\u2D52\u2D57\u01C8\u2D5Alac;\u4151v;\u6A38old;\u69BClig;\u4153\u0100cr\u2D69\u2D6Dir;\u69BF;\uC000\u{1D52C}\u036F\u2D79\0\0\u2D7C\0\u2D82n;\u42DBave\u803B\xF2\u40F2;\u69C1\u0100bm\u2D88\u0DF4ar;\u69B5\u0200acit\u2D95\u2D98\u2DA5\u2DA8r\xF2\u1A80\u0100ir\u2D9D\u2DA0r;\u69BEoss;\u69BBn\xE5\u0E52;\u69C0\u0180aei\u2DB1\u2DB5\u2DB9cr;\u414Dga;\u43C9\u0180cdn\u2DC0\u2DC5\u01CDron;\u43BF;\u69B6pf;\uC000\u{1D560}\u0180ael\u2DD4\u2DD7\u01D2r;\u69B7rp;\u69B9\u0380;adiosv\u2DEA\u2DEB\u2DEE\u2E08\u2E0D\u2E10\u2E16\u6228r\xF2\u1A86\u0200;efm\u2DF7\u2DF8\u2E02\u2E05\u6A5Dr\u0100;o\u2DFE\u2DFF\u6134f\xBB\u2DFF\u803B\xAA\u40AA\u803B\xBA\u40BAgof;\u62B6r;\u6A56lope;\u6A57;\u6A5B\u0180clo\u2E1F\u2E21\u2E27\xF2\u2E01ash\u803B\xF8\u40F8l;\u6298i\u016C\u2E2F\u2E34de\u803B\xF5\u40F5es\u0100;a\u01DB\u2E3As;\u6A36ml\u803B\xF6\u40F6bar;\u633D\u0AE1\u2E5E\0\u2E7D\0\u2E80\u2E9D\0\u2EA2\u2EB9\0\0\u2ECB\u0E9C\0\u2F13\0\0\u2F2B\u2FBC\0\u2FC8r\u0200;ast\u0403\u2E67\u2E72\u0E85\u8100\xB6;l\u2E6D\u2E6E\u40B6le\xEC\u0403\u0269\u2E78\0\0\u2E7Bm;\u6AF3;\u6AFDy;\u443Fr\u0280cimpt\u2E8B\u2E8F\u2E93\u1865\u2E97nt;\u4025od;\u402Eil;\u6030enk;\u6031r;\uC000\u{1D52D}\u0180imo\u2EA8\u2EB0\u2EB4\u0100;v\u2EAD\u2EAE\u43C6;\u43D5ma\xF4\u0A76ne;\u660E\u0180;tv\u2EBF\u2EC0\u2EC8\u43C0chfork\xBB\u1FFD;\u43D6\u0100au\u2ECF\u2EDFn\u0100ck\u2ED5\u2EDDk\u0100;h\u21F4\u2EDB;\u610E\xF6\u21F4s\u0480;abcdemst\u2EF3\u2EF4\u1908\u2EF9\u2EFD\u2F04\u2F06\u2F0A\u2F0E\u402Bcir;\u6A23ir;\u6A22\u0100ou\u1D40\u2F02;\u6A25;\u6A72n\u80BB\xB1\u0E9Dim;\u6A26wo;\u6A27\u0180ipu\u2F19\u2F20\u2F25ntint;\u6A15f;\uC000\u{1D561}nd\u803B\xA3\u40A3\u0500;Eaceinosu\u0EC8\u2F3F\u2F41\u2F44\u2F47\u2F81\u2F89\u2F92\u2F7E\u2FB6;\u6AB3p;\u6AB7u\xE5\u0ED9\u0100;c\u0ECE\u2F4C\u0300;acens\u0EC8\u2F59\u2F5F\u2F66\u2F68\u2F7Eppro\xF8\u2F43urlye\xF1\u0ED9\xF1\u0ECE\u0180aes\u2F6F\u2F76\u2F7Approx;\u6AB9qq;\u6AB5im;\u62E8i\xED\u0EDFme\u0100;s\u2F88\u0EAE\u6032\u0180Eas\u2F78\u2F90\u2F7A\xF0\u2F75\u0180dfp\u0EEC\u2F99\u2FAF\u0180als\u2FA0\u2FA5\u2FAAlar;\u632Eine;\u6312urf;\u6313\u0100;t\u0EFB\u2FB4\xEF\u0EFBrel;\u62B0\u0100ci\u2FC0\u2FC5r;\uC000\u{1D4C5};\u43C8ncsp;\u6008\u0300fiopsu\u2FDA\u22E2\u2FDF\u2FE5\u2FEB\u2FF1r;\uC000\u{1D52E}pf;\uC000\u{1D562}rime;\u6057cr;\uC000\u{1D4C6}\u0180aeo\u2FF8\u3009\u3013t\u0100ei\u2FFE\u3005rnion\xF3\u06B0nt;\u6A16st\u0100;e\u3010\u3011\u403F\xF1\u1F19\xF4\u0F14\u0A80ABHabcdefhilmnoprstux\u3040\u3051\u3055\u3059\u30E0\u310E\u312B\u3147\u3162\u3172\u318E\u3206\u3215\u3224\u3229\u3258\u326E\u3272\u3290\u32B0\u32B7\u0180art\u3047\u304A\u304Cr\xF2\u10B3\xF2\u03DDail;\u691Car\xF2\u1C65ar;\u6964\u0380cdenqrt\u3068\u3075\u3078\u307F\u308F\u3094\u30CC\u0100eu\u306D\u3071;\uC000\u223D\u0331te;\u4155i\xE3\u116Emptyv;\u69B3g\u0200;del\u0FD1\u3089\u308B\u308D;\u6992;\u69A5\xE5\u0FD1uo\u803B\xBB\u40BBr\u0580;abcfhlpstw\u0FDC\u30AC\u30AF\u30B7\u30B9\u30BC\u30BE\u30C0\u30C3\u30C7\u30CAp;\u6975\u0100;f\u0FE0\u30B4s;\u6920;\u6933s;\u691E\xEB\u225D\xF0\u272El;\u6945im;\u6974l;\u61A3;\u619D\u0100ai\u30D1\u30D5il;\u691Ao\u0100;n\u30DB\u30DC\u6236al\xF3\u0F1E\u0180abr\u30E7\u30EA\u30EEr\xF2\u17E5rk;\u6773\u0100ak\u30F3\u30FDc\u0100ek\u30F9\u30FB;\u407D;\u405D\u0100es\u3102\u3104;\u698Cl\u0100du\u310A\u310C;\u698E;\u6990\u0200aeuy\u3117\u311C\u3127\u3129ron;\u4159\u0100di\u3121\u3125il;\u4157\xEC\u0FF2\xE2\u30FA;\u4440\u0200clqs\u3134\u3137\u313D\u3144a;\u6937dhar;\u6969uo\u0100;r\u020E\u020Dh;\u61B3\u0180acg\u314E\u315F\u0F44l\u0200;ips\u0F78\u3158\u315B\u109Cn\xE5\u10BBar\xF4\u0FA9t;\u65AD\u0180ilr\u3169\u1023\u316Esht;\u697D;\uC000\u{1D52F}\u0100ao\u3177\u3186r\u0100du\u317D\u317F\xBB\u047B\u0100;l\u1091\u3184;\u696C\u0100;v\u318B\u318C\u43C1;\u43F1\u0180gns\u3195\u31F9\u31FCht\u0300ahlrst\u31A4\u31B0\u31C2\u31D8\u31E4\u31EErrow\u0100;t\u0FDC\u31ADa\xE9\u30C8arpoon\u0100du\u31BB\u31BFow\xEE\u317Ep\xBB\u1092eft\u0100ah\u31CA\u31D0rrow\xF3\u0FEAarpoon\xF3\u0551ightarrows;\u61C9quigarro\xF7\u30CBhreetimes;\u62CCg;\u42DAingdotse\xF1\u1F32\u0180ahm\u320D\u3210\u3213r\xF2\u0FEAa\xF2\u0551;\u600Foust\u0100;a\u321E\u321F\u63B1che\xBB\u321Fmid;\u6AEE\u0200abpt\u3232\u323D\u3240\u3252\u0100nr\u3237\u323Ag;\u67EDr;\u61FEr\xEB\u1003\u0180afl\u3247\u324A\u324Er;\u6986;\uC000\u{1D563}us;\u6A2Eimes;\u6A35\u0100ap\u325D\u3267r\u0100;g\u3263\u3264\u4029t;\u6994olint;\u6A12ar\xF2\u31E3\u0200achq\u327B\u3280\u10BC\u3285quo;\u603Ar;\uC000\u{1D4C7}\u0100bu\u30FB\u328Ao\u0100;r\u0214\u0213\u0180hir\u3297\u329B\u32A0re\xE5\u31F8mes;\u62CAi\u0200;efl\u32AA\u1059\u1821\u32AB\u65B9tri;\u69CEluhar;\u6968;\u611E\u0D61\u32D5\u32DB\u32DF\u332C\u3338\u3371\0\u337A\u33A4\0\0\u33EC\u33F0\0\u3428\u3448\u345A\u34AD\u34B1\u34CA\u34F1\0\u3616\0\0\u3633cute;\u415Bqu\xEF\u27BA\u0500;Eaceinpsy\u11ED\u32F3\u32F5\u32FF\u3302\u330B\u330F\u331F\u3326\u3329;\u6AB4\u01F0\u32FA\0\u32FC;\u6AB8on;\u4161u\xE5\u11FE\u0100;d\u11F3\u3307il;\u415Frc;\u415D\u0180Eas\u3316\u3318\u331B;\u6AB6p;\u6ABAim;\u62E9olint;\u6A13i\xED\u1204;\u4441ot\u0180;be\u3334\u1D47\u3335\u62C5;\u6A66\u0380Aacmstx\u3346\u334A\u3357\u335B\u335E\u3363\u336Drr;\u61D8r\u0100hr\u3350\u3352\xEB\u2228\u0100;o\u0A36\u0A34t\u803B\xA7\u40A7i;\u403Bwar;\u6929m\u0100in\u3369\xF0nu\xF3\xF1t;\u6736r\u0100;o\u3376\u2055\uC000\u{1D530}\u0200acoy\u3382\u3386\u3391\u33A0rp;\u666F\u0100hy\u338B\u338Fcy;\u4449;\u4448rt\u026D\u3399\0\0\u339Ci\xE4\u1464ara\xEC\u2E6F\u803B\xAD\u40AD\u0100gm\u33A8\u33B4ma\u0180;fv\u33B1\u33B2\u33B2\u43C3;\u43C2\u0400;deglnpr\u12AB\u33C5\u33C9\u33CE\u33D6\u33DE\u33E1\u33E6ot;\u6A6A\u0100;q\u12B1\u12B0\u0100;E\u33D3\u33D4\u6A9E;\u6AA0\u0100;E\u33DB\u33DC\u6A9D;\u6A9Fe;\u6246lus;\u6A24arr;\u6972ar\xF2\u113D\u0200aeit\u33F8\u3408\u340F\u3417\u0100ls\u33FD\u3404lsetm\xE9\u336Ahp;\u6A33parsl;\u69E4\u0100dl\u1463\u3414e;\u6323\u0100;e\u341C\u341D\u6AAA\u0100;s\u3422\u3423\u6AAC;\uC000\u2AAC\uFE00\u0180flp\u342E\u3433\u3442tcy;\u444C\u0100;b\u3438\u3439\u402F\u0100;a\u343E\u343F\u69C4r;\u633Ff;\uC000\u{1D564}a\u0100dr\u344D\u0402es\u0100;u\u3454\u3455\u6660it\xBB\u3455\u0180csu\u3460\u3479\u349F\u0100au\u3465\u346Fp\u0100;s\u1188\u346B;\uC000\u2293\uFE00p\u0100;s\u11B4\u3475;\uC000\u2294\uFE00u\u0100bp\u347F\u348F\u0180;es\u1197\u119C\u3486et\u0100;e\u1197\u348D\xF1\u119D\u0180;es\u11A8\u11AD\u3496et\u0100;e\u11A8\u349D\xF1\u11AE\u0180;af\u117B\u34A6\u05B0r\u0165\u34AB\u05B1\xBB\u117Car\xF2\u1148\u0200cemt\u34B9\u34BE\u34C2\u34C5r;\uC000\u{1D4C8}tm\xEE\xF1i\xEC\u3415ar\xE6\u11BE\u0100ar\u34CE\u34D5r\u0100;f\u34D4\u17BF\u6606\u0100an\u34DA\u34EDight\u0100ep\u34E3\u34EApsilo\xEE\u1EE0h\xE9\u2EAFs\xBB\u2852\u0280bcmnp\u34FB\u355E\u1209\u358B\u358E\u0480;Edemnprs\u350E\u350F\u3511\u3515\u351E\u3523\u352C\u3531\u3536\u6282;\u6AC5ot;\u6ABD\u0100;d\u11DA\u351Aot;\u6AC3ult;\u6AC1\u0100Ee\u3528\u352A;\u6ACB;\u628Alus;\u6ABFarr;\u6979\u0180eiu\u353D\u3552\u3555t\u0180;en\u350E\u3545\u354Bq\u0100;q\u11DA\u350Feq\u0100;q\u352B\u3528m;\u6AC7\u0100bp\u355A\u355C;\u6AD5;\u6AD3c\u0300;acens\u11ED\u356C\u3572\u3579\u357B\u3326ppro\xF8\u32FAurlye\xF1\u11FE\xF1\u11F3\u0180aes\u3582\u3588\u331Bppro\xF8\u331Aq\xF1\u3317g;\u666A\u0680123;Edehlmnps\u35A9\u35AC\u35AF\u121C\u35B2\u35B4\u35C0\u35C9\u35D5\u35DA\u35DF\u35E8\u35ED\u803B\xB9\u40B9\u803B\xB2\u40B2\u803B\xB3\u40B3;\u6AC6\u0100os\u35B9\u35BCt;\u6ABEub;\u6AD8\u0100;d\u1222\u35C5ot;\u6AC4s\u0100ou\u35CF\u35D2l;\u67C9b;\u6AD7arr;\u697Bult;\u6AC2\u0100Ee\u35E4\u35E6;\u6ACC;\u628Blus;\u6AC0\u0180eiu\u35F4\u3609\u360Ct\u0180;en\u121C\u35FC\u3602q\u0100;q\u1222\u35B2eq\u0100;q\u35E7\u35E4m;\u6AC8\u0100bp\u3611\u3613;\u6AD4;\u6AD6\u0180Aan\u361C\u3620\u362Drr;\u61D9r\u0100hr\u3626\u3628\xEB\u222E\u0100;o\u0A2B\u0A29war;\u692Alig\u803B\xDF\u40DF\u0BE1\u3651\u365D\u3660\u12CE\u3673\u3679\0\u367E\u36C2\0\0\0\0\0\u36DB\u3703\0\u3709\u376C\0\0\0\u3787\u0272\u3656\0\0\u365Bget;\u6316;\u43C4r\xEB\u0E5F\u0180aey\u3666\u366B\u3670ron;\u4165dil;\u4163;\u4442lrec;\u6315r;\uC000\u{1D531}\u0200eiko\u3686\u369D\u36B5\u36BC\u01F2\u368B\0\u3691e\u01004f\u1284\u1281a\u0180;sv\u3698\u3699\u369B\u43B8ym;\u43D1\u0100cn\u36A2\u36B2k\u0100as\u36A8\u36AEppro\xF8\u12C1im\xBB\u12ACs\xF0\u129E\u0100as\u36BA\u36AE\xF0\u12C1rn\u803B\xFE\u40FE\u01EC\u031F\u36C6\u22E7es\u8180\xD7;bd\u36CF\u36D0\u36D8\u40D7\u0100;a\u190F\u36D5r;\u6A31;\u6A30\u0180eps\u36E1\u36E3\u3700\xE1\u2A4D\u0200;bcf\u0486\u36EC\u36F0\u36F4ot;\u6336ir;\u6AF1\u0100;o\u36F9\u36FC\uC000\u{1D565}rk;\u6ADA\xE1\u3362rime;\u6034\u0180aip\u370F\u3712\u3764d\xE5\u1248\u0380adempst\u3721\u374D\u3740\u3751\u3757\u375C\u375Fngle\u0280;dlqr\u3730\u3731\u3736\u3740\u3742\u65B5own\xBB\u1DBBeft\u0100;e\u2800\u373E\xF1\u092E;\u625Cight\u0100;e\u32AA\u374B\xF1\u105Aot;\u65ECinus;\u6A3Alus;\u6A39b;\u69CDime;\u6A3Bezium;\u63E2\u0180cht\u3772\u377D\u3781\u0100ry\u3777\u377B;\uC000\u{1D4C9};\u4446cy;\u445Brok;\u4167\u0100io\u378B\u378Ex\xF4\u1777head\u0100lr\u3797\u37A0eftarro\xF7\u084Fightarrow\xBB\u0F5D\u0900AHabcdfghlmoprstuw\u37D0\u37D3\u37D7\u37E4\u37F0\u37FC\u380E\u381C\u3823\u3834\u3851\u385D\u386B\u38A9\u38CC\u38D2\u38EA\u38F6r\xF2\u03EDar;\u6963\u0100cr\u37DC\u37E2ute\u803B\xFA\u40FA\xF2\u1150r\u01E3\u37EA\0\u37EDy;\u445Eve;\u416D\u0100iy\u37F5\u37FArc\u803B\xFB\u40FB;\u4443\u0180abh\u3803\u3806\u380Br\xF2\u13ADlac;\u4171a\xF2\u13C3\u0100ir\u3813\u3818sht;\u697E;\uC000\u{1D532}rave\u803B\xF9\u40F9\u0161\u3827\u3831r\u0100lr\u382C\u382E\xBB\u0957\xBB\u1083lk;\u6580\u0100ct\u3839\u384D\u026F\u383F\0\0\u384Arn\u0100;e\u3845\u3846\u631Cr\xBB\u3846op;\u630Fri;\u65F8\u0100al\u3856\u385Acr;\u416B\u80BB\xA8\u0349\u0100gp\u3862\u3866on;\u4173f;\uC000\u{1D566}\u0300adhlsu\u114B\u3878\u387D\u1372\u3891\u38A0own\xE1\u13B3arpoon\u0100lr\u3888\u388Cef\xF4\u382Digh\xF4\u382Fi\u0180;hl\u3899\u389A\u389C\u43C5\xBB\u13FAon\xBB\u389Aparrows;\u61C8\u0180cit\u38B0\u38C4\u38C8\u026F\u38B6\0\0\u38C1rn\u0100;e\u38BC\u38BD\u631Dr\xBB\u38BDop;\u630Eng;\u416Fri;\u65F9cr;\uC000\u{1D4CA}\u0180dir\u38D9\u38DD\u38E2ot;\u62F0lde;\u4169i\u0100;f\u3730\u38E8\xBB\u1813\u0100am\u38EF\u38F2r\xF2\u38A8l\u803B\xFC\u40FCangle;\u69A7\u0780ABDacdeflnoprsz\u391C\u391F\u3929\u392D\u39B5\u39B8\u39BD\u39DF\u39E4\u39E8\u39F3\u39F9\u39FD\u3A01\u3A20r\xF2\u03F7ar\u0100;v\u3926\u3927\u6AE8;\u6AE9as\xE8\u03E1\u0100nr\u3932\u3937grt;\u699C\u0380eknprst\u34E3\u3946\u394B\u3952\u395D\u3964\u3996app\xE1\u2415othin\xE7\u1E96\u0180hir\u34EB\u2EC8\u3959op\xF4\u2FB5\u0100;h\u13B7\u3962\xEF\u318D\u0100iu\u3969\u396Dgm\xE1\u33B3\u0100bp\u3972\u3984setneq\u0100;q\u397D\u3980\uC000\u228A\uFE00;\uC000\u2ACB\uFE00setneq\u0100;q\u398F\u3992\uC000\u228B\uFE00;\uC000\u2ACC\uFE00\u0100hr\u399B\u399Fet\xE1\u369Ciangle\u0100lr\u39AA\u39AFeft\xBB\u0925ight\xBB\u1051y;\u4432ash\xBB\u1036\u0180elr\u39C4\u39D2\u39D7\u0180;be\u2DEA\u39CB\u39CFar;\u62BBq;\u625Alip;\u62EE\u0100bt\u39DC\u1468a\xF2\u1469r;\uC000\u{1D533}tr\xE9\u39AEsu\u0100bp\u39EF\u39F1\xBB\u0D1C\xBB\u0D59pf;\uC000\u{1D567}ro\xF0\u0EFBtr\xE9\u39B4\u0100cu\u3A06\u3A0Br;\uC000\u{1D4CB}\u0100bp\u3A10\u3A18n\u0100Ee\u3980\u3A16\xBB\u397En\u0100Ee\u3992\u3A1E\xBB\u3990igzag;\u699A\u0380cefoprs\u3A36\u3A3B\u3A56\u3A5B\u3A54\u3A61\u3A6Airc;\u4175\u0100di\u3A40\u3A51\u0100bg\u3A45\u3A49ar;\u6A5Fe\u0100;q\u15FA\u3A4F;\u6259erp;\u6118r;\uC000\u{1D534}pf;\uC000\u{1D568}\u0100;e\u1479\u3A66at\xE8\u1479cr;\uC000\u{1D4CC}\u0AE3\u178E\u3A87\0\u3A8B\0\u3A90\u3A9B\0\0\u3A9D\u3AA8\u3AAB\u3AAF\0\0\u3AC3\u3ACE\0\u3AD8\u17DC\u17DFtr\xE9\u17D1r;\uC000\u{1D535}\u0100Aa\u3A94\u3A97r\xF2\u03C3r\xF2\u09F6;\u43BE\u0100Aa\u3AA1\u3AA4r\xF2\u03B8r\xF2\u09EBa\xF0\u2713is;\u62FB\u0180dpt\u17A4\u3AB5\u3ABE\u0100fl\u3ABA\u17A9;\uC000\u{1D569}im\xE5\u17B2\u0100Aa\u3AC7\u3ACAr\xF2\u03CEr\xF2\u0A01\u0100cq\u3AD2\u17B8r;\uC000\u{1D4CD}\u0100pt\u17D6\u3ADCr\xE9\u17D4\u0400acefiosu\u3AF0\u3AFD\u3B08\u3B0C\u3B11\u3B15\u3B1B\u3B21c\u0100uy\u3AF6\u3AFBte\u803B\xFD\u40FD;\u444F\u0100iy\u3B02\u3B06rc;\u4177;\u444Bn\u803B\xA5\u40A5r;\uC000\u{1D536}cy;\u4457pf;\uC000\u{1D56A}cr;\uC000\u{1D4CE}\u0100cm\u3B26\u3B29y;\u444El\u803B\xFF\u40FF\u0500acdefhiosw\u3B42\u3B48\u3B54\u3B58\u3B64\u3B69\u3B6D\u3B74\u3B7A\u3B80cute;\u417A\u0100ay\u3B4D\u3B52ron;\u417E;\u4437ot;\u417C\u0100et\u3B5D\u3B61tr\xE6\u155Fa;\u43B6r;\uC000\u{1D537}cy;\u4436grarr;\u61DDpf;\uC000\u{1D56B}cr;\uC000\u{1D4CF}\u0100jn\u3B85\u3B87;\u600Dj;\u600C'.split("").map((c) => c.charCodeAt(0))
  );

  // ../../node_modules/.pnpm/entities@6.0.1/node_modules/entities/dist/esm/decode-codepoint.js
  var _a;
  var decodeMap = /* @__PURE__ */ new Map([
    [0, 65533],
    // C1 Unicode control character reference replacements
    [128, 8364],
    [130, 8218],
    [131, 402],
    [132, 8222],
    [133, 8230],
    [134, 8224],
    [135, 8225],
    [136, 710],
    [137, 8240],
    [138, 352],
    [139, 8249],
    [140, 338],
    [142, 381],
    [145, 8216],
    [146, 8217],
    [147, 8220],
    [148, 8221],
    [149, 8226],
    [150, 8211],
    [151, 8212],
    [152, 732],
    [153, 8482],
    [154, 353],
    [155, 8250],
    [156, 339],
    [158, 382],
    [159, 376]
  ]);
  var fromCodePoint = (
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition, n/no-unsupported-features/es-builtins
    (_a = String.fromCodePoint) !== null && _a !== void 0 ? _a : function(codePoint) {
      let output = "";
      if (codePoint > 65535) {
        codePoint -= 65536;
        output += String.fromCharCode(codePoint >>> 10 & 1023 | 55296);
        codePoint = 56320 | codePoint & 1023;
      }
      output += String.fromCharCode(codePoint);
      return output;
    }
  );
  function replaceCodePoint(codePoint) {
    var _a2;
    if (codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111) {
      return 65533;
    }
    return (_a2 = decodeMap.get(codePoint)) !== null && _a2 !== void 0 ? _a2 : codePoint;
  }

  // ../../node_modules/.pnpm/entities@6.0.1/node_modules/entities/dist/esm/decode.js
  var CharCodes;
  (function(CharCodes2) {
    CharCodes2[CharCodes2["NUM"] = 35] = "NUM";
    CharCodes2[CharCodes2["SEMI"] = 59] = "SEMI";
    CharCodes2[CharCodes2["EQUALS"] = 61] = "EQUALS";
    CharCodes2[CharCodes2["ZERO"] = 48] = "ZERO";
    CharCodes2[CharCodes2["NINE"] = 57] = "NINE";
    CharCodes2[CharCodes2["LOWER_A"] = 97] = "LOWER_A";
    CharCodes2[CharCodes2["LOWER_F"] = 102] = "LOWER_F";
    CharCodes2[CharCodes2["LOWER_X"] = 120] = "LOWER_X";
    CharCodes2[CharCodes2["LOWER_Z"] = 122] = "LOWER_Z";
    CharCodes2[CharCodes2["UPPER_A"] = 65] = "UPPER_A";
    CharCodes2[CharCodes2["UPPER_F"] = 70] = "UPPER_F";
    CharCodes2[CharCodes2["UPPER_Z"] = 90] = "UPPER_Z";
  })(CharCodes || (CharCodes = {}));
  var TO_LOWER_BIT = 32;
  var BinTrieFlags;
  (function(BinTrieFlags2) {
    BinTrieFlags2[BinTrieFlags2["VALUE_LENGTH"] = 49152] = "VALUE_LENGTH";
    BinTrieFlags2[BinTrieFlags2["BRANCH_LENGTH"] = 16256] = "BRANCH_LENGTH";
    BinTrieFlags2[BinTrieFlags2["JUMP_TABLE"] = 127] = "JUMP_TABLE";
  })(BinTrieFlags || (BinTrieFlags = {}));
  function isNumber(code) {
    return code >= CharCodes.ZERO && code <= CharCodes.NINE;
  }
  function isHexadecimalCharacter(code) {
    return code >= CharCodes.UPPER_A && code <= CharCodes.UPPER_F || code >= CharCodes.LOWER_A && code <= CharCodes.LOWER_F;
  }
  function isAsciiAlphaNumeric(code) {
    return code >= CharCodes.UPPER_A && code <= CharCodes.UPPER_Z || code >= CharCodes.LOWER_A && code <= CharCodes.LOWER_Z || isNumber(code);
  }
  function isEntityInAttributeInvalidEnd(code) {
    return code === CharCodes.EQUALS || isAsciiAlphaNumeric(code);
  }
  var EntityDecoderState;
  (function(EntityDecoderState2) {
    EntityDecoderState2[EntityDecoderState2["EntityStart"] = 0] = "EntityStart";
    EntityDecoderState2[EntityDecoderState2["NumericStart"] = 1] = "NumericStart";
    EntityDecoderState2[EntityDecoderState2["NumericDecimal"] = 2] = "NumericDecimal";
    EntityDecoderState2[EntityDecoderState2["NumericHex"] = 3] = "NumericHex";
    EntityDecoderState2[EntityDecoderState2["NamedEntity"] = 4] = "NamedEntity";
  })(EntityDecoderState || (EntityDecoderState = {}));
  var DecodingMode;
  (function(DecodingMode2) {
    DecodingMode2[DecodingMode2["Legacy"] = 0] = "Legacy";
    DecodingMode2[DecodingMode2["Strict"] = 1] = "Strict";
    DecodingMode2[DecodingMode2["Attribute"] = 2] = "Attribute";
  })(DecodingMode || (DecodingMode = {}));
  var EntityDecoder = class {
    constructor(decodeTree, emitCodePoint, errors) {
      this.decodeTree = decodeTree;
      this.emitCodePoint = emitCodePoint;
      this.errors = errors;
      this.state = EntityDecoderState.EntityStart;
      this.consumed = 1;
      this.result = 0;
      this.treeIndex = 0;
      this.excess = 1;
      this.decodeMode = DecodingMode.Strict;
    }
    /** Resets the instance to make it reusable. */
    startEntity(decodeMode) {
      this.decodeMode = decodeMode;
      this.state = EntityDecoderState.EntityStart;
      this.result = 0;
      this.treeIndex = 0;
      this.excess = 1;
      this.consumed = 1;
    }
    /**
     * Write an entity to the decoder. This can be called multiple times with partial entities.
     * If the entity is incomplete, the decoder will return -1.
     *
     * Mirrors the implementation of `getDecoder`, but with the ability to stop decoding if the
     * entity is incomplete, and resume when the next string is written.
     *
     * @param input The string containing the entity (or a continuation of the entity).
     * @param offset The offset at which the entity begins. Should be 0 if this is not the first call.
     * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
     */
    write(input, offset) {
      switch (this.state) {
        case EntityDecoderState.EntityStart: {
          if (input.charCodeAt(offset) === CharCodes.NUM) {
            this.state = EntityDecoderState.NumericStart;
            this.consumed += 1;
            return this.stateNumericStart(input, offset + 1);
          }
          this.state = EntityDecoderState.NamedEntity;
          return this.stateNamedEntity(input, offset);
        }
        case EntityDecoderState.NumericStart: {
          return this.stateNumericStart(input, offset);
        }
        case EntityDecoderState.NumericDecimal: {
          return this.stateNumericDecimal(input, offset);
        }
        case EntityDecoderState.NumericHex: {
          return this.stateNumericHex(input, offset);
        }
        case EntityDecoderState.NamedEntity: {
          return this.stateNamedEntity(input, offset);
        }
      }
    }
    /**
     * Switches between the numeric decimal and hexadecimal states.
     *
     * Equivalent to the `Numeric character reference state` in the HTML spec.
     *
     * @param input The string containing the entity (or a continuation of the entity).
     * @param offset The current offset.
     * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
     */
    stateNumericStart(input, offset) {
      if (offset >= input.length) {
        return -1;
      }
      if ((input.charCodeAt(offset) | TO_LOWER_BIT) === CharCodes.LOWER_X) {
        this.state = EntityDecoderState.NumericHex;
        this.consumed += 1;
        return this.stateNumericHex(input, offset + 1);
      }
      this.state = EntityDecoderState.NumericDecimal;
      return this.stateNumericDecimal(input, offset);
    }
    addToNumericResult(input, start, end, base) {
      if (start !== end) {
        const digitCount = end - start;
        this.result = this.result * Math.pow(base, digitCount) + Number.parseInt(input.substr(start, digitCount), base);
        this.consumed += digitCount;
      }
    }
    /**
     * Parses a hexadecimal numeric entity.
     *
     * Equivalent to the `Hexademical character reference state` in the HTML spec.
     *
     * @param input The string containing the entity (or a continuation of the entity).
     * @param offset The current offset.
     * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
     */
    stateNumericHex(input, offset) {
      const startIndex = offset;
      while (offset < input.length) {
        const char = input.charCodeAt(offset);
        if (isNumber(char) || isHexadecimalCharacter(char)) {
          offset += 1;
        } else {
          this.addToNumericResult(input, startIndex, offset, 16);
          return this.emitNumericEntity(char, 3);
        }
      }
      this.addToNumericResult(input, startIndex, offset, 16);
      return -1;
    }
    /**
     * Parses a decimal numeric entity.
     *
     * Equivalent to the `Decimal character reference state` in the HTML spec.
     *
     * @param input The string containing the entity (or a continuation of the entity).
     * @param offset The current offset.
     * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
     */
    stateNumericDecimal(input, offset) {
      const startIndex = offset;
      while (offset < input.length) {
        const char = input.charCodeAt(offset);
        if (isNumber(char)) {
          offset += 1;
        } else {
          this.addToNumericResult(input, startIndex, offset, 10);
          return this.emitNumericEntity(char, 2);
        }
      }
      this.addToNumericResult(input, startIndex, offset, 10);
      return -1;
    }
    /**
     * Validate and emit a numeric entity.
     *
     * Implements the logic from the `Hexademical character reference start
     * state` and `Numeric character reference end state` in the HTML spec.
     *
     * @param lastCp The last code point of the entity. Used to see if the
     *               entity was terminated with a semicolon.
     * @param expectedLength The minimum number of characters that should be
     *                       consumed. Used to validate that at least one digit
     *                       was consumed.
     * @returns The number of characters that were consumed.
     */
    emitNumericEntity(lastCp, expectedLength) {
      var _a2;
      if (this.consumed <= expectedLength) {
        (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.absenceOfDigitsInNumericCharacterReference(this.consumed);
        return 0;
      }
      if (lastCp === CharCodes.SEMI) {
        this.consumed += 1;
      } else if (this.decodeMode === DecodingMode.Strict) {
        return 0;
      }
      this.emitCodePoint(replaceCodePoint(this.result), this.consumed);
      if (this.errors) {
        if (lastCp !== CharCodes.SEMI) {
          this.errors.missingSemicolonAfterCharacterReference();
        }
        this.errors.validateNumericCharacterReference(this.result);
      }
      return this.consumed;
    }
    /**
     * Parses a named entity.
     *
     * Equivalent to the `Named character reference state` in the HTML spec.
     *
     * @param input The string containing the entity (or a continuation of the entity).
     * @param offset The current offset.
     * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
     */
    stateNamedEntity(input, offset) {
      const { decodeTree } = this;
      let current = decodeTree[this.treeIndex];
      let valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14;
      for (; offset < input.length; offset++, this.excess++) {
        const char = input.charCodeAt(offset);
        this.treeIndex = determineBranch(decodeTree, current, this.treeIndex + Math.max(1, valueLength), char);
        if (this.treeIndex < 0) {
          return this.result === 0 || // If we are parsing an attribute
          this.decodeMode === DecodingMode.Attribute && // We shouldn't have consumed any characters after the entity,
          (valueLength === 0 || // And there should be no invalid characters.
          isEntityInAttributeInvalidEnd(char)) ? 0 : this.emitNotTerminatedNamedEntity();
        }
        current = decodeTree[this.treeIndex];
        valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14;
        if (valueLength !== 0) {
          if (char === CharCodes.SEMI) {
            return this.emitNamedEntityData(this.treeIndex, valueLength, this.consumed + this.excess);
          }
          if (this.decodeMode !== DecodingMode.Strict) {
            this.result = this.treeIndex;
            this.consumed += this.excess;
            this.excess = 0;
          }
        }
      }
      return -1;
    }
    /**
     * Emit a named entity that was not terminated with a semicolon.
     *
     * @returns The number of characters consumed.
     */
    emitNotTerminatedNamedEntity() {
      var _a2;
      const { result, decodeTree } = this;
      const valueLength = (decodeTree[result] & BinTrieFlags.VALUE_LENGTH) >> 14;
      this.emitNamedEntityData(result, valueLength, this.consumed);
      (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.missingSemicolonAfterCharacterReference();
      return this.consumed;
    }
    /**
     * Emit a named entity.
     *
     * @param result The index of the entity in the decode tree.
     * @param valueLength The number of bytes in the entity.
     * @param consumed The number of characters consumed.
     *
     * @returns The number of characters consumed.
     */
    emitNamedEntityData(result, valueLength, consumed) {
      const { decodeTree } = this;
      this.emitCodePoint(valueLength === 1 ? decodeTree[result] & ~BinTrieFlags.VALUE_LENGTH : decodeTree[result + 1], consumed);
      if (valueLength === 3) {
        this.emitCodePoint(decodeTree[result + 2], consumed);
      }
      return consumed;
    }
    /**
     * Signal to the parser that the end of the input was reached.
     *
     * Remaining data will be emitted and relevant errors will be produced.
     *
     * @returns The number of characters consumed.
     */
    end() {
      var _a2;
      switch (this.state) {
        case EntityDecoderState.NamedEntity: {
          return this.result !== 0 && (this.decodeMode !== DecodingMode.Attribute || this.result === this.treeIndex) ? this.emitNotTerminatedNamedEntity() : 0;
        }
        // Otherwise, emit a numeric entity if we have one.
        case EntityDecoderState.NumericDecimal: {
          return this.emitNumericEntity(0, 2);
        }
        case EntityDecoderState.NumericHex: {
          return this.emitNumericEntity(0, 3);
        }
        case EntityDecoderState.NumericStart: {
          (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.absenceOfDigitsInNumericCharacterReference(this.consumed);
          return 0;
        }
        case EntityDecoderState.EntityStart: {
          return 0;
        }
      }
    }
  };
  function getDecoder(decodeTree) {
    let returnValue = "";
    const decoder = new EntityDecoder(decodeTree, (data) => returnValue += fromCodePoint(data));
    return function decodeWithTrie(input, decodeMode) {
      let lastIndex = 0;
      let offset = 0;
      while ((offset = input.indexOf("&", offset)) >= 0) {
        returnValue += input.slice(lastIndex, offset);
        decoder.startEntity(decodeMode);
        const length = decoder.write(
          input,
          // Skip the "&"
          offset + 1
        );
        if (length < 0) {
          lastIndex = offset + decoder.end();
          break;
        }
        lastIndex = offset + length;
        offset = length === 0 ? lastIndex + 1 : lastIndex;
      }
      const result = returnValue + input.slice(lastIndex);
      returnValue = "";
      return result;
    };
  }
  function determineBranch(decodeTree, current, nodeIndex, char) {
    const branchCount = (current & BinTrieFlags.BRANCH_LENGTH) >> 7;
    const jumpOffset = current & BinTrieFlags.JUMP_TABLE;
    if (branchCount === 0) {
      return jumpOffset !== 0 && char === jumpOffset ? nodeIndex : -1;
    }
    if (jumpOffset) {
      const value = char - jumpOffset;
      return value < 0 || value >= branchCount ? -1 : decodeTree[nodeIndex + value] - 1;
    }
    let lo = nodeIndex;
    let hi = lo + branchCount - 1;
    while (lo <= hi) {
      const mid = lo + hi >>> 1;
      const midValue = decodeTree[mid];
      if (midValue < char) {
        lo = mid + 1;
      } else if (midValue > char) {
        hi = mid - 1;
      } else {
        return decodeTree[mid + branchCount];
      }
    }
    return -1;
  }
  var htmlDecoder = /* @__PURE__ */ getDecoder(htmlDecodeTree);
  function decodeHTMLStrict(htmlString) {
    return htmlDecoder(htmlString, DecodingMode.Strict);
  }

  // ../../node_modules/.pnpm/entities@6.0.1/node_modules/entities/dist/esm/escape.js
  var getCodePoint = (
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    String.prototype.codePointAt == null ? (c, index) => (c.charCodeAt(index) & 64512) === 55296 ? (c.charCodeAt(index) - 55296) * 1024 + c.charCodeAt(index + 1) - 56320 + 65536 : c.charCodeAt(index) : (
      // http://mathiasbynens.be/notes/javascript-encoding#surrogate-formulae
      (input, index) => input.codePointAt(index)
    )
  );

  // ../../node_modules/.pnpm/entities@6.0.1/node_modules/entities/dist/esm/index.js
  var EntityLevel;
  (function(EntityLevel2) {
    EntityLevel2[EntityLevel2["XML"] = 0] = "XML";
    EntityLevel2[EntityLevel2["HTML"] = 1] = "HTML";
  })(EntityLevel || (EntityLevel = {}));
  var EncodingMode;
  (function(EncodingMode2) {
    EncodingMode2[EncodingMode2["UTF8"] = 0] = "UTF8";
    EncodingMode2[EncodingMode2["ASCII"] = 1] = "ASCII";
    EncodingMode2[EncodingMode2["Extensive"] = 2] = "Extensive";
    EncodingMode2[EncodingMode2["Attribute"] = 3] = "Attribute";
    EncodingMode2[EncodingMode2["Text"] = 4] = "Text";
  })(EncodingMode || (EncodingMode = {}));

  // ../latex2js/src/lib/text.ts
  var Expressions = {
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
    footnote: /\\footnote\{[^}]*\}/g
  };
  function heading(tag, level, m, parser) {
    const starred = m[1] === "*";
    const title = m[2];
    const number = !starred && parser && typeof parser.sectionNumber === "function" ? parser.sectionNumber(level, m[0]) : null;
    const label = number === null || number === void 0 ? "" : '<span class="section-number">' + number + "</span> ";
    return "<" + tag + ">" + label + title + "</" + tag + ">";
  }
  function attribute(value, escapeHtml = false) {
    return escapeHtml ? value.replace(/["'<>\\]/g, (c) => "&#" + c.charCodeAt(0) + ";") : value;
  }
  function url(value, escapeHtml) {
    if (!escapeHtml) return value;
    const source = value.replace(/&(amp|lt|gt);/g, (entity) => decodeHTMLStrict(entity));
    const trimmed = decodeHTMLStrict(source).trim();
    if (/[\u0000-\u001f\u007f]/.test(trimmed)) return;
    if (/^[^/?#]*:/.test(trimmed) && !/^(?:https?|mailto|tel):/i.test(trimmed)) return;
    return attribute(trimmed.replace(/&/g, "&amp;"), true);
  }
  var Functions = {
    cite: function(m, contents) {
      m.forEach((match) => {
        var m2 = match.match(/\\cite\[(\d+)\]\{([^}]*)\}/);
        var m3 = location.pathname.match(/\/books\/(\d+)\//);
        var book_id = 0;
        if (m3) {
          book_id = parseInt(m3[1], 10);
        }
        contents = contents.replace(
          m2.input,
          () => '<a data-bypass="true" href="/references/' + book_id + "/" + attribute(m2[2], this?.escapeHtml) + '">[p' + m2[1] + "]</a>"
        );
      });
      return contents;
    },
    img: matchrepl(/\\img\{([^}]*)\}/, function(m) {
      const src = url(m[1], this?.escapeHtml);
      if (src === void 0) return m[0];
      return '<div class="latex2js-figure"><img src="' + src + '"></div>';
    }),
    youtube: matchrepl(/\\youtube\{([^}]*)\}/, function(m) {
      return '<div class="latex2js-figure"><iframe width="560" height="315" src="https://www.youtube.com/embed/' + attribute(m[1], this?.escapeHtml) + '" frameborder="0" allowfullscreen></iframe></div>';
    }),
    href: matchrepl(/\\href\{([^}]*)\}\{([^}]*)\}/, function(m) {
      const href = url(m[1], this?.escapeHtml);
      return href === void 0 ? m[2] : '<a href="' + href + '">' + m[2] + "</a>";
    }),
    set: matchrepl(/\\set\{([^}]*)\}/, function(m) {
      return "<i>" + m[1] + "</i>";
    }),
    euler: simplerepl(/Euler\^/, "exp"),
    emph: matchrepl(/\{([^}]*)\}/, function(m) {
      return "<i>" + m[1] + "</i>";
    }),
    bf: matchrepl(/\{*\\bf ([^}]*)\}/, function(m) {
      return "<b>" + m[1] + "</b>";
    }),
    rm: matchrepl(/\{*\\rm ([^}]*)\}/, function(m) {
      return '<span class="rm">' + m[1] + "</span>";
    }),
    sl: matchrepl(/\{*\\sl ([^}]*)\}/, function(m) {
      return "<i>" + m[1] + "</i>";
    }),
    it: matchrepl(/\{*\\it ([^}]*)\}/, function(m) {
      return "<i>" + m[1] + "</i>";
    }),
    tt: matchrepl(/\{*\\tt ([^}]*)\}/, function(m) {
      return '<span class="tt">' + m[1] + "</span>";
    }),
    ndash: simplerepl(/--/g, "&ndash;"),
    mdash: simplerepl(/---/g, "&mdash;"),
    openq: simplerepl(/``/g, "&ldquo;"),
    closeq: simplerepl(/''/g, "&rdquo;"),
    vspace: simplerepl(/\\vspace/g, "<br>"),
    TeX: simplerepl(/\\TeX\\|\\TeX/g, "$\\TeX$"),
    LaTeX: simplerepl(/\\LaTeX\\|\\LaTeX/g, "$\\LaTeX$"),
    textbf: matchrepl(/\\textbf\{([^}]*)\}/, function(m) {
      return "<b>" + m[1] + "</b>";
    }),
    textit: matchrepl(/\\textit\{([^}]*)\}/, function(m) {
      return "<i>" + m[1] + "</i>";
    }),
    texttt: matchrepl(/\\texttt\{([^}]*)\}/, function(m) {
      return '<span class="tt">' + m[1] + "</span>";
    }),
    textrm: matchrepl(/\\textrm\{([^}]*)\}/, function(m) {
      return '<span class="rm">' + m[1] + "</span>";
    }),
    textsc: matchrepl(/\\textsc\{([^}]*)\}/, function(m) {
      return '<span style="font-variant: small-caps;">' + m[1] + "</span>";
    }),
    underline: matchrepl(/\\underline\{([^}]*)\}/, function(m) {
      return "<u>" + m[1] + "</u>";
    }),
    overline: matchrepl(/\\overline\{([^}]*)\}/, function(m) {
      return '<span style="text-decoration: overline;">' + m[1] + "</span>";
    }),
    section: matchrepl(/\\section(\*?)\{([^}]*)\}/, function(m) {
      return heading("h2", "section", m, this);
    }),
    subsection: matchrepl(/\\subsection(\*?)\{([^}]*)\}/, function(m) {
      return heading("h3", "subsection", m, this);
    }),
    subsubsection: matchrepl(/\\subsubsection(\*?)\{([^}]*)\}/, function(m) {
      return heading("h4", "subsubsection", m, this);
    }),
    paragraph: matchrepl(/\\paragraph\{([^}]*)\}/, function(m) {
      return "<h5>" + m[1] + "</h5>";
    }),
    hspace: matchrepl(/\\hspace\{([^}]*)\}/, function(_m) {
      return "&nbsp; ";
    }),
    noindent: simplerepl(/\\noindent/g, ""),
    newpage: simplerepl(/\\newpage/g, "<br><br>"),
    hrule: simplerepl(/\\hrule/g, "<hr>"),
    rule: matchrepl(/\\rule\{([^}]*)\}\{([^}]*)\}/, function(m) {
      return '<span style="display:inline-block;width:' + attribute(m[1], this?.escapeHtml) + ";height:" + attribute(m[2], this?.escapeHtml) + ';background:currentColor;"></span>';
    }),
    textcolor: matchrepl(/\\textcolor\{([^}]*)\}\{([^}]*)\}/, function(m) {
      return '<span style="color:' + attribute(m[1], this?.escapeHtml) + ';">' + m[2] + "</span>";
    }),
    footnote: matchrepl(/\\footnote\{([^}]*)\}/, function(m) {
      return '<sup class="footnote">' + m[1] + "</sup>";
    })
  };
  var text_default = {
    Expressions,
    Functions
  };

  // ../latex2js/src/lib/headers.ts
  var Expressions2 = {
    bq: /\\begin\{quotation\}/,
    claim: /\\begin\{claim\*?\}/,
    corollary: /\\begin\{corollary\*?\}/,
    definition: /\\begin\{definition\*?\}/,
    lemma: /\\begin\{lemma\*?\}/,
    proposition: /\\begin\{proposition\*?\}/,
    axiom: /\\begin\{axiom\*?\}/,
    remark: /\\begin\{remark\*?\}/,
    note: /\\begin\{note\*?\}/,
    exercise: /\\begin\{exercise\*?\}/,
    question: /\\begin\{question\*?\}/,
    endclaim: /\\end\{claim\*?\}/,
    endcorollary: /\\end\{corollary\*?\}/,
    enddefinition: /\\end\{definition\*?\}/,
    endexample: /\\end\{example\*?\}/,
    endlemma: /\\end\{lemma\*?\}/,
    endproposition: /\\end\{proposition\*?\}/,
    endaxiom: /\\end\{axiom\*?\}/,
    endremark: /\\end\{remark\*?\}/,
    endnote: /\\end\{note\*?\}/,
    endexercise: /\\end\{exercise\*?\}/,
    endquestion: /\\end\{question\*?\}/,
    endproblem: /\\end\{problem\*?\}/,
    endsolution: /\\end\{solution\*?\}/,
    endtheorem: /\\end\{theorem\*?\}/,
    eq: /\\end\{quotation\}/,
    example: /\\begin\{example\*?\}/,
    problem: /\\begin\{problem\*?\}/,
    proof: /\\begin\{proof\}/,
    qed: /\\end\{proof\}/,
    solution: /\\begin\{solution\*?\}/,
    theorem: /\\begin\{theorem\*?\}/
  };
  function headed(title, name, parser, match) {
    const raw = Array.isArray(match) ? String(match[0] ?? "") : String(match ?? "");
    const number = parser && typeof parser.environmentNumber === "function" ? parser.environmentNumber(name, raw) : null;
    const label = number === null || number === void 0 ? "" : " " + number;
    return '<div class="theorem-env theorem-env--' + name + '"><h4 class="theorem-head">' + title + label + "</h4> ";
  }
  function closed() {
    return "</div>";
  }
  var Functions2 = {
    bq: () => '<blockquote class="quotation">',
    claim(m) {
      return headed("Claim", "claim", this, m);
    },
    corollary(m) {
      return headed("Corollary", "corollary", this, m);
    },
    definition(m) {
      return headed("Definition", "definition", this, m);
    },
    lemma(m) {
      return headed("Lemma", "lemma", this, m);
    },
    proposition(m) {
      return headed("Proposition", "proposition", this, m);
    },
    axiom(m) {
      return headed("Axiom", "axiom", this, m);
    },
    remark(m) {
      return headed("Remark", "remark", this, m);
    },
    note(m) {
      return headed("Note", "note", this, m);
    },
    exercise(m) {
      return headed("Exercise", "exercise", this, m);
    },
    question(m) {
      return headed("Question", "question", this, m);
    },
    endclaim: () => closed(),
    endcorollary: () => closed(),
    enddefinition: () => closed(),
    endexample: () => closed(),
    endlemma: () => closed(),
    endproposition: () => closed(),
    endaxiom: () => closed(),
    endremark: () => closed(),
    endnote: () => closed(),
    endexercise: () => closed(),
    endquestion: () => closed(),
    endproblem: () => closed(),
    endsolution: () => closed(),
    endtheorem: () => closed(),
    eq: () => "</blockquote>",
    example(m) {
      return headed("Example", "example", this, m);
    },
    problem(m) {
      return headed("Problem", "problem", this, m);
    },
    proof: () => '<div class="theorem-env theorem-env--proof"><h4 class="theorem-head">Proof</h4> ',
    // amsthm closes a proof with an open square. Emitted as a character rather
    // than as math: MathJax defines no \qed, so the previous `$\qed$` surfaced
    // an "Undefined control sequence" box at the end of every proof.
    qed: () => '<span class="qed">\u25A1</span></div>',
    solution(m) {
      return headed("Solution", "solution", this, m);
    },
    theorem(m) {
      return headed("Theorem", "theorem", this, m);
    }
  };
  var headers_default = {
    Expressions: Expressions2,
    Functions: Functions2
  };

  // ../settings/src/index.ts
  function normalizeDialect(value) {
    const v = String(value ?? "").trim().toLowerCase();
    if (v === "pstricks") return "pstricks";
    if (v === "latex2js" || v === "mathapedia") return "latex2js";
    return null;
  }
  var Expressions3 = {
    dialect: /^dialect$/,
    fillcolor: /^fillcolor$/,
    fillstyle: /^fillstyle$/,
    linecolor: /^linecolor$/,
    linestyle: /^linestyle$/,
    unit: /^unit/,
    runit: /^runit/,
    xunit: /^xunit/,
    yunit: /^yunit/
  };
  var Functions3 = {
    /**
     * Which language the document is written in.
     *
     * `pstricks` is the specification; `latex2js` (alias `mathapedia`) is this
     * project's superset — the interactive macros, infix plot bodies, natural-log
     * `log`, starred shapes honouring `fillcolor`. Declaring it is what makes the
     * extensions visible instead of indistinguishable from a bug.
     */
    dialect(o, v) {
      o.dialect = normalizeDialect(v);
    },
    fillcolor(o, v) {
      o.fillcolor = v;
    },
    fillstyle(o, v) {
      o.fillstyle = v;
    },
    linecolor(o, v) {
      o.linecolor = v;
    },
    linestyle(o, v) {
      o.linestyle = v;
    },
    unit(o, v) {
      const converted = convertUnits(v);
      o.unit = converted;
      o.runit = converted;
      o.xunit = converted;
      o.yunit = converted;
    },
    runit(o, v) {
      const converted = convertUnits(v);
      o.runit = converted;
    },
    xunit(o, v) {
      const converted = convertUnits(v);
      o.xunit = converted;
    },
    yunit(o, v) {
      const converted = convertUnits(v);
      o.yunit = converted;
    }
  };
  var src_default = {
    Expressions: Expressions3,
    Functions: Functions3
  };

  // ../pstricks/src/lib/pstricks.ts
  function radiusUnit(ctx) {
    const r = Number(ctx && ctx.runit);
    if (isFinite(r) && r > 0) return r;
    return Number(ctx && ctx.xunit);
  }
  function parseLinewidth(value) {
    const m = value.trim().match(/^([\d.]+)\s*(pt)?$/);
    if (!m) return 2;
    return Number(m[1]) * (m[2] ? 1.333 : 1);
  }
  function arcEndpoints(cx, cy, r, angleA, angleB) {
    const ox = cx === void 0 || cx === "" ? 0 : Number(cx);
    const oy = cy === void 0 || cy === "" ? 0 : Number(cy);
    const radius = Number(r);
    const at = (angle) => ({
      x: X.call(this, ox + radius * Math.cos(angle)),
      y: Y.call(this, oy + radius * Math.sin(angle))
    });
    return { A: at(angleA), B: at(angleB) };
  }
  var Expressions4 = {
    pspicture: /\\begin\{pspicture\}\(\s*(.*),(.*)\s*\)\(\s*(.*),(.*)\s*\)/,
    psframe: /\\psframe\*?(\[[^\]]*\])?\(\s*(.*),(.*)\s*\)\(\s*(.*),(.*)\s*\)/,
    psplot: /\\psplot\*?(\[[^\]]*\])?\{([^\}]*)\}\{([^\}]*)\}\{([^\}]*)\}/,
    psarc: new RegExp(
      "\\\\psarc\\*?" + RE.options + RE.type + RE.coords + RE.squiggle + RE.squiggle + RE.squiggle
    ),
    pscircle: /\\pscircle.*\(\s*(.*),(.*)\s*\)\{(.*)\}/,
    pspolygon: new RegExp("\\\\pspolygon\\*?" + RE.options + "(.*)"),
    psaxes: new RegExp(
      "\\\\psaxes\\*?" + RE.options + RE.type + RE.coords + RE.coordsOpt + RE.coordsOpt
    ),
    slider: new RegExp(
      "\\\\slider" + RE.options + RE.squiggle + RE.squiggle + RE.squiggle + RE.squiggle + RE.squiggle
    ),
    psline: new RegExp(
      "\\\\psline\\*?" + RE.options + RE.type + RE.coords + RE.coordsOpt + "((?:\\s*\\([^)]*\\))*)"
    ),
    userline: new RegExp(
      "\\\\userline" + RE.options + RE.type + RE.coords + RE.coords + RE.squiggleOpt + RE.squiggleOpt + RE.squiggleOpt + RE.squiggleOpt
    ),
    uservariable: new RegExp(
      "\\\\uservariable" + RE.options + RE.squiggle + RE.coords + RE.squiggle
    ),
    // The coordinates cannot contain a paren or the separating comma. They were
    // `(.*),(.*)`, which is greedy: on `\rput(1,-2){\pscircle(0,0){0.5}}` the x
    // capture ran to the comma inside the nested shape, so the placement read
    // its coordinates out of the contents.
    rput: /\\rput\(\s*([^,()]*),([^()]*?)\s*\)\s*\{([\s\S]*)\}/,
    psset: /\\psset\{(.*)\}/,
    psdots: new RegExp("\\\\psdots" + RE.options + "(.*)"),
    psgrid: new RegExp(
      "\\\\psgrid" + RE.options + RE.coordsOpt + RE.coordsOpt + RE.coordsOpt
    ),
    psellipse: /\\psellipse.*\(\s*(.*),(.*)\s*\)\(\s*(.*),(.*)\s*\)/,
    psbezier: /\\psbezier\*?(\[[^\]]*\])?\((.*),(.*)\)\((.*),(.*)\)\((.*),(.*)\)\((.*),(.*)\)/,
    pscurve: new RegExp("\\\\pscurve\\*?" + RE.options + RE.coords + "(.*)"),
    psecurve: new RegExp("\\\\psecurve\\*?" + RE.options + RE.coords + "(.*)"),
    psccurve: new RegExp("\\\\psccurve\\*?" + RE.options + RE.coords + "(.*)"),
    pswedge: /\\pswedge\*?(\[[^\]]*\])?\(\s*(.*),(.*)\s*\)\{(.*)\}\{(.*)\}\{(.*)\}/,
    pscustom: /\\pscustom\*?(\[[^\]]*\])?\{([\s\S]*)\}/,
    // The canonical \pscustom path vocabulary. Only meaningful inside one, and
    // inert elsewhere because psgraph has no renderer under these names.
    moveto: /\\moveto\(\s*([^,)]*),([^)]*)\s*\)/,
    lineto: /\\lineto\(\s*([^,)]*),([^)]*)\s*\)/,
    closepath: /\\closepath/,
    curveto: /\\curveto\(\s*([^,)]*),([^)]*)\s*\)\(\s*([^,)]*),([^)]*)\s*\)\(\s*([^,)]*),([^)]*)\s*\)/,
    multido: /\\multido\{([^}]*)\}\{([^}]*)\}\{([\s\S]*)\}/
  };
  var Functions4 = {
    slider(m) {
      var obj = {
        scalar: 1,
        min: Number(m[2]),
        max: Number(m[3]),
        variable: m[4],
        latex: m[5],
        value: Number(m[6])
      };
      this.variables = this.variables || {};
      this.variables[obj.variable] = obj.value;
      this.sliders = this.sliders || [];
      this.sliders.push(obj);
      if (m[1]) {
        Object.assign(obj, parseOptions(m[1]));
      }
      return obj;
    },
    pspicture(m) {
      var p = {
        x0: Number(m[1]),
        y0: Number(m[2]),
        x1: Number(m[3]),
        y1: Number(m[4])
      };
      var s = {
        w: p.x1 - p.x0,
        h: p.y1 - p.y0
      };
      Object.assign(this, p, s);
      return Object.assign(p, s);
    },
    psframe(m) {
      var obj = {
        x1: X.call(this, m[2]),
        y1: Y.call(this, m[3]),
        x2: X.call(this, m[4]),
        y2: Y.call(this, m[5]),
        linecolor: "black",
        linestyle: "solid",
        fillstyle: "none",
        fillcolor: "black",
        linewidth: 2,
        filled: /\\psframe\*/.test(m[0])
      };
      if (m[1]) Object.assign(obj, parseOptions(m[1]));
      return obj;
    },
    pscircle(m) {
      var obj = {
        cx: X.call(this, m[1]),
        cy: Y.call(this, m[2]),
        // A radius is a magnitude. PSTricks draws the same circle for a negative
        // one; SVG rejects it outright, so the shape vanished with a console error.
        r: Math.abs(radiusUnit(this) * Number(m[3])),
        linecolor: "black",
        linestyle: "solid",
        fillstyle: "none",
        fillcolor: "black",
        linewidth: 2,
        filled: /\\pscircle\*/.test(m[0])
      };
      var opts = m[0].match(/\[([^\]]*)\]/);
      if (opts) Object.assign(obj, parseOptions(opts[1]));
      return obj;
    },
    psaxes(m) {
      var obj = {
        dx: 1 * this.xunit,
        dy: 1 * this.yunit,
        arrows: [0, 0],
        dots: [0, 0],
        ticks: "all",
        labels: "all",
        showorigin: true
      };
      if (m[1]) {
        var options = parseOptions(m[1]);
        if (options.Dx) {
          obj.dx = Number(options.Dx) * this.xunit;
        }
        if (options.Dy) {
          obj.dy = Number(options.Dy) * this.yunit;
        }
        if (options.ticks) obj.ticks = options.ticks;
        if (options.labels) obj.labels = options.labels;
        if (options.arrowscale) obj.arrowscale = options.arrowscale;
        if (options.showorigin) obj.showorigin = options.showorigin !== "false";
      }
      var l = parseArrows(m[2]);
      obj.arrows = l.arrows;
      obj.dots = l.dots;
      if (m[1]) {
        const opts = parseOptions(m[1]);
        if (opts.arrows) {
          const fromOption = parseArrows(opts.arrows);
          obj.arrows = fromOption.arrows;
          obj.dots = fromOption.dots;
        }
      }
      if (m[5] && !m[8]) {
        obj.origin = [X.call(this, m[3]), Y.call(this, m[4])];
        obj.bottomLeft = [X.call(this, m[3]), Y.call(this, m[4])];
        obj.topRight = [X.call(this, m[6]), Y.call(this, m[7])];
      } else if (!m[5] && !m[8]) {
        obj.origin = [X.call(this, 0), Y.call(this, 0)];
        obj.bottomLeft = [X.call(this, 0), Y.call(this, 0)];
        obj.topRight = [X.call(this, m[3]), Y.call(this, m[6])];
      } else {
        obj.origin = [X.call(this, m[3]), Y.call(this, m[4])];
        obj.bottomLeft = [X.call(this, m[6]), Y.call(this, m[7])];
        obj.topRight = [X.call(this, m[9]), Y.call(this, m[10])];
      }
      return obj;
    },
    psplot(m) {
      var startX = evaluate.call(this, m[2]);
      var endX = evaluate.call(this, m[3]);
      var data = [];
      var x;
      var obj = {
        linecolor: "black",
        linestyle: "solid",
        fillstyle: "none",
        fillcolor: "none",
        linewidth: 2,
        // `plotstyle=dots` marks the samples rather than joining them; dotsize is
        // the marker radius, matching psdots so a document using both agrees.
        plotstyle: "line",
        dotsize: "2pt 2"
      };
      if (m[1]) Object.assign(obj, parseOptions(m[1]));
      var step = 5e-3;
      var plotpoints = obj.plotpoints ? Number(obj.plotpoints) : 0;
      if (plotpoints > 1) {
        step = (endX - startX) / (plotpoints - 1);
      } else if (obj.plotpoints !== void 0 && plotpoints < 2) {
        obj.plotpointsIgnored = plotpoints;
      }
      let compiled;
      try {
        compiled = parseExpression(m[4]);
      } catch (err) {
        console.warn("psplot: could not parse expression:", err.message);
        obj.data = data;
        return obj;
      }
      const scope = Object.assign({}, this.variables || {});
      for (x = startX; x <= endX + step / 2; x += step) {
        data.push(X.call(this, x));
        scope.x = x;
        const yValue = compiled.evaluate(scope);
        if (yValue !== void 0 && !isNaN(yValue)) {
          data.push(Y.call(this, yValue));
        } else {
          data.push(Y.call(this, 0));
        }
      }
      obj.data = data;
      normalizeArrows(obj);
      return obj;
    },
    pspolygon(m) {
      var coords = m[2];
      if (!coords) return;
      var manyCoords = new RegExp(RE.coords, "g");
      var matches = coords.match(manyCoords);
      var singleCoord = new RegExp(RE.coords);
      var data = [];
      matches.forEach((coord) => {
        var d = singleCoord.exec(coord);
        if (d) {
          data.push(X.call(this, d[1]));
          data.push(Y.call(this, d[2]));
        }
      });
      var obj = {
        linecolor: "black",
        linestyle: "solid",
        fillstyle: "none",
        fillcolor: "black",
        linewidth: 2,
        filled: /\\pspolygon\*/.test(m[0]),
        data
      };
      if (m[1]) Object.assign(obj, parseOptions(m[1]));
      return obj;
    },
    psarc(m) {
      var l = parseArrows(m[2]);
      var arrows = l.arrows;
      var dots = l.dots;
      var obj = {
        linecolor: "black",
        linestyle: "solid",
        // PSTricks leaves every shape unfilled unless a fillstyle is
        // given or the starred form is used; an unstarred \psarc is an open
        // curve, not a solid black wedge.
        fillstyle: "none",
        fillcolor: "black",
        linewidth: 2,
        arrows,
        dots,
        filled: /\\psarc\*/.test(m[0]),
        cx: X.call(this, 0),
        cy: Y.call(this, 0)
      };
      if (m[1]) {
        Object.assign(obj, parseOptions(m[1]));
      }
      if (m[3]) {
        obj.cx = X.call(this, m[3]);
      }
      if (m[4]) {
        obj.cy = Y.call(this, m[4]);
      }
      obj.r = Math.abs(Number(m[5]) * radiusUnit(this));
      obj.angleA = Number(m[6]) * Math.PI / 180;
      obj.angleB = Number(m[7]) * Math.PI / 180;
      Object.assign(obj, arcEndpoints.call(this, m[3], m[4], m[5], obj.angleA, obj.angleB));
      normalizeArrows(obj);
      return obj;
    },
    psline(m) {
      var options = m[1];
      var lineType = m[2];
      var l = parseArrows(lineType);
      var arrows = l.arrows;
      var dots = l.dots;
      var obj = {
        linecolor: "black",
        linestyle: "solid",
        fillstyle: "solid",
        fillcolor: "black",
        linewidth: 2,
        arrows,
        dots,
        filled: /\\psline\*/.test(m[0])
      };
      if (m[5]) {
        obj.x1 = X.call(this, m[3]);
        obj.y1 = Y.call(this, m[4]);
        obj.x2 = X.call(this, m[6]);
        obj.y2 = Y.call(this, m[7]);
      } else {
        obj.x1 = X.call(this, 0);
        obj.y1 = Y.call(this, 0);
        obj.x2 = X.call(this, m[3]);
        obj.y2 = Y.call(this, m[4]);
      }
      obj.points = [[obj.x1, obj.y1], [obj.x2, obj.y2]];
      const extra = m[8];
      if (extra) {
        for (const pair of String(extra).matchAll(/\(\s*([^,()]*),([^,()]*)\s*\)/g)) {
          obj.points.push([X.call(this, pair[1]), Y.call(this, pair[2])]);
        }
      }
      if (options) {
        Object.assign(obj, parseOptions(options));
      }
      if (typeof obj.linewidth === "string") {
        obj.linewidth = parseLinewidth(obj.linewidth);
      }
      normalizeArrows(obj);
      return obj;
    },
    uservariable(m) {
      var coords = [];
      if (this.userx && this.usery) {
        coords.push(Number(this.userx));
        coords.push(Number(this.usery));
      } else {
        coords.push(X.call(this, m[3]));
        coords.push(Y.call(this, m[4]));
      }
      var nx1 = Xinv.call(this, coords[0]);
      var ny1 = Yinv.call(this, coords[1]);
      var obj = {
        name: m[2],
        x: X.call(this, m[3]),
        y: Y.call(this, m[4]),
        func: m[5],
        value: 0
      };
      try {
        obj.value = parseExpression(m[5]).evaluate(
          Object.assign({ x: nx1, y: ny1 }, this.variables || {})
        );
      } catch (err) {
        console.warn("Error evaluating uservariable expression:", err.message);
      }
      return obj;
    },
    userline(m) {
      var options = m[1];
      var lineType = m[2];
      var l = parseArrows(lineType);
      var arrows = l.arrows;
      var dots = l.dots;
      const stripBraces = (s) => s ? s.replace(/^\{/, "").replace(/\}$/, "").trim() : null;
      const compileOpt = (src) => {
        if (!src) return null;
        try {
          return parseExpression(src);
        } catch (err) {
          console.warn("userline: could not parse expression:", err.message);
          return null;
        }
      };
      const xExp = compileOpt(stripBraces(m[7]));
      const yExp = compileOpt(stripBraces(m[8]));
      const xExp2 = compileOpt(stripBraces(m[9]));
      const yExp2 = compileOpt(stripBraces(m[10]));
      const variables = this.variables || {};
      const evalAt = (compiled, x, y) => compiled.evaluate(Object.assign({ x, y }, variables));
      var obj = {
        x1: X.call(this, m[3]),
        y1: Y.call(this, m[4]),
        x2: X.call(this, m[5]),
        y2: Y.call(this, m[6]),
        xExp: m[7],
        yExp: m[8],
        xExp2: m[9],
        yExp2: m[10],
        userx: (coords) => {
          var nx1 = Xinv.call(this, coords[0]);
          var ny1 = Yinv.call(this, coords[1]);
          try {
            return X.call(this, xExp ? evalAt(xExp, nx1, ny1) : 0);
          } catch (err) {
            console.warn("Error evaluating userx expression:", err);
            return X.call(this, 0);
          }
        },
        usery: (coords) => {
          var nx2 = Xinv.call(this, coords[0]);
          var ny2 = Yinv.call(this, coords[1]);
          try {
            return Y.call(this, yExp ? evalAt(yExp, nx2, ny2) : 0);
          } catch (err) {
            console.warn("Error evaluating usery expression:", err);
            return Y.call(this, 0);
          }
        },
        userx2: (coords) => {
          var nx3 = Xinv.call(this, coords[0]);
          var ny3 = Yinv.call(this, coords[1]);
          try {
            return X.call(this, xExp2 ? evalAt(xExp2, nx3, ny3) : 0);
          } catch (err) {
            console.warn("Error evaluating userx2 expression:", err);
            return X.call(this, 0);
          }
        },
        usery2: (coords) => {
          var nx4 = Xinv.call(this, coords[0]);
          var ny4 = Yinv.call(this, coords[1]);
          try {
            return Y.call(this, yExp2 ? evalAt(yExp2, nx4, ny4) : 0);
          } catch (err) {
            console.warn("Error evaluating usery2 expression:", err);
            return Y.call(this, 0);
          }
        },
        linecolor: "black",
        linestyle: "solid",
        fillstyle: "solid",
        fillcolor: "black",
        linewidth: 2,
        arrows,
        dots
      };
      if (options) {
        Object.assign(obj, parseOptions(options));
      }
      if (typeof obj.linewidth === "string") {
        obj.linewidth = parseLinewidth(obj.linewidth);
      }
      normalizeArrows(obj);
      return obj;
    },
    rput(m) {
      return {
        x: X.call(this, m[1]),
        y: Y.call(this, m[2]),
        text: m[3]
      };
    },
    /**
     * `\psset` declares defaults that every later command inherits.
     *
     * Every key is kept, not only the nine Settings knows about. Those nine need
     * conversion — units become numbers, the dialect is canonicalized — and the
     * rest are style defaults a shape reads in place of its own hardcoded one.
     * Dropping them is why `\psset{linewidth=2pt,linestyle=dashed}` drew a thin
     * solid line: the keys parsed, matched nothing, and were discarded.
     */
    psset(m) {
      const obj = {};
      if (!m || !m[1]) return obj;
      const declared = parseOptions(m[1]);
      Object.entries(declared).forEach(([key, value]) => {
        let converted = false;
        Object.keys(src_default.Expressions).forEach((setting) => {
          const exp = src_default.Expressions[setting];
          if (key.match(exp)) {
            src_default.Functions[setting](obj, value);
            converted = true;
          }
        });
        if (!converted) obj[key] = value;
      });
      return obj;
    },
    psdots(m) {
      var obj = {
        linecolor: "black",
        dotstyle: "dot",
        // PSTricks reads `dotsize=<dim> <factor>`: the diameter is
        // dim + factor x linewidth, so a thicker pen draws a bigger dot.
        dotsize: "2pt 2",
        linewidth: 0.8 * 1.333,
        data: parseCoordList.call(this, m[2])
      };
      if (m[1]) Object.assign(obj, parseOptions(m[1]));
      return obj;
    },
    psgrid(m) {
      var obj = {
        linecolor: "black",
        linestyle: "solid",
        linewidth: 0.5,
        // PSTricks grid defaults: a heavier line on the unit, five finer
        // subdivisions between, and the coordinate numbered along two edges.
        gridcolor: "black",
        gridwidth: "0.8pt",
        subgriddiv: 5,
        subgridcolor: "gray",
        subgridwidth: "0.4pt",
        gridlabelcolor: "black"
      };
      if (m[1]) Object.assign(obj, parseOptions(m[1]));
      var has0 = m[3] !== void 0;
      var has1 = m[6] !== void 0;
      var x0 = has0 ? X.call(this, m[3]) : X.call(this, this.x0);
      var y0 = has0 ? Y.call(this, m[4]) : Y.call(this, this.y0);
      var x1 = has1 ? X.call(this, m[6]) : X.call(this, this.x1);
      var y1 = has1 ? Y.call(this, m[7]) : Y.call(this, this.y1);
      obj.x0 = Math.min(x0, x1);
      obj.y0 = Math.min(y0, y1);
      obj.x1 = Math.max(x0, x1);
      obj.y1 = Math.max(y0, y1);
      obj.xunit = this.xunit;
      obj.yunit = this.yunit;
      obj.originX = X.call(this, 0);
      obj.originY = Y.call(this, 0);
      return obj;
    },
    psellipse(m) {
      var obj = {
        linecolor: "black",
        linestyle: "solid",
        fillstyle: "none",
        fillcolor: "black",
        linewidth: 2,
        filled: /\\psellipse\*/.test(m[0])
      };
      var opts = m[0].match(/\[([^\]]*)\]/);
      if (opts) Object.assign(obj, parseOptions(opts[1]));
      obj.cx = X.call(this, m[1]);
      obj.cy = Y.call(this, m[2]);
      obj.rx = Math.abs(Number(m[3])) * this.xunit;
      obj.ry = Math.abs(Number(m[4])) * this.yunit;
      return obj;
    },
    psbezier(m) {
      var obj = {
        linecolor: "black",
        linestyle: "solid",
        fillstyle: "none",
        fillcolor: "black",
        linewidth: 2,
        filled: /\\psbezier\*/.test(m[0])
      };
      if (m[1]) Object.assign(obj, parseOptions(m[1]));
      obj.x1 = X.call(this, m[2]);
      obj.y1 = Y.call(this, m[3]);
      obj.x2 = X.call(this, m[4]);
      obj.y2 = Y.call(this, m[5]);
      obj.x3 = X.call(this, m[6]);
      obj.y3 = Y.call(this, m[7]);
      obj.x4 = X.call(this, m[8]);
      obj.y4 = Y.call(this, m[9]);
      return obj;
    },
    pscurve(m) {
      var obj = {
        linecolor: "black",
        linestyle: "solid",
        fillstyle: "none",
        fillcolor: "black",
        linewidth: 2,
        filled: /\\ps[ce]?curve\*/.test(m[0]),
        // Only psccurve wraps. psecurve is an open curve whose first and last
        // points are tangent controls rather than points it passes through.
        closed: /\\psccurve/.test(m[0]),
        endpoints: /\\psecurve/.test(m[0])
      };
      if (m[1]) Object.assign(obj, parseOptions(m[1]));
      obj.data = [X.call(this, m[2]), Y.call(this, m[3])].concat(
        parseCoordList.call(this, m[4] || "")
      );
      return obj;
    },
    psecurve(m) {
      return Functions4.pscurve.call(this, m);
    },
    psccurve(m) {
      return Functions4.pscurve.call(this, m);
    },
    pswedge(m) {
      var obj = {
        linecolor: "black",
        linestyle: "solid",
        // PSTricks leaves every shape unfilled unless a fillstyle is
        // given or the starred form is used; an unstarred \psarc is an open
        // curve, not a solid black wedge.
        fillstyle: "none",
        fillcolor: "black",
        linewidth: 2,
        filled: /\\pswedge\*/.test(m[0])
      };
      if (m[1]) Object.assign(obj, parseOptions(m[1]));
      obj.cx = X.call(this, m[2]);
      obj.cy = Y.call(this, m[3]);
      obj.r = Math.abs(Number(m[4]) * radiusUnit(this));
      obj.angleA = Number(m[5]) * Math.PI / 180;
      obj.angleB = Number(m[6]) * Math.PI / 180;
      Object.assign(obj, arcEndpoints.call(this, m[2], m[3], m[4], obj.angleA, obj.angleB));
      return obj;
    },
    pscustom(m) {
      var obj = {
        linecolor: "black",
        linestyle: "solid",
        fillstyle: "none",
        fillcolor: "black",
        linewidth: 2,
        filled: /\\pscustom\*/.test(m[0]),
        body: m[2]
      };
      if (m[1]) Object.assign(obj, parseOptions(m[1]));
      return obj;
    },
    /** `\moveto(x,y)` — starts a new subpath inside \pscustom. */
    moveto(m) {
      return { x: X.call(this, m[1]), y: Y.call(this, m[2]) };
    },
    /** `\lineto(x,y)` — a straight segment inside \pscustom. */
    lineto(m) {
      return { x: X.call(this, m[1]), y: Y.call(this, m[2]) };
    },
    /** `\closepath` — closes the current subpath. */
    closepath() {
      return { close: true };
    },
    /** `\curveto(c1)(c2)(end)` — a cubic segment inside \pscustom. */
    curveto(m) {
      return {
        x1: X.call(this, m[1]),
        y1: Y.call(this, m[2]),
        x2: X.call(this, m[3]),
        y2: Y.call(this, m[4]),
        x: X.call(this, m[5]),
        y: Y.call(this, m[6])
      };
    },
    multido(m) {
      var spec = m[1] || "";
      var varMatch = spec.match(/\\([a-zA-Z@]+)\s*=\s*([\d.+-]+)\s*\+\s*([\d.+-]+)/);
      return {
        variable: varMatch ? varMatch[1] : null,
        start: varMatch ? Number(varMatch[2]) : 0,
        step: varMatch ? Number(varMatch[3]) : 1,
        count: Number(m[2]),
        body: m[3]
      };
    }
  };
  function parseCoordList(coords) {
    var data = [];
    var re = new RegExp(RE.coords, "g");
    var m;
    while ((m = re.exec(coords)) !== null) {
      data.push(X.call(this, m[1]));
      data.push(Y.call(this, m[2]));
    }
    return data;
  }
  var pstricks_default = {
    Expressions: Expressions4,
    Functions: Functions4
  };

  // ../pstricks/src/lib/psgraph.ts
  var MATHJAX_READY_TIMEOUT_MS = 1e4;
  function mathJaxWhenReady() {
    const usable = (mj) => mj && typeof mj.typesetPromise === "function" ? mj : null;
    const now = globalThis.MathJax;
    if (!now) return Promise.resolve(null);
    if (usable(now)) return Promise.resolve(now);
    return new Promise((resolve) => {
      const started = Date.now();
      const poll = () => {
        const ready = usable(globalThis.MathJax);
        if (ready) return resolve(ready);
        if (Date.now() - started >= MATHJAX_READY_TIMEOUT_MS) return resolve(null);
        setTimeout(poll, 50);
      };
      poll();
    });
  }
  function arrow(x1, y1, x2, y2, arrowscale) {
    var t = Math.PI / 6;
    var scale = Number(arrowscale);
    var d = 8 * (scale > 0 ? scale : 1);
    var dx = x2 - x1, dy = y2 - y1;
    var l = Math.sqrt(dx * dx + dy * dy);
    var cost = Math.cos(t);
    var sint = Math.sin(t);
    var dl = d / l;
    var x = x2 - (dx * cost - dy * sint) * dl;
    var y = y2 - (dy * cost + dx * sint) * dl;
    var context = [];
    context.push("M");
    context.push(x2);
    context.push(y2);
    context.push("L");
    context.push(x);
    context.push(y);
    cost = Math.cos(-t);
    sint = Math.sin(-t);
    x = x2 - (dx * cost - dy * sint) * dl;
    y = y2 - (dy * cost + dx * sint) * dl;
    context.push(x);
    context.push(y);
    context.push("Z");
    return context.join(" ");
  }
  var CURVATURE_DEFAULT = { a: 1, b: 0.1, c: 0 };
  function curveControls(prev, cur, next, p) {
    const d0x = cur[0] - prev[0];
    const d0y = cur[1] - prev[1];
    const d1x = next[0] - cur[0];
    const d1y = next[1] - cur[1];
    const l0 = Math.hypot(d0x, d0y);
    const l1 = Math.hypot(d1x, d1y);
    const w0 = Math.pow(l1, p.c);
    const w1 = Math.pow(l0, p.c);
    const tx = d0x * w0 + d1x * w1;
    const ty = d0y * w0 + d1y * w1;
    const tlen = Math.hypot(tx, ty);
    if (!tlen || !isFinite(tlen)) return { before: [...cur], after: [...cur] };
    const turn = Math.atan2(d0y, d0x) - Math.atan2(d1y, d1x);
    const m = p.a * Math.pow(Math.abs(Math.cos(turn / 2)), p.b) / tlen / 2;
    return {
      before: [cur[0] - l0 * tx * m, cur[1] - l0 * ty * m],
      after: [cur[0] + l1 * tx * m, cur[1] + l1 * ty * m]
    };
  }
  function curvatureParams(ctx) {
    const raw = String((ctx && ctx.curvature) ?? "").trim();
    const parts = raw ? raw.split(/[\s,]+/).map(Number) : [];
    const a = isFinite(parts[0]) ? parts[0] : CURVATURE_DEFAULT.a;
    const b = isFinite(parts[1]) ? parts[1] : CURVATURE_DEFAULT.b;
    const c = isFinite(parts[2]) ? parts[2] : CURVATURE_DEFAULT.c;
    return {
      a: a * 2 / 3 / Math.pow(Math.cos(Math.PI / 4), b),
      b,
      c: Math.min(3, Math.max(0, c + 1))
    };
  }
  function buildCurvePath(data, mode, ctx) {
    const pts = [];
    for (let i = 0; i < data.length; i += 2) pts.push([data[i], data[i + 1]]);
    const n = pts.length;
    const p = curvatureParams(ctx);
    const seg = (from, c1, c2, to) => " C " + c1[0] + " " + c1[1] + ", " + c2[0] + " " + c2[1] + ", " + to[0] + " " + to[1];
    if (mode === "closed") {
      if (n < 3) return "";
      const at = (i) => pts[(i % n + n) % n];
      const ctrl = pts.map((_, i) => curveControls(at(i - 1), at(i), at(i + 1), p));
      let d2 = "M " + pts[0][0] + " " + pts[0][1];
      for (let i = 0; i < n; i++) {
        d2 += seg(at(i), ctrl[i].after, ctrl[(i + 1) % n].before, at(i + 1));
      }
      return d2 + " Z";
    }
    if (mode === "endpoints") {
      if (n < 4) return "";
      let d2 = "M " + pts[1][0] + " " + pts[1][1];
      for (let i = 1; i < n - 2; i++) {
        const after = curveControls(pts[i - 1], pts[i], pts[i + 1], p).after;
        const before = curveControls(pts[i], pts[i + 1], pts[i + 2], p).before;
        d2 += seg(pts[i], after, before, pts[i + 1]);
      }
      return d2;
    }
    if (n < 3) return "";
    let d = "M " + pts[0][0] + " " + pts[0][1];
    for (let i = 0; i < n - 1; i++) {
      const after = i === 0 ? pts[0] : curveControls(pts[i - 1], pts[i], pts[i + 1], p).after;
      const before = i + 1 === n - 1 ? pts[n - 1] : curveControls(pts[i], pts[i + 1], pts[i + 2], p).before;
      d += seg(pts[i], after, before, pts[i + 1]);
    }
    return d;
  }
  var TAU = Math.PI * 2;
  var PT_TO_PX = 1.333;
  var HATCH_DIRECTIONS = {
    hlines: [0],
    vlines: [90],
    crosshatch: [0, 90]
  };
  var HATCH_DEFAULTS = { hatchwidth: 0.8, hatchsep: 4, hatchangle: 45, hatchcolor: "black" };
  var patternSeq = 0;
  function dimension(value, fallbackPt) {
    if (typeof value === "number" && isFinite(value)) return value * PT_TO_PX;
    const m = typeof value === "string" ? value.trim().match(/^([\d.]+)\s*(pt)?$/) : null;
    return (m ? Number(m[1]) : fallbackPt) * PT_TO_PX;
  }
  function hasFill(ctx) {
    return !!ctx.filled || !!ctx.fillstyle && ctx.fillstyle !== "none";
  }
  function resolveFill(ctx, svg) {
    const style = ctx.fillstyle ?? "none";
    if (ctx.filled || style === "solid") return ctx.fillcolor;
    if (style === "none" || !style) return "none";
    const starred = style.endsWith("*");
    const directions = HATCH_DIRECTIONS[starred ? style.slice(0, -1) : style];
    if (!directions) return "none";
    const sep = Math.max(1, dimension(ctx.hatchsep, HATCH_DEFAULTS.hatchsep));
    const width = Math.max(0.2, dimension(ctx.hatchwidth, HATCH_DEFAULTS.hatchwidth));
    const angle = Number(ctx.hatchangle ?? HATCH_DEFAULTS.hatchangle) || 0;
    const color = ctx.hatchcolor ?? HATCH_DEFAULTS.hatchcolor;
    const id = "l2j-hatch-" + ++patternSeq;
    const pattern = svg.append("svg:defs").append("svg:pattern").attr("id", id).attr("patternUnits", "userSpaceOnUse").attr("width", sep).attr("height", sep).attr("patternTransform", "rotate(" + -angle + ")");
    if (starred) {
      pattern.append("svg:rect").attr("width", sep).attr("height", sep).style("fill", ctx.fillcolor);
    }
    for (const d of directions) {
      const line = pattern.append("svg:line").style("stroke", color).style("stroke-width", width);
      if (d === 0) line.attr("x1", 0).attr("y1", sep / 2).attr("x2", sep).attr("y2", sep / 2);
      else line.attr("x1", sep / 2).attr("y1", 0).attr("x2", sep / 2).attr("y2", sep);
    }
    return "url(#" + id + ")";
  }
  function resolveStroke(ctx, fallback) {
    if (ctx && ctx.linestyle === "none") return "none";
    return ctx && ctx.linecolor || fallback || "black";
  }
  var DASH_DEFAULT = "5pt 3pt";
  var DOTSEP_DEFAULT = 3;
  var DOTSIZE_DEFAULT = "2pt 2";
  var DEFAULT_LINEWIDTH_PX = 0.8 * PT_TO_PX;
  function dashArray(ctx) {
    const style = ctx && ctx.linestyle || "solid";
    const round = (n) => Math.round(n * 1e3) / 1e3;
    if (style === "dotted") {
      const sep = dimension(ctx.dotsep, DOTSEP_DEFAULT);
      return "0," + round(sep + (Number(ctx.linewidth) || 0));
    }
    if (style !== "dashed") return "none";
    const parts = String(ctx.dash ?? DASH_DEFAULT).trim().split(/\s+/);
    const on = dimension(parts[0], 5);
    const off = dimension(parts[1] ?? parts[0], 3);
    return round(on) + "," + round(off);
  }
  function dashCap(ctx) {
    return ctx && ctx.linestyle === "dotted" ? "round" : "butt";
  }
  function dotRadius(ctx) {
    const parts = String(ctx.dotsize ?? DOTSIZE_DEFAULT).trim().split(/\s+/);
    const base = dimension(parts[0], 2);
    const factor = Number(parts[1]);
    const diameter = base + (isFinite(factor) ? factor : 0) * linewidthPx(ctx);
    return Math.max(0.1, diameter / 2);
  }
  function linewidthPx(ctx) {
    const v = ctx && ctx.linewidth;
    if (typeof v === "number" && isFinite(v)) return v;
    const m = typeof v === "string" ? v.trim().match(/^([\d.]+)\s*(pt)?$/) : null;
    if (!m) return DEFAULT_LINEWIDTH_PX;
    return Number(m[1]) * (m[2] ? PT_TO_PX : 1);
  }
  function drawable(ctx, depth = 0) {
    if (depth > 4 || ctx === null || ctx === void 0) return true;
    if (typeof ctx === "number") return isFinite(ctx);
    if (Array.isArray(ctx)) return ctx.every((v) => drawable(v, depth + 1));
    if (typeof ctx !== "object") return true;
    return Object.entries(ctx).every(
      // `global` is the shared environment, not this command's geometry.
      ([k, v]) => k === "global" || k === "env" || drawable(v, depth + 1)
    );
  }
  function arcFlags(angleA, angleB) {
    let raw = angleB - angleA;
    if (!isFinite(raw)) raw = 0;
    const full = Math.abs(raw) >= TAU - 1e-9;
    const delta = (raw % TAU + TAU) % TAU;
    return { delta, large: delta > Math.PI ? 1 : 0, sweep: 0, full };
  }
  function fullCirclePath(cx, cy, r) {
    return "M " + (cx - r) + " " + cy + " A " + r + " " + r + " 0 1 0 " + (cx + r) + " " + cy + " A " + r + " " + r + " 0 1 0 " + (cx - r) + " " + cy + " Z";
  }
  function curveRenderer(svg) {
    const mode = this.endpoints ? "endpoints" : this.closed ? "closed" : "open";
    const d = buildCurvePath(this.data, mode, this);
    if (!d) return;
    svg.append("svg:path").attr("d", d).style("stroke-width", this.linewidth).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this)).style("stroke-opacity", 1).style("fill", resolveFill(this, svg));
  }
  var SVG_NS = "http://www.w3.org/2000/svg";
  var PatchSelection = class _PatchSelection {
    constructor(node) {
      /** Number of appends this pass; public so the caller can prune by it. */
      this.slot = 0;
      this.node = node;
    }
    append(tagName) {
      const node = this.node;
      if (!node) return new _PatchSelection(null);
      const tag = tagName.startsWith("svg:") ? tagName.slice(4) : tagName;
      const existing = node.children[this.slot];
      let child;
      if (existing && existing.localName === tag) {
        child = existing;
      } else {
        child = document.createElementNS(SVG_NS, tag);
        if (existing) node.replaceChild(child, existing);
        else node.appendChild(child);
      }
      this.slot++;
      return new _PatchSelection(child);
    }
    attr(name, value) {
      if (this.node) {
        const v = String(value);
        if (this.node.getAttribute(name) !== v) this.node.setAttribute(name, v);
      }
      return this;
    }
    style(name, value) {
      if (this.node instanceof SVGElement) {
        const v = String(value);
        const styles = this.node.style;
        if (styles[name] !== v) styles[name] = v;
      }
      return this;
    }
    text(content) {
      if (this.node && this.node.textContent !== content) this.node.textContent = content;
      return this;
    }
    /** Removes children past the last slot written this pass. */
    prune() {
      const node = this.node;
      if (!node) return;
      while (node.children.length > this.slot) {
        node.removeChild(node.children[node.children.length - 1]);
      }
    }
  };
  var psgraph = {
    /**
     * Maps a pointer's client position into the picture's own pixel space. A
     * page may draw the svg smaller than its natural size (CSS `zoom` or a
     * transform to fit a phone screen), and neither `offsetX` nor a raw
     * `clientX - rect.left` accounts for that, so divide out the drawn scale.
     * Measuring the svg itself, not the event target, also keeps a pointer over
     * a child path from reading coordinates relative to that path.
     */
    pointerCoords(svg, clientX, clientY) {
      if (!svg) return [0, 0];
      const rect = svg.getBoundingClientRect();
      const width = parseFloat(svg.getAttribute("width") || "") || rect.width;
      const height = parseFloat(svg.getAttribute("height") || "") || rect.height;
      const scaleX = rect.width && width ? rect.width / width : 1;
      const scaleY = rect.height && height ? rect.height / height : 1;
      return [(clientX - rect.left) / scaleX, (clientY - rect.top) / scaleY];
    },
    env: null,
    getSize() {
      const padding = 20;
      this.env.scale = 1;
      const goalWidth = Math.max(document.documentElement.clientWidth, window.innerWidth || 0) - padding;
      if (goalWidth <= this.env.w * this.env.xunit) {
        this.env.scale = goalWidth / this.env.w / this.env.xunit;
      }
      const width = this.env.w * this.env.xunit;
      const height = this.env.h * this.env.yunit;
      return {
        width,
        height
      };
    },
    psframe(svg) {
      const filled = hasFill(this);
      if (filled) {
        svg.append("svg:rect").attr("x", Math.min(this.x1, this.x2)).attr("y", Math.min(this.y1, this.y2)).attr("width", Math.abs(this.x2 - this.x1)).attr("height", Math.abs(this.y2 - this.y1)).style("fill", resolveFill(this, svg)).style("stroke", "none");
      }
      svg.append("svg:line").attr("x1", this.x1).attr("y1", this.y1).attr("x2", this.x2).attr("y2", this.y1).style("stroke-width", 2).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this)).style("stroke-opacity", 1);
      svg.append("svg:line").attr("x1", this.x2).attr("y1", this.y1).attr("x2", this.x2).attr("y2", this.y2).style("stroke-width", 2).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this)).style("stroke-opacity", 1);
      svg.append("svg:line").attr("x1", this.x2).attr("y1", this.y2).attr("x2", this.x1).attr("y2", this.y2).style("stroke-width", 2).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this)).style("stroke-opacity", 1);
      svg.append("svg:line").attr("x1", this.x1).attr("y1", this.y2).attr("x2", this.x1).attr("y2", this.y1).style("stroke-width", 2).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this)).style("stroke-opacity", 1);
    },
    pscircle: function(svg) {
      const filled = hasFill(this);
      svg.append("svg:circle").attr("cx", this.cx).attr("cy", this.cy).attr("r", this.r).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this)).style("fill", resolveFill(this, svg)).style("stroke-width", this.linewidth).style("stroke-opacity", 1);
    },
    psplot(svg) {
      if (this.plotstyle === "dots") {
        for (let i = 0; i < this.data.length; i += 2) {
          svg.append("svg:circle").attr("cx", this.data[i]).attr("cy", this.data[i + 1]).attr("r", dotRadius(this)).attr("class", "psplot").style("fill", this.linecolor).style("stroke", "none");
        }
        return;
      }
      var context = [];
      context.push("M");
      if (hasFill(this)) {
        context.push(this.data[0]);
        context.push(Y.call(this.global, 0));
      } else {
        context.push(this.data[0]);
        context.push(this.data[1]);
      }
      context.push("L");
      this.data.forEach((data) => {
        context.push(data);
      });
      if (hasFill(this)) {
        context.push(this.data[this.data.length - 2]);
        context.push(Y.call(this.global, 0));
        context.push("Z");
      }
      svg.append("svg:path").attr("d", context.join(" ")).attr("class", "psplot").style("stroke-width", this.linewidth).style("stroke-opacity", 1).style("fill", resolveFill(this, svg)).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this));
    },
    pspolygon(svg) {
      var context = [];
      context.push("M");
      context.push(this.data[0]);
      context.push(this.data[1]);
      context.push("L");
      this.data.forEach((data) => {
        context.push(data);
      });
      context.push("Z");
      svg.append("svg:path").attr("d", context.join(" ")).style("stroke-width", this.linewidth).style("stroke-opacity", 1).style("fill", resolveFill(this, svg)).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this));
    },
    psarc(svg) {
      const { delta, large, sweep, full } = arcFlags(this.angleA, this.angleB);
      const filled = hasFill(this);
      const arc = " A " + this.r + " " + this.r + " 0 " + large + " " + sweep + " " + this.B.x + " " + this.B.y;
      const d = full || delta === 0 ? fullCirclePath(this.cx, this.cy, this.r) : filled ? "M " + this.cx + " " + this.cy + " L " + this.A.x + " " + this.A.y + arc + " Z" : "M " + this.A.x + " " + this.A.y + arc;
      svg.append("svg:path").attr("d", d).style("stroke-width", this.linewidth).style("stroke-opacity", 1).style("fill", resolveFill(this, svg)).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this));
    },
    psaxes(svg) {
      var xaxis = [this.bottomLeft[0], this.topRight[0]];
      var yaxis = [this.bottomLeft[1], this.topRight[1]];
      var origin = this.origin;
      const axisStroke = resolveStroke(this);
      function line(x1, y1, x2, y2) {
        svg.append("svg:path").attr("d", "M " + x1 + " " + y1 + " L " + x2 + " " + y2).style("stroke-width", 2).style("stroke", axisStroke).style("stroke-opacity", 1);
      }
      const arrowedEnds = (axis) => [
        this.arrows[0] ? axis[0] : null,
        this.arrows[1] ? axis[1] : null
      ];
      const positions = (from, to, at, step) => {
        if (!(step > 0) || !isFinite(step)) return [];
        const lo = Math.min(from, to);
        const hi = Math.max(from, to);
        const out = [];
        for (let v = at; v <= hi + 1e-6; v += step) out.push(v);
        for (let v = at - step; v >= lo - 1e-6; v -= step) out.unshift(v);
        const suppressed = arrowedEnds([from, to]).filter((v) => v !== null);
        return out.filter((v) => !suppressed.some((end) => Math.abs(v - end) < 1e-6));
      };
      var xticks = () => {
        positions(xaxis[0], xaxis[1], origin[0], this.dx).forEach((x) => {
          if (this.showorigin === false && Math.abs(x - origin[0]) < 1e-6) return;
          line(x, origin[1] - 5, x, origin[1] + 5);
        });
      };
      var yticks = () => {
        positions(yaxis[0], yaxis[1], origin[1], this.dy).forEach((y) => {
          if (this.showorigin === false && Math.abs(y - origin[1]) < 1e-6) return;
          line(origin[0] - 5, y, origin[0] + 5, y);
        });
      };
      const env = this.global || {};
      const label = (text, x, y, anchor) => {
        svg.append("svg:text").attr("x", x).attr("y", y).attr("text-anchor", anchor).attr("font-size", 13).attr("font-family", "serif").style("fill", "black").text(text);
      };
      const value = (device, axis) => {
        const n = axis === "x" ? device / env.xunit - env.w + env.x1 : env.y1 - device / env.yunit;
        return Math.abs(n) < 1e-9 ? 0 : Number(n.toFixed(4));
      };
      const xlabels = () => {
        positions(xaxis[0], xaxis[1], origin[0], this.dx).forEach((x) => {
          const atOrigin = Math.abs(x - origin[0]) < 1e-6;
          if (atOrigin && this.showorigin === false) return;
          if (atOrigin) label(String(value(x, "x")), x - 7, origin[1] + 20, "end");
          else label(String(value(x, "x")), x, origin[1] + 20, "middle");
        });
      };
      const ylabels = () => {
        positions(yaxis[0], yaxis[1], origin[1], this.dy).forEach((y) => {
          if (Math.abs(y - origin[1]) < 1e-6) return;
          label(String(value(y, "y")), origin[0] - 10, y + 4, "end");
        });
      };
      line(xaxis[0], origin[1], xaxis[1], origin[1]);
      line(origin[0], yaxis[0], origin[0], yaxis[1]);
      const selects = (option, axis) => {
        const v = String(option ?? "all");
        if (v.match(/none/)) return false;
        return !!(v.match(/all/) || v.match(axis));
      };
      if (selects(this.ticks, "x")) xticks();
      if (selects(this.ticks, "y")) yticks();
      if (env.xunit && selects(this.labels, "x")) xlabels();
      if (env.yunit && selects(this.labels, "y")) ylabels();
      if (this.arrows[0]) {
        svg.append("path").attr("d", arrow(xaxis[1], origin[1], xaxis[0], origin[1], this.arrowscale)).style("fill", "black").style("stroke", "black");
        svg.append("path").attr("d", arrow(origin[0], yaxis[1], origin[0], yaxis[0], this.arrowscale)).style("fill", "black").style("stroke", "black");
      }
      if (this.arrows[1]) {
        svg.append("path").attr("d", arrow(xaxis[0], origin[1], xaxis[1], origin[1], this.arrowscale)).style("fill", "black").style("stroke", "black");
        svg.append("path").attr("d", arrow(origin[0], yaxis[0], origin[0], yaxis[1], this.arrowscale)).style("fill", "black").style("stroke", "black");
      }
    },
    psline(svg) {
      var linewidth = this.linewidth, linecolor = resolveStroke(this);
      const dash = dashArray(this);
      const cap = dashCap(this);
      function draw(x1, y1, x2, y2) {
        svg.append("svg:path").attr("d", "M " + x1 + " " + y1 + " L " + x2 + " " + y2).style("stroke-width", linewidth).style("stroke", linecolor).style("stroke-dasharray", dash).style("stroke-linecap", cap).style("stroke-opacity", 1);
      }
      const pts = this.points && this.points.length >= 2 ? this.points : [[this.x1, this.y1], [this.x2, this.y2]];
      for (let i = 0; i < pts.length - 1; i++) {
        draw(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
      }
      const marker = (at) => {
        svg.append("svg:circle").attr("cx", at[0]).attr("cy", at[1]).attr("r", dotRadius(this)).style("stroke", resolveStroke(this)).style("fill", this.linecolor).style("stroke-width", 1).style("stroke-opacity", 1);
      };
      if (this.dots[0]) marker(pts[0]);
      if (this.dots[1]) marker(pts[pts.length - 1]);
      const head = pts[pts.length - 1];
      const beforeHead = pts[pts.length - 2];
      const tail = pts[0];
      const afterTail = pts[1];
      if (this.arrows[0]) {
        svg.append("path").attr("d", arrow(afterTail[0], afterTail[1], tail[0], tail[1], this.arrowscale)).style("fill", this.linecolor).style("stroke", resolveStroke(this));
      }
      if (this.arrows[1]) {
        svg.append("path").attr("d", arrow(beforeHead[0], beforeHead[1], head[0], head[1], this.arrowscale)).style("fill", this.linecolor).style("stroke", resolveStroke(this));
      }
    },
    userline(svg) {
      var linewidth = this.linewidth, linecolor = resolveStroke(this);
      const dash = dashArray(this);
      const cap = dashCap(this);
      function draw(x12, y12, x22, y22) {
        svg.append("svg:path").attr("class", "userline").attr("d", "M " + x12 + " " + y12 + " L " + x22 + " " + y22).style("stroke-width", linewidth).style("stroke", linecolor).style("stroke-dasharray", dash).style("stroke-linecap", cap).style("stroke-opacity", 1);
      }
      const pts = this.points && this.points.length >= 2 ? this.points : [[this.x1, this.y1], [this.x2, this.y2]];
      for (let i = 0; i < pts.length - 1; i++) {
        draw(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
      }
      if (this.dots[0]) {
        svg.append("svg:circle").attr("cx", this.x1).attr("cy", this.y1).attr("r", 3).attr("class", "userline").style("stroke", resolveStroke(this)).style("fill", this.linecolor).style("stroke-width", 1).style("stroke-opacity", 1);
      }
      if (this.dots[1]) {
        svg.append("svg:circle").attr("cx", this.x2).attr("cy", this.y2).attr("r", 3).attr("class", "userline").style("stroke", resolveStroke(this)).style("fill", this.linecolor).style("stroke-width", 1).style("stroke-opacity", 1);
      }
      var x1 = this.x1, y1 = this.y1, x2 = this.x2, y2 = this.y2;
      if (this.arrows[0]) {
        svg.append("path").attr("d", arrow(x2, y2, x1, y1, this.arrowscale)).attr("class", "userline").style("fill", this.linecolor).style("stroke", resolveStroke(this));
      }
      if (this.arrows[1]) {
        svg.append("path").attr("d", arrow(x1, y1, x2, y2, this.arrowscale)).attr("class", "userline").style("fill", this.linecolor).style("stroke", resolveStroke(this));
      }
    },
    /**
     * Graphics placed by an `\rput`, drawn into a translated group.
     *
     * The label form of rput is handled separately, in the DOM pass below. This
     * is the case where the contents are shapes: they are drawn here so they
     * keep their place in document order, which the DOM pass cannot express
     * because it appends after the SVG is finished.
     */
    rputgroup(svg) {
      const g = svg.append("svg:g").attr("class", "rput-group").attr("transform", "translate(" + this.dx + "," + this.dy + ")");
      (this.children || []).forEach((child) => {
        if (!child || !psgraph.hasOwnProperty(child.key)) return;
        if (!drawable(child.data)) return;
        child.data.global = this.global;
        psgraph[child.key].call(child.data, g);
      });
    },
    rput(el) {
      const startTime = Date.now();
      const x = this.x;
      const y = this.y;
      if (typeof x !== "number" || typeof y !== "number" || isNaN(x) || isNaN(y)) {
        console.warn("RPUT: Invalid coordinates detected", { x, y, text: this.text });
        return;
      }
      if (!el || !el.appendChild) {
        console.warn("RPUT: Invalid parent container provided");
        return;
      }
      if (!this.text || typeof this.text !== "string") {
        console.warn("RPUT: Invalid text content", { text: this.text });
        return;
      }
      const div = document.createElement("div");
      div.className = "math";
      div.style.position = "absolute";
      div.style.visibility = "hidden";
      div.style.whiteSpace = "nowrap";
      div.style.top = `${y}px`;
      div.style.left = `${x}px`;
      div.style.pointerEvents = "none";
      div.setAttribute("data-rput-x", x.toString());
      div.setAttribute("data-rput-y", y.toString());
      div.setAttribute("data-rput-text", this.text);
      const positionElement = () => {
        return new Promise((resolve) => {
          requestAnimationFrame(() => {
            try {
              const rect = div.getBoundingClientRect();
              if (rect.width === 0 || rect.height === 0) {
                console.warn("RPUT: Element has zero dimensions, retrying...", {
                  text: this.text,
                  rect: { width: rect.width, height: rect.height }
                });
                setTimeout(() => {
                  const retryRect = div.getBoundingClientRect();
                  const w = retryRect.width / 2;
                  const h = retryRect.height / 2;
                  div.style.top = `${y - (h || 10)}px`;
                  div.style.left = `${x - (w || 20)}px`;
                  div.style.visibility = "visible";
                  div.style.pointerEvents = "auto";
                  resolve();
                }, 10);
                return;
              }
              const centerX = rect.width / 2;
              const centerY = rect.height / 2;
              div.style.top = `${y - centerY}px`;
              div.style.left = `${x - centerX}px`;
              div.style.visibility = "visible";
              div.style.pointerEvents = "auto";
              resolve();
            } catch (error) {
              console.error("RPUT: Error during positioning", error);
              div.style.top = `${y}px`;
              div.style.left = `${x}px`;
              div.style.visibility = "visible";
              div.style.pointerEvents = "auto";
              resolve();
            }
          });
        });
      };
      const processContent = async () => {
        const mathJax = await mathJaxWhenReady();
        if (mathJax && mathJax.typesetPromise) {
          try {
            div.innerHTML = this.text;
            await mathJax.typesetPromise([div]);
            await new Promise((resolve) => setTimeout(resolve, 0));
            await positionElement();
          } catch (error) {
            console.error("MathJax typesetting failed:", error);
            div.innerHTML = this.text;
            await positionElement();
          }
        } else {
          div.innerHTML = this.text;
          await positionElement();
        }
      };
      if (el.isConnected === false) {
        console.warn("RPUT: Parent container not connected to DOM");
      }
      el.appendChild(div);
      processContent().catch((error) => {
        console.error("RPUT: Failed to process content", error);
        div.style.visibility = "visible";
        div.style.pointerEvents = "auto";
      });
    },
    pspicture(svg) {
      var env = this.env;
      var el = this.$el;
      const plots = this.plot;
      const elements = env && env.elements;
      function resolveDynamic(item, coords, variables) {
        if (item.name === "psplot") {
          Object.entries(variables || {}).forEach(([name, value]) => {
            env.variables[name] = value;
          });
          const d = item.fn.call(env, item.match);
          d.global = Object.assign({}, env);
          return d;
        }
        if (item.name === "userline") {
          if (!coords) return item.data;
          const d = item.fn.call(env, item.match);
          env.x2 = coords[0];
          env.y2 = coords[1];
          item.data.x2 = env.x2;
          item.data.y2 = env.y2;
          if (item.data.xExp2) {
            item.data.x2 = d.userx2(coords);
            item.data.x1 = d.userx(coords);
          } else if (item.data.xExp) {
            item.data.x2 = d.userx(coords);
          }
          if (item.data.yExp2) {
            item.data.y2 = d.usery2(coords);
            item.data.y1 = d.usery(coords);
          } else if (item.data.yExp) {
            item.data.y2 = d.usery(coords);
          }
          d.global = Object.assign({}, env);
          Object.assign(d, item.data);
          return d;
        }
        return item.data;
      }
      function resolveData(item, coords, variables) {
        if (!coords || !item.fn) return item.data;
        return resolveDynamic(item, coords, variables);
      }
      function readVariables(coords) {
        const variables = {};
        const source = elements && elements.length ? elements.filter((i) => i && i.name === "uservariable") : (plots && plots.uservariable || []).map((p) => ({ ...p, name: "uservariable" }));
        source.forEach((item) => {
          env.userx = coords[0];
          env.usery = coords[1];
          const dd = item.fn.call(env, item.match);
          variables[item.data.name] = dd.value;
        });
        return variables;
      }
      function expressionVariables(expr) {
        const src = String(expr).replace(/^\{/, "").replace(/\}$/, "");
        try {
          return parseExpression(src).variables().filter((n) => n !== "x" && n !== "y");
        } catch {
          return [];
        }
      }
      const depsCache = /* @__PURE__ */ new Map();
      function depsFor(item) {
        const cached = depsCache.get(item);
        if (cached) return cached;
        const data = item && item.data;
        const vars = /* @__PURE__ */ new Set();
        let pointer = false;
        if (data) {
          pointer = Object.values(data).some((v) => typeof v === "function");
          for (const k of ["func", "xExp", "yExp", "xExp2", "yExp2"]) {
            const expr = data[k];
            if (typeof expr === "string" && expr) {
              expressionVariables(expr).forEach((n) => vars.add(n));
            }
          }
        }
        if (item && item.match) {
          for (const g of [2, 3, 4]) {
            const expr = item.match[g];
            if (typeof expr === "string" && expr) {
              expressionVariables(expr).forEach((n) => vars.add(n));
            }
          }
        }
        const deps = { pointer, variables: [...vars] };
        depsCache.set(item, deps);
        return deps;
      }
      let layer = null;
      let layerNode = null;
      const groups = /* @__PURE__ */ new Map();
      const drawn = /* @__PURE__ */ new Set();
      let lastCoords = null;
      let lastVariables = {};
      function clearLayer() {
        if (layer) layer.remove();
        groups.clear();
        drawn.clear();
        layer = svg.append("svg:g").attr("class", "pspicture-layer");
        layerNode = layer.node();
      }
      function drawLayer(coords, opts) {
        opts = opts || {};
        if (!elements || !elements.length) {
          clearLayer();
          const variables2 = coords ? readVariables(coords) : {};
          Object.keys(plots).forEach((key) => {
            if (key === "rput") return;
            if (!psgraph.hasOwnProperty(key)) return;
            plots[key].forEach((entry) => {
              const item = { name: key, data: entry.data, match: entry.match, fn: entry.fn };
              const data = resolveData(item, coords, variables2);
              data.global = env;
              psgraph[key].call(data, layer);
            });
          });
          return;
        }
        if (opts.force) clearLayer();
        if (!layerNode) clearLayer();
        const variables = coords ? readVariables(coords) : {};
        const changed = new Set(opts.changed || []);
        if (coords) {
          Object.entries(variables).forEach(([name, value]) => {
            if (!(name in lastVariables) || lastVariables[name] !== value) changed.add(name);
          });
          lastVariables = variables;
          lastCoords = coords;
        }
        const pointerMoved = !!coords && !!opts.pointer;
        let prevGroup = null;
        const touched = /* @__PURE__ */ new Set();
        for (let i = 0; i < elements.length; i++) {
          const item = elements[i];
          if (!item || !item.name || item.name === "rput") continue;
          if (!psgraph.hasOwnProperty(item.name)) continue;
          touched.add(item);
          const deps = depsFor(item);
          const needs = opts.force || !drawn.has(item) || deps.pointer && pointerMoved || deps.variables.some((n) => changed.has(n));
          const key = (g) => {
            if (g.getAttribute("data-key") !== String(i)) g.setAttribute("data-key", String(i));
          };
          if (!needs) {
            const group2 = groups.get(item);
            if (group2) {
              key(group2);
              prevGroup = group2;
            }
            continue;
          }
          let data;
          if (coords || opts.force) {
            data = resolveData(item, coords, variables);
          } else if (item.name === "psplot") {
            data = resolveDynamic(item, coords, variables);
          } else {
            data = item.data;
          }
          if (!drawable(data)) {
            const stale = groups.get(item);
            if (stale) {
              stale.remove();
              groups.delete(item);
            }
            drawn.delete(item);
            continue;
          }
          let group = groups.get(item);
          if (!group) {
            group = document.createElementNS(SVG_NS, "g");
            group.setAttribute("data-key", String(i));
            if (prevGroup && prevGroup.nextSibling) {
              layerNode.insertBefore(group, prevGroup.nextSibling);
            } else {
              layerNode.appendChild(group);
            }
            groups.set(item, group);
          } else {
            key(group);
          }
          prevGroup = group;
          data.global = env;
          const sel = new PatchSelection(group);
          psgraph[item.name].call(data, sel);
          if (sel.slot === 0) {
            while (group.firstChild) group.removeChild(group.firstChild);
            drawn.delete(item);
          } else {
            sel.prune();
            drawn.add(item);
          }
        }
        groups.forEach((group, item) => {
          if (!touched.has(item)) {
            group.remove();
            groups.delete(item);
            drawn.delete(item);
          }
        });
      }
      drawLayer(null, { force: true });
      this.redraw = (arg) => {
        if (Array.isArray(arg) || arg === null || arg === void 0) {
          drawLayer(arg === void 0 ? lastCoords : arg, { pointer: true });
        } else {
          drawLayer(arg.coords !== void 0 ? arg.coords : lastCoords, arg);
        }
      };
      svg.on(
        "touchmove",
        function(event) {
          event.preventDefault();
          var touch = event.touches ? event.touches[0] : null;
          if (!touch) return;
          drawLayer(psgraph.pointerCoords(svg.node(), touch.clientX, touch.clientY), { pointer: true });
        }
      );
      svg.on(
        "mousemove",
        function(event) {
          drawLayer(psgraph.pointerCoords(svg.node(), event.clientX, event.clientY), { pointer: true });
        }
      );
      psgraph.processRputElements.call(this, el);
    },
    psdots(svg) {
      for (let i = 0; i < this.data.length; i += 2) {
        svg.append("svg:circle").attr("cx", this.data[i]).attr("cy", this.data[i + 1]).attr("r", dotRadius(this)).style("fill", this.linecolor).style("stroke", "none");
      }
    },
    /**
     * A PSTricks grid is three things, not one: fine subdivision lines, a heavier
     * line on each unit, and the coordinate numbered along the left and bottom
     * edges. Only the unit lines were drawn, in `linecolor` — which `gridcolor`
     * could not override — so a grid was a flat mesh with no reading on it.
     */
    psgrid(svg) {
      const x0 = this.x0, y0 = this.y0, x1 = this.x1, y1 = this.y1;
      const gridcolor = this.gridcolor ?? this.linecolor;
      const gridwidth = dimension(this.gridwidth, 0.8);
      const subdiv = Math.max(0, Math.floor(Number(this.subgriddiv ?? 5)));
      const subcolor = this.subgridcolor ?? "gray";
      const subwidth = dimension(this.subgridwidth, 0.4);
      const rule = (a, b, c, d, color, width) => {
        svg.append("svg:line").attr("x1", a).attr("y1", b).attr("x2", c).attr("y2", d).style("stroke", color).style("stroke-width", width).style("stroke-opacity", 1);
      };
      const rungs = (lo, hi, origin, step) => {
        if (!(step > 0) || !isFinite(step)) return [];
        const out = [];
        for (let v = origin; v <= hi + 1e-6; v += step) out.push(v);
        for (let v = origin - step; v >= lo - 1e-6; v -= step) out.unshift(v);
        return out;
      };
      const ox = this.originX ?? x0;
      const oy = this.originY ?? y0;
      if (subdiv > 1) {
        for (const x of rungs(x0, x1, ox, this.xunit / subdiv)) rule(x, y0, x, y1, subcolor, subwidth);
        for (const y of rungs(y0, y1, oy, this.yunit / subdiv)) rule(x0, y, x1, y, subcolor, subwidth);
      }
      const xs = rungs(x0, x1, ox, this.xunit);
      const ys = rungs(y0, y1, oy, this.yunit);
      for (const x of xs) rule(x, y0, x, y1, gridcolor, gridwidth);
      for (const y of ys) rule(x0, y, x1, y, gridcolor, gridwidth);
      const labels = this.gridlabels ?? 10;
      if (labels === "none" || Number(labels) === 0) return;
      const size = dimension(labels, 10);
      const labelcolor = this.gridlabelcolor ?? "black";
      const text = (s, x, y, anchor) => {
        svg.append("svg:text").attr("x", x).attr("y", y).attr("text-anchor", anchor).attr("font-size", size).attr("font-family", "serif").style("fill", labelcolor).text(s);
      };
      const round = (n) => Math.abs(n) < 1e-9 ? 0 : Number(n.toFixed(4));
      const env = this.global || {};
      const belowY = Math.min(y1 + size + 4, (env.h ?? 0) * (env.yunit ?? 1) - 2);
      const leftX = Math.max(x0 - 4, size);
      for (const x of xs) text(String(round(x / env.xunit - env.w + env.x1)), x, belowY, "middle");
      for (const y of ys) text(String(round(env.y1 - y / env.yunit)), leftX, y + size / 3, "end");
    },
    psellipse(svg) {
      svg.append("svg:ellipse").attr("cx", this.cx).attr("cy", this.cy).attr("rx", this.rx).attr("ry", this.ry).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this)).style("stroke-width", this.linewidth).style("stroke-opacity", 1).style("fill", resolveFill(this, svg));
    },
    psbezier(svg) {
      const d = "M " + this.x1 + " " + this.y1 + " C " + this.x2 + " " + this.y2 + ", " + this.x3 + " " + this.y3 + ", " + this.x4 + " " + this.y4;
      svg.append("svg:path").attr("d", d).style("stroke-width", this.linewidth).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this)).style("stroke-opacity", 1).style("fill", resolveFill(this, svg));
    },
    pscurve(svg) {
      const d = buildCurvePath(this.data, this.endpoints ? "endpoints" : this.closed ? "closed" : "open", this);
      if (!d) return;
      svg.append("svg:path").attr("d", d).style("stroke-width", this.linewidth).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this)).style("stroke-opacity", 1).style("fill", resolveFill(this, svg));
    },
    psecurve: curveRenderer,
    psccurve: curveRenderer,
    pswedge(svg) {
      const { delta, large, sweep, full } = arcFlags(this.angleA, this.angleB);
      const d = full || delta === 0 ? fullCirclePath(this.cx, this.cy, this.r) : "M " + this.cx + " " + this.cy + " L " + this.A.x + " " + this.A.y + " A " + this.r + " " + this.r + " 0 " + large + " " + sweep + " " + this.B.x + " " + this.B.y + " Z";
      svg.append("svg:path").attr("d", d).style("stroke-width", this.linewidth).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this)).style("stroke-opacity", 1).style("fill", resolveFill(this, svg));
    },
    pscustom(svg) {
      const filled = hasFill(this);
      let d = "";
      let started = false;
      (this.commands || []).forEach((cmd) => {
        const data = cmd.data;
        if (!data) return;
        if (cmd.key === "moveto") {
          d += " M " + data.x + " " + data.y;
          started = true;
          return;
        }
        if (cmd.key === "lineto") {
          if (!started) {
            d += "M " + data.x + " " + data.y;
            started = true;
            return;
          }
          d += " L " + data.x + " " + data.y;
          return;
        }
        if (cmd.key === "curveto") {
          if (!started) {
            d += "M " + data.x1 + " " + data.y1;
            started = true;
          }
          d += " C " + data.x1 + " " + data.y1 + ", " + data.x2 + " " + data.y2 + ", " + data.x + " " + data.y;
          return;
        }
        if (cmd.key === "closepath") {
          if (started) d += " Z";
          return;
        }
        if (cmd.key === "psline" || cmd.key === "userline" || cmd.key === "psbezier") {
          if (cmd.key === "psbezier") {
            if (!started) {
              d += "M " + data.x1 + " " + data.y1;
              started = true;
            }
            d += " C " + data.x2 + " " + data.y2 + ", " + data.x3 + " " + data.y3 + ", " + data.x4 + " " + data.y4;
            return;
          }
          const pts = data.points && data.points.length >= 2 ? data.points : [[data.x1, data.y1], [data.x2, data.y2]];
          let from = 0;
          if (!started) {
            d += "M " + pts[0][0] + " " + pts[0][1];
            started = true;
            from = 1;
          }
          for (let i = from; i < pts.length; i++) d += " L " + pts[i][0] + " " + pts[i][1];
        } else if (cmd.key === "psframe") {
          if (!started) {
            d += "M " + data.x1 + " " + data.y1;
            started = true;
          }
          d += " L " + data.x2 + " " + data.y1 + " L " + data.x2 + " " + data.y2 + " L " + data.x1 + " " + data.y2 + " Z";
        } else if (cmd.key === "pspolygon" || cmd.key === "pscurve") {
          const pts = data.data || [];
          if (pts.length < 2) return;
          if (!started) {
            d += "M " + pts[0] + " " + pts[1];
            started = true;
          }
          for (let i = 2; i < pts.length; i += 2) d += " L " + pts[i] + " " + pts[i + 1];
          d += " Z";
        }
      });
      if (!started) return;
      if (filled) d += " Z";
      svg.append("svg:path").attr("d", d).style("stroke-width", this.linewidth).style("stroke", resolveStroke(this)).style("stroke-dasharray", dashArray(this)).style("stroke-linecap", dashCap(this)).style("stroke-opacity", 1).style("fill", resolveFill(this, svg));
    },
    processRputElements(el) {
      if (!el || typeof el.querySelectorAll !== "function") {
        console.warn("RPUT: Invalid container for RPUT processing");
        return;
      }
      if (!this.plot || !Array.isArray(this.plot.rput)) {
        console.warn("RPUT: No RPUT data to process");
        return;
      }
      try {
        const existingElements = el.querySelectorAll(".math[data-rput-x]");
        let cleanupCount = 0;
        existingElements.forEach((element) => {
          try {
            element.style.visibility = "hidden";
            element.remove();
            cleanupCount++;
          } catch (error) {
            console.warn("RPUT: Error removing existing element", error);
          }
        });
        if (cleanupCount > 0) {
          console.log(`RPUT: Cleaned up ${cleanupCount} existing elements`);
        }
        requestAnimationFrame(() => {
          psgraph.renderRputElements.call(this, el);
        });
      } catch (error) {
        console.error("RPUT: Error during cleanup", error);
        psgraph.renderRputElements.call(this, el);
      }
    },
    renderRputElements(el) {
      if (!this.plot?.rput || this.plot.rput.length === 0) {
        return;
      }
      console.log(`RPUT: Rendering ${this.plot.rput.length} elements`);
      const renderPromises = [];
      this.plot.rput.forEach((rput, index) => {
        try {
          if (!rput || !rput.data) {
            console.warn(`RPUT: Invalid RPUT data at index ${index}`, rput);
            return;
          }
          rput.data.global = this.env;
          const renderPromise = new Promise((resolve) => {
            try {
              setTimeout(() => {
                psgraph.rput.call(rput.data, el);
                resolve();
              }, index * 10);
            } catch (error) {
              console.error(`RPUT: Error rendering element ${index}`, error);
              resolve();
            }
          });
          renderPromises.push(renderPromise);
        } catch (error) {
          console.error(`RPUT: Error processing element ${index}`, error);
        }
      });
      Promise.all(renderPromises).then(() => {
        console.log("RPUT: All elements rendered successfully");
      }).catch((error) => {
        console.error("RPUT: Error in batch rendering", error);
      });
    }
  };
  var psgraph_default = psgraph;

  // ../latex2js/src/lib/environments.ts
  var environments = ["pspicture", "verbatim", "enumerate", "print", "nicebox", "itemize", "description"];
  var environments_default = environments;

  // ../latex2js/src/lib/ignore.ts
  var ignore = [
    /^\%/,
    /\\begin\{document\}/,
    /\\end\{document\}/,
    /\\begin\{interactive\}/,
    /\\end\{interactive\}/,
    /\\usepackage/,
    /\\documentclass/,
    /\\tableofcontents/,
    /\\author/,
    /\\date/,
    /\\maketitle/,
    /\\title/,
    /\\pagestyle/,
    /\\smallskip/,
    /\\medskip/,
    /\\bigskip/,
    /\\nobreak/,
    /\\begin\{center\}/,
    /\\end\{center\}/
  ];
  var ignore_default = ignore;

  // ../latex2js/src/lib/parser.ts
  var pegParser = __toESM(require_parser());

  // ../latex2js/src/lib/dialect.ts
  var CSS_ONLY_COLORS = ["lightblue", "lightgray", "lightgrey", "lightgreen", "darkblue", "darkgreen", "pink", "gold", "silver", "navy", "teal", "lime", "aqua", "fuchsia"];
  var LATEX2JS_ONLY_COMMANDS = {
    userline: "draws a line the reader can drag; PSTricks has no interactive graphics",
    uservariable: "binds a value to the pointer position; PSTricks has no such binding",
    slider: "renders a control the reader can move; PSTricks has no such control"
  };
  function dialectUses(name, raw, options) {
    const uses = [];
    const only = LATEX2JS_ONLY_COMMANDS[name];
    if (only) uses.push({ construct: `\\${name}`, detail: only });
    const bare = /\[([^\]]*)\]/.exec(raw);
    if (bare) {
      for (const part of bare[1].split(",")) {
        const token = part.trim();
        if (token && !token.includes("=")) {
          uses.push({
            construct: "bare option flag",
            detail: `\`${token}\` has no value; PSTricks requires \`${token}=true\``
          });
        }
      }
    }
    if (options) {
      for (const key of ["linecolor", "fillcolor", "hatchcolor", "gridcolor"]) {
        const value = String(options[key] ?? "").trim().toLowerCase();
        if (CSS_ONLY_COLORS.indexOf(value) !== -1) {
          uses.push({
            construct: "CSS colour name",
            detail: `\`${value}\` is a browser colour; xcolor does not define it`
          });
        }
      }
      if (options.plotpoints !== void 0 && Number(options.plotpoints) === 1) {
        uses.push({
          construct: "plotpoints=1",
          detail: "PSTricks requires at least 2 samples"
        });
      }
    }
    if (name === "psplot") uses.push(...plotBodyUses(raw, options));
    return uses;
  }
  function plotBodyUses(raw, options) {
    const uses = [];
    const groups = raw.match(/\{([^{}]*)\}/g) || [];
    const bodies = groups.map((g) => g.slice(1, -1));
    const declaredAlgebraic = String(options?.algebraic ?? "").toLowerCase() === "true";
    if (!declaredAlgebraic) {
      uses.push({
        construct: "infix plot body",
        detail: "read as an infix expression; PSTricks reads RPN PostScript unless algebraic=true"
      });
    }
    const body = bodies[bodies.length - 1] ?? "";
    if (/\bpow\s*\(/.test(body)) {
      uses.push({ construct: "pow()", detail: "PSTricks has no pow function, only the ^ operator" });
    }
    if (/\blog\s*\(/.test(body)) {
      uses.push({ construct: "log()", detail: "natural log here, base 10 in PSTricks" });
    }
    for (const bound of bodies.slice(0, -1)) {
      if (bound.trim() && !/^-?[\d.]+$/.test(bound.trim())) {
        uses.push({
          construct: "variable plot bound",
          detail: `\`${bound.trim()}\` is an expression; PSTricks needs a literal number`
        });
      }
    }
    return uses;
  }

  // ../latex2js/src/lib/counters.ts
  var SECTION_LEVELS = ["section", "subsection", "subsubsection"];
  var Counters = class {
    constructor() {
      this.sections = SECTION_LEVELS.map(() => 0);
      this.environments = {};
    }
    /** Starts a fresh document. */
    reset() {
      this.sections = SECTION_LEVELS.map(() => 0);
      this.environments = {};
    }
    /**
     * Advances a sectioning level and returns its number.
     *
     * Deeper levels reset, so a new section restarts subsection numbering. A
     * subsection appearing before any section reports `0.1`, which is what LaTeX
     * does rather than an error — the document is odd, not broken.
     *
     * @param level - which sectioning level is starting
     * @returns the dotted number, such as `2.3`
     */
    section(level) {
      const depth = SECTION_LEVELS.indexOf(level);
      this.sections[depth] += 1;
      for (let i = depth + 1; i < this.sections.length; i++) this.sections[i] = 0;
      return this.sections.slice(0, depth + 1).join(".");
    }
    /**
     * Advances the counter for a theorem-like environment and returns its number.
     *
     * Each kind counts independently — Theorem 1 and Lemma 1 can both exist —
     * which is what a plain `\newtheorem{name}{Name}` declaration gives.
     *
     * @param name - the environment name, such as `theorem`
     * @returns the next number for that kind
     */
    environment(name) {
      this.environments[name] = (this.environments[name] ?? 0) + 1;
      return this.environments[name];
    }
  };

  // ../latex2js/src/lib/parser.ts
  var PSSET_NON_STYLE = /* @__PURE__ */ new Set(["unit", "runit", "xunit", "yunit", "dialect"]);
  var DEFINECOLOR_RE = /\\definecolor\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}/;
  var MATH_ENVIRONMENT = /\\begin\{((?:align|alignat|aligned|alignedat|array|cases|equation|eqnarray|gather|gathered|matrix|[bBpPvV]matrix|multline|smallmatrix|split)\*?)\}/;
  var TEXT_TOKENS = /<!--.*?(?:-->|$)|<(\/?)([a-zA-Z][\w:-]*)(?=[\s/>])(?:[^<>"']|"[^"]*"|'[^']*')*>|\\(?:href\{[^}]*\}(?=\{)|begin\{[\w*]+\}|end\{[\w*]+\}|.)|\$\$?|[{}]/g;
  var AUTHOR_FORMATTING = /^(?:ul|ol|li|em|i|strong|b|h[1-6]|p|br)$/;
  var VOID_TAG = /^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/;
  function mathCloser(token, remaining) {
    if (token === "$") {
      let depth = 0;
      const next = remaining.find(([value]) => {
        if (value === "{") depth++;
        if (value === "}") depth--;
        return depth === 0 && (value === "$" || value === "$$");
      });
      return next?.[0] === "$" ? "$" : void 0;
    }
    if (token === "$$") return "$$";
    if (token === "\\(") return "\\)";
    if (token === "\\[") return "\\]";
    const environment = token.match(MATH_ENVIRONMENT)?.[1];
    return environment ? "\\end{" + environment + "}" : void 0;
  }
  function pssetStyle(declared) {
    const style = {};
    for (const [key, value] of Object.entries(declared || {})) {
      if (PSSET_NON_STYLE.has(key)) continue;
      if (value === void 0) continue;
      style[key] = value;
    }
    return style;
  }
  function applyPsset(data, style, raw) {
    if (!data || !style) return;
    const bracket = typeof raw === "string" ? raw.match(/\[([^\]]*)\]/) : null;
    const inline = bracket ? bracket[1].split(",").map((p) => p.split("=")[0].trim()) : [];
    for (const [key, value] of Object.entries(style)) {
      if (inline.indexOf(key) !== -1) continue;
      data[key] = value;
    }
  }
  function envForUnits(env, units) {
    if (!env || !units) return env;
    const xunit = Number(units.xunit);
    const yunit = Number(units.yunit);
    const sameX = !isFinite(xunit) || xunit === env.xunit;
    const sameY = !isFinite(yunit) || yunit === env.yunit;
    const sameR = !isFinite(Number(units.runit)) || Number(units.runit) === env.runit;
    if (sameX && sameY && sameR) return env;
    const scaled = { ...env };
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
  function braceGroup(raw) {
    if (typeof raw !== "string") return "";
    const start = raw.indexOf("{");
    if (start === -1) return "";
    let depth = 0;
    for (let i = start; i < raw.length; i++) {
      if (raw[i] === "{") depth++;
      else if (raw[i] === "}" && --depth === 0) return raw.slice(start + 1, i);
    }
    return "";
  }
  function nonFiniteFields(value, path = "", depth = 0) {
    if (depth > 4 || value === null || value === void 0) return [];
    if (typeof value === "number") return isFinite(value) ? [] : [path || "value"];
    if (Array.isArray(value)) {
      return value.flatMap(
        (v, i) => typeof v === "number" && !isFinite(v) ? [`${path}[${i}]`] : nonFiniteFields(v, `${path}[${i}]`, depth + 1)
      );
    }
    if (typeof value !== "object") return [];
    return Object.entries(value).filter(([k]) => k !== "global" && k !== "env").flatMap(([k, v]) => nonFiniteFields(v, path ? `${path}.${k}` : k, depth + 1));
  }
  var Parser2 = class {
    constructor(LaTeX2JS) {
      /**
       * True after walking a command or environment node: neither consumes the
       * newline that ends the source line it closes on, so the next empty Line
       * node is that EOL — not a blank line — and must not become a paragraph
       * break.
       */
      this.pendingEol = false;
      this.mathLines = [];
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
        "",
        "units=1cm,linecolor=black,linestyle=solid,fillstyle=none"
      ]);
      this.style = pssetStyle(this.settings);
      this.diagnostics = [];
      this.dialect = normalizeDialect(LaTeX2JS.dialect) ?? "pstricks";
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
    sectionNumber(level, raw) {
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
    environmentNumber(name, raw) {
      if (/\{[a-z]+\*\}/.test(raw)) return null;
      return this.counters.environment(name);
    }
    // -------------------------------------------------------------------------
    // Public API
    // -------------------------------------------------------------------------
    parse(text) {
      this.diagnostics = [];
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
    parseTree(text) {
      try {
        return pegParser.parse(text);
      } catch (err) {
        const loc = err.location || { start: { line: 1, column: 1 } };
        this.diagnostics.push({
          severity: "error",
          message: `parse error: ${err.message || String(err)}`,
          line: loc.start.line,
          column: loc.start.column
        });
        return [{ kind: "raw", text }];
      }
    }
    // -------------------------------------------------------------------------
    // Tree walk
    // -------------------------------------------------------------------------
    walk(segments) {
      this.objects = [];
      this.environment = { type: "math", lines: [] };
      this.pendingEol = false;
      this.mathLines = [];
      segments.forEach((seg) => this.walkSegment(seg));
      this.newEnvironment("math");
    }
    walkSegment(seg) {
      if (seg.kind === "raw") {
        seg.text.split("\n").forEach((line) => this.pushMathLine(line));
        return;
      }
      switch (seg.kind) {
        case "line":
          this.walkContent(seg);
          break;
        case "env":
          this.walkEnv(seg);
          break;
        case "strayEnd":
          if (this.isIgnored(seg.raw)) return;
          this.diagnose("warning", `unexpected \\end{${seg.name}}`, seg.loc);
          break;
      }
    }
    walkEnv(env) {
      const name = env.name;
      if (this.isIgnoredEnv(name)) {
        env.content.forEach((c) => this.walkContent(c));
        return;
      }
      const structural = env.verbatim || !!this.Delimiters[name];
      if (!structural) {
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
          this.diagnose("warning", `unclosed \\begin{${name}}`, env.begin.loc);
        }
        return;
      }
      this.newEnvironment(name);
      if (!env.verbatim) this.metaData(name, env);
      if (env.verbatim) {
        const v = env.content[0];
        this.environment.lines = v && v.kind === "verbatim" ? v.text.split("\n") : [];
      } else if (name.match(/pspicture/)) {
        this.environment.commands = [];
        env.content.forEach((c) => this.walkContent(c));
      } else {
        this.walkTextContent(env.content);
      }
      if (env.end && env.end.name !== name) {
        this.diagnose(
          "warning",
          `\\end{${env.end.name}} does not match \\begin{${name}}`,
          env.end.loc
        );
      } else if (!env.end) {
        this.diagnose("warning", `unclosed environment '${name}'`, env.begin.loc);
      }
      this.newEnvironment("math");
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
    walkTextContent(content) {
      let pending = [];
      const flush = () => {
        if (!pending.length) return;
        const text = pending.map((n) => n.kind === "line" ? this.lineToString(n) : n.raw).join("");
        pending = [];
        this.pushMathLine(text);
      };
      content.forEach((node) => {
        if (node.kind === "env") {
          flush();
          this.walkEnv(node);
          this.pendingEol = true;
          return;
        }
        if (node.kind === "line" && node.parts.length === 0) {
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
        if (node.kind === "line") flush();
      });
      flush();
    }
    /**
     * Walk one node of environment content. Behavior depends on the current
     * environment: inside pspicture we collect commands (and raw lines) for plot
     * extraction; elsewhere lines go through the text/header passes.
     */
    walkContent(node) {
      const inPspicture = this.inPspicture();
      switch (node.kind) {
        case "line": {
          const allComments = node.parts.length > 0 && node.parts.every((p) => p.kind === "comment");
          if (allComments) return;
          if (node.parts.length === 0) {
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
        case "command": {
          if (node.name === "psset") {
            this.parseUnits(node.raw);
            return;
          }
          if (inPspicture) {
            node.settings = { ...this.style };
            node.units = {
              xunit: this.settings.xunit,
              yunit: this.settings.yunit,
              runit: this.settings.runit
            };
            this.environment.commands.push(node);
          } else {
            this.pushMathLine(node.raw);
            this.pendingEol = true;
          }
          break;
        }
        case "env":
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
    lineToString(line) {
      return line.parts.filter((p) => p.kind !== "comment").map((p) => p.kind === "char" ? p.c : p.raw).join("");
    }
    // -------------------------------------------------------------------------
    // Line handling
    // -------------------------------------------------------------------------
    inPspicture() {
      return !!(this.environment && this.environment.type.match(/pspicture/));
    }
    pushBlankLine(inPspicture) {
      if (inPspicture) return;
      if (this.inPspicture()) return;
      this.pushBlankTextLine();
    }
    pushBlankTextLine() {
      if (this.environment.type === "math") this.mathLines.push("");
      else this.environment.lines.push("<br>");
    }
    pushMathLine(text) {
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
      if (this.environment.type === "math") {
        this.mathLines.push(text);
      } else {
        const processed = this.parseText(text);
        if (processed.trim().length) this.environment.lines.push(processed);
      }
    }
    /** Raw line inside a pspicture: no text/header transforms (they corrupt
     *  PSTricks content). */
    pushLine(line) {
      var add = true;
      this.Ignore.forEach((exp) => {
        if (exp.test(line)) {
          add = false;
        }
      });
      if (add && typeof line === "string" && line.trim().length) {
        if (this.PSTricks.Expressions.psset.test(line)) {
          this.parseUnits(line);
        } else if (DEFINECOLOR_RE.test(line)) {
          this.parseDefineColor(line);
        } else {
          this.environment.lines.push(line);
        }
      }
    }
    isIgnored(line) {
      return this.Ignore.some((exp) => exp.test(line));
    }
    isIgnoredEnv(name) {
      return this.isIgnored("\\begin{" + name + "}");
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
    paragraphize(lines) {
      const isBlock = (l) => /^\s*<\/?(h[1-6]|ul|ol|li|p|div|table|blockquote|pre|figure)\b/i.test(l);
      const out = [];
      let para = [];
      let mathEnv = null;
      let mathEnd;
      let mathDepth = 0;
      let displayInParagraph = false;
      let authorBlock;
      const flush = () => {
        if (!para.length) return;
        out.push('<p class="para">' + para.join("\n") + "</p>");
        para = [];
      };
      const tokenLines = lines.map((line) => [...line.matchAll(TEXT_TOKENS)]);
      for (const [lineIndex, line] of lines.entries()) {
        const wasInMath = !!mathEnd;
        const wasInline = mathEnd === "$" || mathEnd === "\\)";
        const matches = tokenLines[lineIndex];
        for (const [index, match] of matches.entries()) {
          if (mathEnd) {
            if (match[0] === "{") mathDepth++;
            if (match[0] === "}") mathDepth = Math.max(0, mathDepth - 1);
            if (match[0] === mathEnd && mathDepth === 0) mathEnd = void 0;
          } else {
            mathEnd = mathCloser(match[0], match[0] === "$" ? this.remainingMathTokens(lines, tokenLines, lineIndex, index) : []);
          }
        }
        if (wasInMath || mathEnd) {
          const closesInlineIntoNamedBlock = wasInline && /^\\end\{(?:align|alignat|equation|eqnarray|gather|multline)\*?\}$/.test(mathEnd ?? "");
          if (!mathEnv && !closesInlineIntoNamedBlock && (wasInline || displayInParagraph || mathEnd === "$" || mathEnd === "\\)")) {
            if (line !== "<br>") para.push(line);
            displayInParagraph = !!mathEnd && mathEnd !== "$" && mathEnd !== "\\)";
            continue;
          }
          if (!mathEnv) {
            flush();
            mathEnv = [];
          }
          if (line !== "<br>") mathEnv.push(line);
          if (!mathEnd) {
            out.push(mathEnv.join("\n"));
            mathEnv = null;
          }
          continue;
        }
        if (this.allowAuthorFormatting && authorBlock && !isBlock(line)) {
          out.push(line);
          if (line.includes("</" + authorBlock + ">")) authorBlock = void 0;
          continue;
        }
        if (line === "<br>") {
          flush();
          continue;
        }
        if (isBlock(line)) {
          flush();
          out.push(line);
          if (this.allowAuthorFormatting) {
            const tag = line.match(/^\s*<(p|li|h[1-6])>/)?.[1];
            authorBlock = tag && !line.includes("</" + tag + ">") ? tag : void 0;
          }
          continue;
        }
        para.push(line);
      }
      if (mathEnv) out.push(mathEnv.join("\n"));
      flush();
      return out;
    }
    newEnvironment(type) {
      if (this.mathLines.length) {
        const lines = this.mathLines;
        const tokenLines = lines.map((line) => [...line.matchAll(TEXT_TOKENS)]);
        const formatting = this.authorFormattingTokens(lines, tokenLines);
        this.environment.lines = lines.map((line, index) => {
          if (!line) return "<br>";
          return this.parseText(line, tokenLines[index].filter((token) => formatting.has(token)));
        }).filter((line) => line.trim().length);
        this.mathLines = [];
      }
      if (this.environment && (this.environment.lines.length || this.environment.type !== "math")) {
        this.environment.settings = { ...this.settings };
        if (this.environment.type === "math") {
          this.environment.lines = this.paragraphize(this.environment.lines);
        }
        this.objects.push(this.environment);
      }
      this.environment = {
        type,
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
    parseDefineColor(text, loc) {
      const m = String(text || "").match(DEFINECOLOR_RE);
      if (!m) return;
      if (!defineColor(m[1], m[2], m[3])) {
        this.diagnose(
          "warning",
          `\\definecolor{${m[1]}}: the ${JSON.stringify(m[2])} model with ${JSON.stringify(m[3])} is not one this understands; the colour is left undefined`,
          loc
        );
      }
    }
    parseUnits(line) {
      var m = line.replace(/\n/g, " ").match(this.PSTricks.Expressions.psset);
      const declared = this.PSTricks.Functions.psset.call(this, m);
      if (declared.dialect) this.dialect = declared.dialect;
      Object.assign(this.settings, declared);
      Object.assign(this.style, pssetStyle(declared));
    }
    metaData(environment, envNode) {
      if (this.PSTricks.Expressions.hasOwnProperty(environment)) {
        this.environment.match = envNode.begin.raw.replace(/\n/g, " ").match(this.PSTricks.Expressions[environment]);
        if (!this.environment.match) {
          this.diagnose(
            "error",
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
          if (typeof this.environment.env.xunit === "undefined") {
            this.environment.env.xunit = this.settings.xunit;
          }
          if (typeof this.environment.env.yunit === "undefined") {
            this.environment.env.yunit = this.settings.yunit;
          }
          if (typeof this.environment.env.runit === "undefined") {
            this.environment.env.runit = this.settings.runit;
          }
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
    parsePSTricks(commands, env) {
      var plot = {};
      const entries = Object.entries(this.PSTricks.Expressions);
      entries.forEach(([k, _exp]) => {
        plot[k] = [];
      });
      const elements = [];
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
    extractCommands(commands, env, plot, elements) {
      commands.forEach((node) => {
        const k = node.name;
        const exp = this.PSTricks.Expressions[k];
        if (!exp) {
          this.diagnose("warning", `unknown command \\${k} in pspicture`, node.loc);
          return;
        }
        const raw = node.raw.replace(/\n/g, " ");
        const m = raw.match(exp);
        if (!m) {
          this.diagnose(
            "warning",
            `could not parse \\${k}: ${JSON.stringify(node.raw)}`,
            node.loc
          );
          return;
        }
        const cmdEnv = envForUnits(env, node.units);
        const data = this.PSTricks.Functions[k].call(cmdEnv, m);
        applyPsset(data, node.settings, node.raw);
        normalizeArrows(data);
        if (k === "multido") {
          this.expandMultido(data, env, plot, elements, node);
          return;
        }
        if (k === "pscustom" && data.body) {
          data.commands = this.extractCustomBody(data.body, cmdEnv);
        }
        if (k === "rput") {
          const children = this.extractCustomBody(braceGroup(node.raw), cmdEnv);
          if (children.length) {
            const originX = (cmdEnv.w - cmdEnv.x1) * cmdEnv.xunit;
            const originY = cmdEnv.y1 * cmdEnv.yunit;
            elements.push({
              name: "rputgroup",
              data: { dx: data.x - originX, dy: data.y - originY, children },
              match: m,
              fn: this.PSTricks.Functions[k],
              loc: node.loc
            });
            return;
          }
          if (typeof data.text === "string") {
            data.text = this.parseLabel(data.text);
          }
        }
        plot[k].push({ data, env, match: m, fn: this.PSTricks.Functions[k] });
        if (this.dialect === "pstricks") {
          for (const use of dialectUses(k, node.raw ?? "", data)) {
            this.diagnose(
              "warning",
              `${use.construct} is a LaTeX2JS extension: ${use.detail}. Declare \\psset{dialect=latex2js} if that is intended.`,
              node.loc
            );
          }
        }
        if (data && data.plotpointsIgnored !== void 0) {
          this.diagnose(
            "warning",
            `plotpoints=${data.plotpointsIgnored} needs at least 2 samples to mean anything; the default sampling was used instead`,
            node.loc
          );
        }
        const bad = nonFiniteFields(data);
        if (bad.length) {
          this.diagnose(
            "warning",
            `\\${k} produced no usable value for ${bad.join(", ")}; it will not be drawn`,
            node.loc
          );
        }
        elements.push({ name: k, data, match: m, fn: this.PSTricks.Functions[k], loc: node.loc });
        if (k === "psaxes" && plot[k].length > 0) {
          const axesData = plot[k][plot[k].length - 1].data;
          if (axesData && axesData.dx !== void 0) {
            env.dx = axesData.dx;
            env.dy = axesData.dy;
            env.origin = axesData.origin;
          }
        }
        if (k === "uservariable") {
          env.variables = env.variables || {};
          env.variables[data.name] = data.value;
        }
      });
    }
    /** Expand a \multido loop into its constituent commands. */
    expandMultido(data, env, plot, elements, node) {
      if (!data.variable || !(data.count > 0) || !data.body) return;
      const re = new RegExp("\\\\" + data.variable + "\\b", "g");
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
    extractCustomBody(body, env) {
      const out = [];
      const skip = ["rput", "slider", "psset", "pspicture", "pscustom", "multido", "uservariable"];
      this.commandNodesFrom(this.parseTree(body)).forEach((node) => {
        const k = node.name;
        if (skip.indexOf(k) !== -1) return;
        const exp = this.PSTricks.Expressions[k];
        if (!exp) return;
        const m = node.raw.replace(/\n/g, " ").match(exp);
        if (!m) return;
        try {
          const data = this.PSTricks.Functions[k].call(env, m);
          if (data) out.push({ key: k, data });
        } catch (err) {
        }
      });
      return out;
    }
    /**
     * Flatten parsed segments into an ordered list of command nodes, walking
     * into line parts and nested environments.
     */
    commandNodesFrom(segs) {
      const out = [];
      const walk = (seg) => {
        if (seg.kind === "command") out.push(seg);
        else if (seg.kind === "line") {
          (seg.parts || []).forEach((p) => {
            if (p.kind === "command") out.push(p);
          });
        } else if (seg.kind === "env") {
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
    parseTextExpression(_line, exp, k, contents) {
      var match = contents.match(exp);
      if (match) {
        return this.Text.Functions[k].call(this, match, contents);
      }
      return contents;
    }
    parseHeadersExpression(line, exp, k, contents) {
      var match = line.match(exp);
      if (match) {
        return this.Headers.Functions[k].call(this, match);
      }
      return contents;
    }
    parseText(line, formatting) {
      var contents = this.parseTextTransforms(line, formatting);
      Object.entries(this.Headers.Expressions).forEach(([k, exp]) => {
        contents = this.parseHeadersExpression(line, exp, k, contents);
      });
      return contents;
    }
    parseLabel(line) {
      var contents = "";
      var textStart = 0;
      var mathStart = -1;
      for (var i = 0; i < line.length; i++) {
        if (line[i] !== "$") {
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
    escapeText(text) {
      return this.escapeHtml ? text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") : text;
    }
    remainingMathTokens(lines, tokenLines, lineIndex, tokenIndex) {
      const rest = tokenLines[lineIndex].slice(tokenIndex + 1);
      for (let i = lineIndex + 1; i < lines.length && lines[i] && lines[i] !== "<br>"; i++) {
        const dollars = tokenLines[i].filter(([token]) => token === "$").length;
        if (dollars > 0 && dollars % 2 === 0) break;
        rest.push(...tokenLines[i]);
      }
      return rest;
    }
    authorFormattingTokens(lines, tokenLines) {
      const formatting = /* @__PURE__ */ new Set();
      if (!this.escapeHtml || !this.allowAuthorFormatting) return formatting;
      const stack = [];
      let mathEnd;
      let mathDepth = 0;
      let comment = false;
      for (const [lineIndex, matches] of tokenLines.entries()) {
        const line = lines[lineIndex];
        let commentEnd = -1;
        if (comment) {
          commentEnd = line.indexOf("-->");
          if (commentEnd < 0) continue;
          comment = false;
          commentEnd += 3;
        }
        for (const [index, match] of matches.entries()) {
          if (match.index < commentEnd) continue;
          const [token, close, spelling] = match;
          if (mathEnd) {
            if (token === "{") mathDepth++;
            if (token === "}") mathDepth = Math.max(0, mathDepth - 1);
            if (token === mathEnd && mathDepth === 0) mathEnd = void 0;
            continue;
          }
          if (token.startsWith("<!--")) {
            comment = !token.endsWith("-->");
            continue;
          }
          if (!spelling) {
            mathEnd = mathCloser(token, token === "$" ? this.remainingMathTokens(lines, tokenLines, lineIndex, index) : []);
            continue;
          }
          const name = spelling.toLowerCase();
          const parent = stack[stack.length - 1];
          const exact = AUTHOR_FORMATTING.test(name) && (token === "<" + close + name + ">" || token === "<br/>") && line[match.index - 1] !== "<" && line[match.index + token.length] !== ">";
          if (VOID_TAG.test(name)) {
            if (exact && !close && parent?.valid !== false) {
              if (parent) parent.tokens.push(match);
              else formatting.add(match);
            }
          } else if (!close) {
            if (token.endsWith("/>")) continue;
            stack.push({ name, valid: exact && parent?.valid !== false, tokens: [match] });
          } else {
            const open = stack.map((tag) => tag.name).lastIndexOf(name);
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
    escapeProse(text, formatting) {
      let result = "";
      let end = 0;
      for (const match of formatting) {
        const start = match.index;
        const token = match[0];
        result += this.escapeText(text.slice(end, start));
        result += token === "<br>" ? "<br/>" : token;
        end = start + token.length;
      }
      return result + this.escapeText(text.slice(end));
    }
    parseTextTransforms(line, formatting) {
      var contents = formatting ? this.escapeProse(line, formatting) : this.escapeText(line);
      Object.entries(this.Text.Expressions).forEach(([k, exp]) => {
        contents = this.parseTextExpression(line, exp, k, contents);
      });
      return contents;
    }
    // -------------------------------------------------------------------------
    // Diagnostics
    // -------------------------------------------------------------------------
    diagnose(severity, message, loc) {
      this.diagnostics.push({
        severity,
        message,
        line: loc ? loc.line : void 0,
        column: loc ? loc.column : void 0
      });
    }
  };
  var parser_default = Parser2;

  // ../latex2js/src/index.ts
  var LaTeX2HTML5 = class {
    constructor(Text = text_default, Headers = headers_default, Environments = environments_default, Ignore = ignore_default, PSTricks = pstricks_default, Views = {}) {
      this.lastDiagnostics = [];
      /**
       * Which language documents are read as, when they do not declare one.
       *
       * An application that only ever renders LaTeX2JS content sets this once
       * rather than editing every document; a document's own
       * `\psset{dialect=...}` still overrides it. Defaults to `pstricks`, so an
       * undeclared extension is reported rather than passing unnoticed.
       */
      this.dialect = "pstricks";
      this.escapeHtml = false;
      this.allowAuthorFormatting = false;
      this.Text = Text;
      this.Headers = Headers;
      this.Environments = Environments;
      this.Ignore = Ignore;
      this.PSTricks = PSTricks;
      this.Views = Views;
      this.Delimiters = {};
      Environments.forEach((name) => {
        this.addEnvironment(name);
      });
    }
    addEnvironment(name) {
      var delim = {
        begin: new RegExp("\\\\begin\\{" + name + "\\}"),
        end: new RegExp("\\\\end\\{" + name + "\\}")
      };
      this.Delimiters[name] = delim;
    }
    addView(name, _options) {
      this.addEnvironment(name);
    }
    addText(name, exp, func) {
      this.Text.Expressions[name] = exp;
      this.Text.Functions[name] = func;
    }
    addHeaders(name, begin, end) {
      var exp = {};
      var beginHash = name + "begin";
      var endHash = name + "end";
      exp[beginHash] = new RegExp("\\\\begin\\{" + name + "\\}");
      exp[endHash] = new RegExp("\\\\end\\{" + name + "\\}");
      Object.assign(this.Headers.Expressions, exp);
      var fns = {};
      fns[beginHash] = function() {
        return begin || "";
      };
      fns[endHash] = function() {
        return end || "";
      };
      Object.assign(this.Headers.Functions, fns);
    }
    getParser() {
      return new parser_default(this);
    }
    parse(text) {
      const parser = new parser_default(this);
      const parsed = parser.parse(text);
      this.lastDiagnostics = parser.diagnostics;
      parsed.forEach((element) => {
        if (!element.hasOwnProperty("type")) {
          throw new Error("no type!");
        }
      });
      return parsed;
    }
  };

  // ../mathjaxjs/src/index.ts
  var DEFAULT_SCRIPT_URL = "https://cdn.jsdelivr.net/npm/mathjax@4.1.3/tex-chtml.js";
  var DEFAULT_CONFIG = {
    tex: {
      inlineMath: [["$", "$"], ["\\(", "\\)"]],
      displayMath: [["$$", "$$"], ["\\[", "\\]"]],
      processEscapes: true,
      processEnvironments: true,
      // Number AMS environments — equation, align, gather — and resolve \label
      // and \ref against those numbers. Equation numbering stays with MathJax
      // rather than the parser: it already owns the math, and two systems
      // numbering the same document would disagree.
      tags: "ams",
      packages: ["base", "ams", "newcommand", "configmacros"]
    },
    chtml: {
      linebreaks: { automatic: true, width: "container" }
    },
    startup: {
      ready: () => {
        console.log("MathJax v3 startup ready");
      }
    }
  };
  function deepMerge(base, override) {
    if (override === void 0) return base;
    const mergeable = (v) => v !== null && typeof v === "object" && !Array.isArray(v) && typeof v !== "function";
    if (!mergeable(base) || !mergeable(override)) return override;
    const out = { ...base };
    for (const key of Object.keys(override)) {
      out[key] = mergeable(base[key]) && mergeable(override[key]) ? deepMerge(base[key], override[key]) : override[key];
    }
    return out;
  }
  var mathJaxInstance = null;
  var pendingCallbacks = [];
  var drainPendingCallbacks = () => {
    const callbacks = pendingCallbacks;
    pendingCallbacks = [];
    callbacks.forEach((cb) => cb());
  };
  var getMathJax = () => mathJaxInstance || globalThis.MathJax;
  var loadMathJax = async (callback = () => {
  }, config = DEFAULT_CONFIG) => {
    if (typeof window === "undefined") {
      callback();
      return;
    }
    const existing = globalThis.MathJax;
    if (existing && typeof existing.typesetPromise === "function") {
      mathJaxInstance = existing;
      callback();
      return;
    }
    if (typeof document !== "undefined" && document.getElementById("MathJax-script")) {
      pendingCallbacks.push(callback);
      return;
    }
    const { scriptURL = DEFAULT_SCRIPT_URL, ...mathjaxConfig } = config;
    const preconfigured = existing && typeof existing === "object" ? existing : {};
    const merged = deepMerge(
      deepMerge(DEFAULT_CONFIG, preconfigured),
      mathjaxConfig
    );
    try {
      globalThis.MathJax = {
        ...merged,
        startup: {
          ...merged.startup,
          ready: () => {
            globalThis.MathJax.startup.defaultReady();
            mathJaxInstance = globalThis.MathJax;
            if (merged.startup.ready) {
              merged.startup.ready();
            }
            callback();
            drainPendingCallbacks();
          }
        }
      };
      const script = document.createElement("script");
      script.src = scriptURL;
      script.async = true;
      script.id = "MathJax-script";
      script.onload = () => {
        console.log("MathJax v3 script loaded from CDN");
      };
      script.onerror = () => {
        console.error("Failed to load MathJax v3 from CDN");
        callback();
        drainPendingCallbacks();
      };
      document.head.appendChild(script);
    } catch (error) {
      console.error("Failed to load MathJax v3:", error);
      callback();
    }
  };

  // src/components/pspicture.ts
  function render(that) {
    const size = psgraph_default.getSize.call(that);
    const width = `${size.width}px`;
    const height = `${size.height}px`;
    const div = document.createElement("div");
    div.className = "pspicture";
    div.style.width = width;
    div.style.height = height;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    var svgEl = select(svg);
    that.$el = div;
    psgraph_default.pspicture.call(that, svgEl);
    div.appendChild(svg);
    const { env, plot } = that;
    const { sliders } = env;
    if (sliders && sliders.length) {
      sliders.forEach((slider) => {
        const { latex, scalar, variable, value, min, max } = slider;
        const onChange = (event) => {
          const target = event.target;
          var val = Number(target.value) / scalar;
          if (!env.variables) env.variables = {};
          env.variables[variable] = val;
          const redraw = that.redraw;
          if (typeof redraw === "function") {
            redraw({ changed: [variable] });
            return;
          }
          svgEl.selectAll(".psplot").remove();
          Object.entries(plot).forEach(([k, plotData]) => {
            if (k.match(/psplot/)) {
              plotData.forEach((data) => {
                const d = data.fn.call(data.env, data.match);
                if (psgraph_default[k] && d && svgEl) {
                  psgraph_default[k].call(d, svgEl);
                }
              });
            }
          });
        };
        const label = document.createElement("label");
        const text = document.createTextNode(latex);
        const input = document.createElement("input");
        input.setAttribute("min", String(min * scalar));
        input.setAttribute("max", String(max * scalar));
        input.setAttribute("type", "range");
        input.setAttribute("value", value);
        label.appendChild(text);
        label.appendChild(input);
        div.appendChild(label);
        input.addEventListener("input", (event) => {
          onChange(event);
        });
      });
    }
    return div;
  }

  // src/components/nicebox.ts
  function render2(that) {
    const span = document.createElement("span");
    span.className = "math nicebox";
    span.innerHTML = that.lines.join("\n");
    return span;
  }

  // src/components/enumerate.ts
  function render3(that) {
    const lines = that.lines.map((line) => {
      var m = line.match(/\\item (.*)/);
      if (m) {
        return "<li>" + m[1] + "</li>";
      } else {
        return line;
      }
    }).join("\n");
    const ul = document.createElement("ul");
    ul.className = "math";
    ul.innerHTML = lines;
    return ul;
  }

  // src/components/list.ts
  function itemizeLine(line) {
    var m = line.match(/\\item (.*)/);
    if (m) return "<li>" + m[1] + "</li>";
    return line;
  }
  function descriptionLine(line) {
    var m = line.match(/\\item\[([^\]]*)\]\s*(.*)/);
    if (m) return "<dt>" + m[1] + "</dt><dd>" + m[2] + "</dd>";
    return itemizeLine(line);
  }
  function render4(that) {
    const type = that.type || "enumerate";
    const convert = type === "description" ? descriptionLine : itemizeLine;
    const lines = that.lines.map(convert).join("\n");
    let el;
    if (type === "enumerate") {
      const ol = document.createElement("ol");
      ol.className = "math enumerate";
      ol.innerHTML = lines;
      el = ol;
    } else if (type === "description") {
      const dl = document.createElement("dl");
      dl.className = "math description";
      dl.innerHTML = lines;
      el = dl;
    } else {
      const ul = document.createElement("ul");
      ul.className = "math itemize";
      ul.innerHTML = lines;
      el = ul;
    }
    return el;
  }

  // src/components/verbatim.ts
  function render5(that) {
    var pre = document.createElement("pre");
    pre.className = "verbatim";
    pre.innerHTML = that.lines.join("\n");
    return pre;
  }

  // src/components/math.ts
  function render6(that) {
    const div = document.createElement("div");
    div.className = "math";
    div.innerHTML = that.lines.join("\n");
    return div;
  }

  // ../macros/src/index.ts
  var src_default2 = String.raw`
  $$
  % create the definition symbol
  \def\bydef{\stackrel{\Delta}{=}}
  %\def\circconv{\otimes}
  \def\circconv{\circledast}

  \newcommand{\qed}{\mbox{ } \Box}


  \newcommand{\infint}{\int_{-\infty}^{\infty}}

  % z transform
  \newcommand{\ztp}{ ~~ \mathop{\mathcal{Z}}\limits_{\longleftrightarrow} ~~ }
  \newcommand{\iztp}{ ~~ \mathop{\mathcal{Z}^{-1}}\limits_{\longleftrightarrow} ~~ }
  % fourier transform pair
  \newcommand{\ftp}{ ~~ \mathop{\mathcal{F}}\limits_{\longleftrightarrow} ~~ }
  \newcommand{\iftp}{ ~~ \mathop{\mathcal{F}^{-1}}\limits_{\longleftrightarrow} ~~ }
  % laplace transform
  \newcommand{\ltp}{ ~~ \mathop{\mathcal{L}}\limits_{\longleftrightarrow} ~~ }
  \newcommand{\iltp}{ ~~ \mathop{\mathcal{L}^{-1}}\limits_{\longleftrightarrow} ~~ }

  \newcommand{\ftrans}[1]{ \mathcal{F} \left\{#1\right\} }
  \newcommand{\iftrans}[1]{ \mathcal{F}^{-1} \left\{#1\right\} }
  \newcommand{\ztrans}[1]{ \mathcal{Z} \left\{#1\right\} }
  \newcommand{\iztrans}[1]{ \mathcal{Z}^{-1} \left\{#1\right\} }
  \newcommand{\ltrans}[1]{ \mathcal{L} \left\{#1\right\} }
  \newcommand{\iltrans}[1]{ \mathcal{L}^{-1} \left\{#1\right\} }


  % coordinate vector relative to a basis (linear algebra)
  \newcommand{\cvrb}[2]{\left[ \vec{#1} \right]_{#2} }
  % change of coordinate matrix (linear algebra)
  \newcommand{\cocm}[2]{ \mathop{P}\limits_{#2 \leftarrow #1} }
  % Transformed vector set
  \newcommand{\tset}[3]{\{#1\lr{\vec{#2}_1}, #1\lr{\vec{#2}_2}, \dots, #1\lr{\vec{#2}_{#3}}\}}
  % sum transformed vector set
  \newcommand{\tsetcsum}[4]{{#1}_1#2(\vec{#3}_1) + {#1}_2#2(\vec{#3}_2) + \cdots + {#1}_{#4}#2(\vec{#3}_{#4})}
  \newcommand{\tsetcsumall}[4]{#2\lr{{#1}_1\vec{#3}_1 + {#1}_2\vec{#3}_2 + \cdots + {#1}_{#4}\vec{#3}_{#4}}}
  \newcommand{\cvecsum}[3]{{#1}_1\vec{#2}_1 + {#1}_2\vec{#2}_2 + \cdots + {#1}_{#3}\vec{#2}_{#3}}


  % function def
  \newcommand{\fndef}[3]{#1:#2 \to #3}
  % vector set
  \newcommand{\vset}[2]{\{\vec{#1}_1, \vec{#1}_2, \dots, \vec{#1}_{#2}\}}
  % absolute value
  \newcommand{\abs}[1]{\left| #1 \right|}
  % vector norm
  \newcommand{\norm}[1]{\left|\left| #1 \right|\right|}
  % trans
  \newcommand{\trans}{\mapsto}
  % evaluate integral
  \newcommand{\evalint}[3]{\left. #1 \right|_{#2}^{#3}}
  % slist
  \newcommand{\slist}[2]{{#1}_{1},{#1}_{2},\dots,{#1}_{#2}}

  % vectors
  \newcommand{\vc}[1]{\textbf{#1}}

  % real
  \newcommand{\Real}[1]{{\Re \mit{e}\left\{{#1}\right\}}}
  % imaginary
  \newcommand{\Imag}[1]{{\Im \mit{m}\left\{{#1}\right\}}}

  \newcommand{\mcal}[1]{\mathcal{#1}}
  \newcommand{\bb}[1]{\mathbb{#1}}
  \newcommand{\N}{\mathbb{N}}
  \newcommand{\Z}{\mathbb{Z}}
  \newcommand{\Q}{\mathbb{Q}}
  \newcommand{\R}{\mathbb{R}}
  \newcommand{\C}{\mathbb{C}}
  \newcommand{\I}{\mathbb{I}}
  \newcommand{\Th}[1]{\mathop\mathrm{Th(#1)}}
  \newcommand{\intersect}{\cap}
  \newcommand{\union}{\cup}
  \newcommand{\intersectop}{\bigcap}
  \newcommand{\unionop}{\bigcup}
  \newcommand{\setdiff}{\backslash}
  \newcommand{\iso}{\cong}
  \newcommand{\aut}[1]{\mathop{\mathrm{Aut(#1)}}}
  \newcommand{\inn}[1]{\mathop{\mathrm{Inn(#1)}}}
  \newcommand{\Ann}[1]{\mathop{\mathrm{Ann(#1)}}}
  \newcommand{\dom}[1]{\mathop{\mathrm{dom} #1}}
  \newcommand{\cod}[1]{\mathop{\mathrm{cod} #1}}
  \newcommand{\id}{\mathrm{id}}
  \newcommand{\st}{\ |\ }
  \newcommand{\mbf}[1]{\mathbf{#1}}
  \newcommand{\enclose}[1]{\left\langle #1\right\rangle}
  \newcommand{\lr}[1]{\left( #1\right)}
  \newcommand{\lrsq}[1]{\left[ #1\right]}
  \newcommand{\op}{\mathrm{op}}
  \newcommand{\dotarr}{\dot{\rightarrow}}
  %Category Names:
  \newcommand{\Grp}{\mathbf{Grp}}
  \newcommand{\Ab}{\mathbf{Ab}}
  \newcommand{\Set}{\mathbf{Set}}
  \newcommand{\Matr}{\mathbf{Matr}}
  \newcommand{\IntDom}{\mathbf{IntDom}}
  \newcommand{\Field}{\mathbf{Field}}
  \newcommand{\Vect}{\mathbf{Vect}}

  \newcommand{\thm}[1]{\begin{theorem} #1 \end{theorem}}
  \newcommand{\clm}[1]{\begin{claim} #1 \end{claim}}
  \newcommand{\cor}[1]{\begin{corollary} #1 \end{corollary}}
  \newcommand{\ex}[1]{\begin{example} #1 \end{example}}
  \newcommand{\prf}[1]{\begin{proof} #1 \end{proof}}
  \newcommand{\prbm}[1]{\begin{problem} #1 \end{problem}}
  \newcommand{\soln}[1]{\begin{solution} #1 \end{solution}}
  \newcommand{\rmk}[1]{\begin{remark} #1 \end{remark}}
  \newcommand{\defn}[1]{\begin{definition} #1 \end{definition}}

  \newcommand{\ifff}{\Leftrightarrow}

  % For the set of reals and integers
  \newcommand{\rr}{\R}
  \newcommand{\reals}{\R}
  \newcommand{\ii}{\Z}
  \newcommand{\cc}{\C}
  \newcommand{\nn}{\N}
  \newcommand{\nats}{\N}

  % For bold terms to be indexed, but defined elsewhere.
  \newcommand{\strong}[1]{\textbf{#1}}

  % For set names: italics; in math mode, yields decent spacing.
  \newcommand{\set}[1]{\textit{#1}}

  $$
  `;

  // src/components/macros.ts
  function render7(_that) {
    var div = document.createElement("div");
    div.id = "latex-macros";
    div.style.display = "none";
    div.className = "verbatim";
    div.innerHTML = src_default2;
    return div;
  }

  // src/index.ts
  var ELEMENTS = { pspicture: render, nicebox: render2, enumerate: render3, itemize: render4, description: render4, verbatim: render5, math: render6, macros: render7 };
  function render8(tex, resolve, config) {
    const done = () => {
      const latex = new LaTeX2HTML5();
      const parsed = latex.parse(tex);
      const div = document.createElement("div");
      div.className = "latex-container";
      parsed && parsed.forEach && parsed.forEach((el) => {
        if (ELEMENTS.hasOwnProperty(el.type)) {
          const elementType = el.type;
          div.appendChild(ELEMENTS[elementType](el));
        }
      });
      resolve(div);
    };
    if (getMathJax()) {
      return done();
    }
    loadMathJax(done, config);
  }
  var init = (config) => {
    loadMathJax(void 0, config);
    document.querySelectorAll('script[type="text/latex"]').forEach((el) => {
      render8(
        el.innerHTML,
        (div) => {
          if (el.parentNode) {
            el.parentNode.insertBefore(div, el.nextSibling);
          }
        },
        config
      );
    });
  };
  return __toCommonJS(index_exports);
})();
