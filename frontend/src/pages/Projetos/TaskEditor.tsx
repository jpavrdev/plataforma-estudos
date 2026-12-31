import { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { HighlightStyle, StreamLanguage, indentService, indentUnit, syntaxHighlighting, type StreamParser } from '@codemirror/language';
import { indentWithTab } from '@codemirror/commands';
import { Prec, RangeSetBuilder, type Extension } from '@codemirror/state';
import { Decoration, EditorView, keymap } from '@codemirror/view';
import { tags } from '@lezer/highlight';

// The task's editor: CodeMirror (the same engine as the challenges), dressed in
// the game's palette. The old hand-made overlay let the caret drift from the
// painted text once a scrollbar showed up.

const KEYWORDS = {
  kotlin:
    'as break by catch class companion constructor continue do else false finally for fun get if in init interface is import null object open operator override package private protected public return set super this throw true try typealias val var vararg when while',
  go: 'break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var',
};

// Kotlin and Go share the brace family: // and /* */ comments, double-quoted
// strings, word keywords. There is no official mode for them in the bundle, so a
// small tokenizer covers what the tasks use.
type BraceyState = { inBlockComment: boolean };

function bracey(name: string, keywords: string): Extension {
  const words = new Set(keywords.split(' '));
  const parser: StreamParser<BraceyState> = {
    name,
    startState: () => ({ inBlockComment: false }),
    token(stream, state) {
      if (state.inBlockComment) {
        if (stream.skipTo('*/')) {
          stream.next();
          stream.next();
          state.inBlockComment = false;
        } else stream.skipToEnd();
        return 'comment';
      }
      if (stream.match('//')) {
        stream.skipToEnd();
        return 'comment';
      }
      if (stream.match('/*')) {
        state.inBlockComment = true;
        return 'comment';
      }
      if (stream.match(/"(?:[^"\\\n]|\\.)*"/)) return 'string';
      if (stream.match(/'(?:[^'\\\n]|\\.)*'/)) return 'string';
      if (stream.match(/[A-Za-z_][A-Za-z0-9_]*/)) return words.has(stream.current()) ? 'keyword' : null;
      if (stream.match(/[0-9][0-9A-Za-z_.]*/)) return 'number';
      stream.next();
      return null;
    },
    languageData: { commentTokens: { line: '//' }, indentOnInput: /^\s*[)}\]]/ },
  };
  // One unit deeper after an open bracket; back out when the line closes it.
  const indent = indentService.of((context, pos) => {
    const before = context.lineAt(pos, -1).text;
    const after = context.textAfterPos(pos, 1);
    let width = /^\s*/.exec(before)?.[0].length ?? 0;
    if (/[{[(]\s*$/.test(before)) width += context.unit;
    else if (/^\s*[}\])]+\s*$/.test(before) || /^\s*[}\])]/.test(after)) width -= context.unit;
    return Math.max(0, width);
  });
  return [StreamLanguage.define(parser), indent];
}

const LANGUAGES: Record<string, Extension> = {
  python: python(),
  kotlin: bracey('kotlin', KEYWORDS.kotlin),
  go: bracey('go', KEYWORDS.go),
};
const ANY_LANGUAGE = bracey('text', KEYWORDS.kotlin);

const highlight = HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--g-code-keyword)' },
  { tag: [tags.string, tags.special(tags.string)], color: 'var(--g-code-string)' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: 'var(--g-code-comment)', fontStyle: 'italic' },
  { tag: [tags.number, tags.bool, tags.null, tags.atom], color: 'var(--g-code-number)' },
  { tag: [tags.typeName, tags.className, tags.namespace], color: 'var(--g-code-type)' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: 'var(--g-code-func)' },
  { tag: [tags.operator, tags.punctuation], color: 'var(--g-code-punct)' },
]);

