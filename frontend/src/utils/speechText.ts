// Speech version of a lesson. The rendered content is walked (instead of the
// markdown source) so that what is read matches what is on screen, and split
// into short chunks: browsers cut off long utterances silently.
export interface SpeechSegment {
  el: HTMLElement;
  chunks: string[];
}

const SKIPPED = ['.codeblock', '.lab', '.lesson__img', '.lesson__video', '.lesson__loading'];
const LINE_BREAK = new Set([
  'P',
  'LI',
  'TR',
  'H1',
  'H2',
  'H3',
  'H4',
  'BLOCKQUOTE',
  'THEAD',
  'TBODY',
  'DIV',
]);

const MAX_CHUNK = 160;
const SENTENCE_END = /[.!?…]+["'”’)\]]*(?=\s|$)/g;

// LaTeX has no spoken form, so the names become the symbols voices already know.
const TEX_SYMBOLS: Record<string, string> = {
  times: '×',
  cdot: '×',
  pm: '±',
  mp: '∓',
  leq: '≤',
  le: '≤',
  geq: '≥',
  ge: '≥',
  neq: '≠',
  ne: '≠',
  approx: '≈',
  equiv: '≡',
  infty: '∞',
  to: '→',
  rightarrow: '→',
  leftarrow: '←',
  in: '∈',
  notin: '∉',
  subset: '⊂',
  subseteq: '⊆',
  cup: '∪',
  cap: '∩',
  sqrt: '√',
  cdots: '…',
  ldots: '…',
  dots: '…',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  zeta: 'ζ',
  eta: 'η',
  theta: 'θ',
  iota: 'ι',
  kappa: 'κ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  xi: 'ξ',
  pi: 'π',
  rho: 'ρ',
  sigma: 'σ',
  tau: 'τ',
  phi: 'φ',
  chi: 'χ',
  psi: 'ψ',
  omega: 'ω',
  Gamma: 'Γ',
  Delta: 'Δ',
  Theta: 'Θ',
  Lambda: 'Λ',
  Sigma: 'Σ',
  Phi: 'Φ',
  Omega: 'Ω',
};
const TEX_SYMBOL_NAMES = Object.keys(TEX_SYMBOLS)
  .sort((a, b) => b.length - a.length)
  .join('|');
const TEX_SYMBOL_PATTERN = new RegExp(`\\\\(${TEX_SYMBOL_NAMES})(?![a-zA-Z])`, 'g');

export function readTeX(tex: string, fractionWord: string): string {
  return tex
    .replace(/\s+/g, ' ')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, `$1 ${fractionWord} $2`)
    .replace(/\\(?:text|mathrm|mathbf|textbf|operatorname)\{([^{}]*)\}/g, '$1')
    .replace(TEX_SYMBOL_PATTERN, (_, name: string) => TEX_SYMBOLS[name])
    .replace(/\\(?:left|right|displaystyle|quad|qquad)(?![a-zA-Z])/g, ' ')
    .replace(/\\([a-zA-Z]+)/g, ' $1 ')
    .replace(/\\/g, ' ')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function speechText(node: Node, fractionWord: string): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (!(node instanceof Element)) return '';
  if (SKIPPED.some((className) => node.classList.contains(className))) return '';
  if (node.classList.contains('katex')) {
    // The visible spans of a formula are a token soup; only the annotation is readable.
    const tex = node.querySelector('annotation')?.textContent;
    return tex ? ` ${readTeX(tex, fractionWord)} ` : '';
  }
  if (node.tagName === 'BR') return '\n';
  const inner = [...node.childNodes].map((child) => speechText(child, fractionWord)).join('');
  if (node.tagName === 'TD' || node.tagName === 'TH') return `${inner}, `;
  return LINE_BREAK.has(node.tagName) ? `${inner}\n` : inner;
}

export function chunkSpeech(text: string, max = MAX_CHUNK): string[] {
  const chunks: string[] = [];
  let current = '';

  const flush = () => {
    if (current) chunks.push(current);
    current = '';
  };
  const take = (piece: string) => {
    if (current && current.length + piece.length + 1 > max) flush();
    current = current ? `${current} ${piece}` : piece;
  };
  const takeLong = (piece: string) => {
    for (const part of piece.match(/[^,;:]+[,;:]*/g) ?? [piece]) {
      const words = part.trim().split(' ');
      let group = '';
      for (const word of words) {
        if (word.length > max) {
          if (group) take(group);
          group = '';
          for (let i = 0; i < word.length; i += max) take(word.slice(i, i + max));
        } else if (group && group.length + word.length + 1 > max) {
          take(group);
          group = word;
        } else {
          group = group ? `${group} ${word}` : word;
        }
      }
      if (group) take(group);
    }
  };
  const takeSentence = (sentence: string) => {
    const trimmed = sentence.trim();
    if (!trimmed) return;
    if (trimmed.length <= max) take(trimmed);
    else takeLong(trimmed);
  };

  for (const line of text.split('\n')) {
    current = '';
    const clean = line.replace(/\s+/g, ' ').replace(/,\s*$/, '').trim();
    if (!clean) continue;

    let start = 0;
    for (const match of clean.matchAll(SENTENCE_END)) {
      const end = (match.index ?? 0) + match[0].length;
      takeSentence(clean.slice(start, end));
      start = end;
    }
    takeSentence(clean.slice(start));
    flush();
  }
  return chunks;
}

export function buildSpeechSegments(
  root: HTMLElement,
  codeLabel: string,
  fractionWord: string,
): SpeechSegment[] {
  const segments: SpeechSegment[] = [];
  for (const el of root.children) {
    if (!(el instanceof HTMLElement)) continue;
    const chunks = el.classList.contains('codeblock')
      ? [codeLabel]
      : chunkSpeech(speechText(el, fractionWord));
    if (chunks.length > 0) segments.push({ el, chunks });
  }
  return segments;
}
