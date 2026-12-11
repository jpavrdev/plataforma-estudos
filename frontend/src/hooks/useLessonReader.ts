import { useEffect, useRef, useState, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { buildSpeechSegments, chunkSpeech, type SpeechSegment } from '../utils/speechText';

export type ReaderState = 'idle' | 'playing' | 'paused';

interface Session {
  lessonId: string;
  segments: SpeechSegment[];
  segment: number;
  chunk: number;
}

// The browser drops a speak() that comes right after cancel(), so every start waits a bit.
const START_DELAY_MS = 150;
// Some engines never fire the end event (background tab, network voice): past this the chunk counts as done.
const chunkTimeoutMs = (chunk: string) => 20000 + chunk.length * 150;

function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const normalize = (value: string) => value.replace('_', '-').toLowerCase();
  const wanted = normalize(lang);
  const ranks = [
    (voice: SpeechSynthesisVoice) => normalize(voice.lang) === wanted,
    (voice: SpeechSynthesisVoice) => /natural|neural|premium|enhanced/i.test(voice.name),
    (voice: SpeechSynthesisVoice) => !voice.localService,
  ];
  return window.speechSynthesis
    .getVoices()
    .filter((voice) => normalize(voice.lang).startsWith(wanted.slice(0, 2)))
    .sort((a, b) => {
      for (const rank of ranks) {
        const diff = Number(rank(b)) - Number(rank(a));
        if (diff !== 0) return diff;
      }
      return 0;
    })[0];
}

function follow(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > window.innerHeight) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
  }
}

export function useLessonReader(contentRef: RefObject<HTMLElement | null>, lessonId: string) {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const { t, i18n } = useTranslation();
  // The state belongs to a lesson: another lesson always shows the reader stopped.
  const [rawState, setRawState] = useState<ReaderState>('idle');
  const [stateLessonId, setStateLessonId] = useState(lessonId);
  const state = stateLessonId === lessonId ? rawState : 'idle';
  const sessionRef = useRef<Session | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const elementRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function setState(next: ReaderState) {
    setStateLessonId(lessonId);
    setRawState(next);
  }

  // Leaving the lesson (or unmounting) cuts the speech.
  useEffect(() => {
    if (!supported) return;
    return () => {
      clearTimeout(timerRef.current);
      utteranceRef.current = null;
      window.speechSynthesis.cancel();
      elementRef.current?.classList.remove('lesson__speaking');
      elementRef.current = null;
    };
  }, [supported, lessonId]);

  function highlight(el: HTMLElement) {
    if (elementRef.current === el) return;
    elementRef.current?.classList.remove('lesson__speaking');
    el.classList.add('lesson__speaking');
    elementRef.current = el;
  }

  function stop() {
    clearTimeout(timerRef.current);
    utteranceRef.current = null;
    window.speechSynthesis.cancel();
    sessionRef.current = null;
    elementRef.current?.classList.remove('lesson__speaking');
    elementRef.current = null;
    setState('idle');
  }

  function speakCurrent() {
    const synth = window.speechSynthesis;
    const session = sessionRef.current;
    const segment = session?.segments[session.segment];
    if (!session || !segment || session.chunk >= segment.chunks.length) {
      stop();
      return;
    }

    const chunk = segment.chunks[session.chunk];
    const utterance = new SpeechSynthesisUtterance(chunk);
    utterance.lang = i18n.language;
    utterance.voice = pickVoice(i18n.language) ?? null;
    utteranceRef.current = utterance;

    // Every handler is tied to its utterance: after a pause or a stop the engine still
    // reports events for the cancelled speech, and they must not move the session.
    const advance = () => {
      if (utteranceRef.current !== utterance) return;
      clearTimeout(timerRef.current);
      utteranceRef.current = null;
      session.chunk += 1;
      if (session.chunk >= segment.chunks.length) {
        session.segment += 1;
        session.chunk = 0;
      }
      speakCurrent();
    };
    utterance.onend = advance;
    utterance.onerror = (event) => {
      if (utteranceRef.current !== utterance) return;
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        console.error('Lesson speech failed.', event.error);
        stop();
      }
    };

    highlight(segment.el);
    follow(segment.el);
    synth.speak(utterance);
    timerRef.current = setTimeout(advance, chunkTimeoutMs(chunk));
  }

  function play() {
    if (!supported) return;
    const synth = window.speechSynthesis;
    clearTimeout(timerRef.current);
    utteranceRef.current = null;
    synth.cancel();
    if (sessionRef.current?.lessonId !== lessonId) sessionRef.current = null;

    if (!sessionRef.current) {
      const root = contentRef.current;
      const body = root?.querySelector<HTMLElement>('.lesson__md');
      const title = root?.querySelector<HTMLElement>('.lesson__title');
      const titleText = title?.textContent ?? '';
      const segments: SpeechSegment[] = [];
      if (titleText) segments.push({ el: title as HTMLElement, chunks: chunkSpeech(titleText) });
      if (body) {
        const blocks = buildSpeechSegments(body, t('aula.listen.codeBlock'), t('aula.listen.fraction'));
        // Lessons open with a heading that repeats the title.
        const repeated = new Set(
          blocks.filter((s) => /^H[1-4]$/.test(s.el.tagName) && s.chunks.join(' ') === titleText),
        );
        segments.push(...blocks.filter((segment) => !repeated.has(segment)));
      }
      const visible = segments.findIndex((segment) => segment.el.getBoundingClientRect().bottom > 0);
      if (segments.length === 0) return;
      sessionRef.current = {
        lessonId,
        segments,
        segment: visible === -1 ? segments.length - 1 : visible,
        chunk: 0,
      };
    }

    setState('playing');
    timerRef.current = setTimeout(speakCurrent, START_DELAY_MS);
  }

  function pause() {
    clearTimeout(timerRef.current);
    utteranceRef.current = null;
    window.speechSynthesis.cancel();
    setState('paused');
  }

  return {
    supported,
    state,
    toggle: state === 'playing' ? pause : play,
    stop,
  };
}