const theme = EditorView.theme(
  {
    '&': { height: '100%', backgroundColor: 'var(--g-code-bg)', color: 'var(--g-code-ink)' },
    '.cm-scroller': {
      fontFamily: 'var(--font-code)',
      fontSize: '14px',
      lineHeight: '1.65',
      scrollbarWidth: 'thin',
      scrollbarColor: 'var(--g-accent) transparent',
    },
    '.cm-content': { padding: '14px 0', caretColor: 'var(--g-code-ink)' },
    '.cm-line': { padding: '0 16px 0 0' },
    '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--g-code-muted)', border: 'none' },
    '.cm-lineNumbers .cm-gutterElement': { minWidth: '36px', padding: '0 12px 0 8px' },
    '.cm-activeLine': { backgroundColor: 'rgba(255, 255, 255, 0.035)' },
    '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--g-code-ink)' },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--g-code-ink)', borderLeftWidth: '2px' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: 'color-mix(in srgb, var(--accent) 40%, transparent)',
    },
    '.cm-matchingBracket': { color: 'var(--g-code-func) !important', backgroundColor: 'color-mix(in srgb, var(--accent) 35%, transparent)' },
    '.cm-tooltip': {
      backgroundColor: 'var(--g-code-bg-2)',
      border: '1px solid var(--g-code-line)',
      borderRadius: '10px',
      color: 'var(--g-code-ink)',
    },
    '.cm-tooltip.cm-tooltip-autocomplete > ul > li': { color: 'var(--g-code-ink)' },
    '.cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]': {
      backgroundColor: 'color-mix(in srgb, var(--accent) 45%, transparent)',
      color: '#fff',
    },
    '.cm-panels': { backgroundColor: 'var(--g-code-bg-2)', color: 'var(--g-code-ink)' },
    '.cm-panels.cm-panels-top': { borderBottom: '1px solid var(--g-code-line)' },
    '.cm-panels input, .cm-panels button': {
      backgroundColor: 'var(--g-code-bg-3)',
      border: '1px solid var(--g-code-line)',
      borderRadius: '6px',
      color: 'var(--g-code-ink)',
    },
    '.cm-textfield:focus, .cm-textfield::placeholder': { outline: 'none', color: 'var(--g-code-muted)' },
    '.cm-searchMatch': { backgroundColor: 'rgba(255, 176, 136, 0.25)' },
    '.cm-searchMatch.cm-searchMatch-selected': { backgroundColor: 'color-mix(in srgb, var(--accent) 50%, transparent)' },
  },
  { dark: true },
);

// The line a runtime error points at, painted by the game's stylesheet.
const flagOn = (line: number | null): Extension =>
  EditorView.decorations.of((view) => {
    const marks = new RangeSetBuilder<Decoration>();
    if (line !== null && line >= 1 && line <= view.state.doc.lines) {
      const start = view.state.doc.line(line).from;
      marks.add(start, start, Decoration.line({ class: 'g-editor-flag' }));
    }
    return marks.finish();
  });

const setup: Extension[] = [
  Prec.high(keymap.of([indentWithTab])),
  indentUnit.of('    '),
  theme,
  syntaxHighlighting(highlight),
];

export function TaskEditor({
  code,
  onChange,
  language,
  flagLine,
  ariaLabel,
}: {
  code: string;
  onChange: (next: string) => void;
  language: string;
  flagLine: number | null;
  ariaLabel: string;
}) {
  const extensions = useMemo(
    () => [...setup, LANGUAGES[language] ?? ANY_LANGUAGE, EditorView.contentAttributes.of({ 'aria-label': ariaLabel }), flagOn(flagLine)],
    [language, flagLine, ariaLabel],
  );

  return (
    <div className="g-editor">
      <CodeMirror
        value={code}
        height="100%"
        theme="none"
        style={{ position: 'absolute', inset: 0 }}
        extensions={extensions}
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          foldGutter: false,
          highlightActiveLine: true,
          autocompletion: false,
          tabSize: 4,
        }}
      />
    </div>
  );
}
