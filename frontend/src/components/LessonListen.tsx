import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { Pause, Square, Volume } from './Icons';
import { useLessonReader } from '../hooks/useLessonReader';

export function LessonListen({
  contentRef,
  lessonId,
}: {
  contentRef: RefObject<HTMLElement | null>;
  lessonId: string;
}) {
  const { t } = useTranslation();
  const reader = useLessonReader(contentRef, lessonId);
  if (!reader.supported) return null;

  const label =
    reader.state === 'playing'
      ? t('aula.listen.pause')
      : reader.state === 'paused'
        ? t('aula.listen.resume')
        : t('aula.listen.play');
  const active = reader.state !== 'idle' ? ' lesson__listen--active' : '';

  return (
    <>
      <button type="button" className={`lesson__listen${active}`} onClick={reader.toggle} title={label}>
        {reader.state === 'playing' ? <Pause size={15} /> : <Volume size={15} />}
        <span>{label}</span>
      </button>
      {reader.state !== 'idle' && (
        <button
          type="button"
          className="lesson__listen"
          onClick={reader.stop}
          aria-label={t('aula.listen.stop')}
          title={t('aula.listen.stop')}
        >
          <Square size={13} />
        </button>
      )}
    </>
  );
}
