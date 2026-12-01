import { useState } from 'react';
import { Check, Clock, ExternalLink, Undo2, Users } from 'lucide-react';
import type { MyLearningItem } from '../../lib/types';
import { KINDS, PART_CHOICES, arNumber, minutesLabel, partLabel } from '../../lib/learning';
import { youtubeId } from '../../lib/links';
import { isInternalPath, normalizeUrl } from '../../lib/url';
import { gregorianLong, hijriShort } from '../../lib/dates';
import { LinkPreviewCard } from '../PostMedia';
import LessonNotes, { type NoteActions } from './LessonNotes';
import { LessonSharedNotes } from './SharedNotes';

/** «أتمّه ٣ من إخوانك» with Arabic number agreement. */
function othersLabel(n: number): string {
  if (n === 1) return 'أتمّه أخ واحد';
  if (n === 2) return 'أتمّه أخوان';
  if (n >= 3 && n <= 10) return `أتمّه ${arNumber.format(n)} إخوة`;
  return `أتمّه ${arNumber.format(n)} أخًا`;
}

/** «أنجزت بعضه»: how much of a lesson the member records, in percent. */
export type LessonPart = { progress: number };

/**
 * One lesson of «رحلة العلم»: what it is, its video or link, and «أتممت».
 * A lesson whose day hasn't come is shown so the member can prepare, but
 * can't be ticked; one too old to catch up says so plainly.
 *
 * Not everyone finishes the day's portion. «أنجزت بعضه» records how much
 * (ربعه / نصفه / أكثره), earns its share of the points and ticks «طلب العلم»
 * in «مهامي».
 */
export default function LessonCard({
  item,
  today,
  busy,
  onToggle,
  onPart,
  notes,
  showDate = false,
}: {
  item: MyLearningItem;
  today: string;
  busy: boolean;
  onToggle: (item: MyLearningItem, done: boolean) => void;
  onPart: (item: MyLearningItem, part: LessonPart) => Promise<boolean>;
  /** «فوائدي» on this lesson: add, edit, delete. */
  notes: NoteActions;
  showDate?: boolean;
}) {
  const [choosing, setChoosing] = useState(false);
  const kind = KINDS[item.kind];
  const Icon = kind.icon;
  const yt = item.linkUrl ? youtubeId(normalizeUrl(item.linkUrl)) : null;
  const upcoming = item.date > today;
  const late = !item.done && item.worth !== null && item.date < today;
  const closed = !item.done && item.worth === null && !upcoming;
  const canTick = !item.done && !upcoming && !closed;
  const partial = !item.done && item.progress > 0;
  const choices = PART_CHOICES.filter((c) => c.progress > item.progress);

  const record = async (part: LessonPart) => {
    if (await onPart(item, part)) setChoosing(false);
  };
  const partChips = () => (
    <div className="flex flex-wrap gap-2" role="group" aria-label="كم أنجزت من الدرس">
      {choices.map((c) => (
        <button
          key={c.progress}
          type="button"
          disabled={busy}
          onClick={() => void record({ progress: c.progress })}
          className="min-h-10 rounded-full border border-line-strong px-4 font-display text-sm text-fg-2 transition hover:border-accent hover:text-accent disabled:opacity-50"
        >
          {c.label}
        </button>
      ))}
    </div>
  );
  return (
    <article className={`card p-4 sm:p-5 ${item.done ? '!border-accent/40' : ''}`}>
      <div className="flex items-start gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${item.done ? 'bg-accent-fill text-on-accent' : 'bg-accent-soft text-accent'}`}
          aria-hidden="true"
        >
          {item.done ? <Check className="h-5 w-5" strokeWidth={3} /> : <Icon className="h-5 w-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className="rounded-full bg-surface-2 px-2.5 font-display leading-6 text-fg-2">{kind.label}</span>
            {item.minutes && (
              <span className="inline-flex items-center gap-1 text-muted">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                نحو {minutesLabel(item.minutes)}
              </span>
            )}
            <span className="rounded-full bg-accent-soft px-2.5 font-display leading-6 text-accent">
              {item.done
                ? `+${arNumber.format(item.earned)}`
                : partial
                  ? `+${arNumber.format(item.earned)} من ${arNumber.format(item.worth ?? item.points)}`
                  : arNumber.format(item.worth ?? item.points)}{' '}
              نقطة
            </span>
            {showDate && <span className="text-muted">{gregorianLong(item.date)} · {hijriShort(item.date)}</span>}
          </div>
          <h3 className={`mt-1.5 font-display text-lg leading-8 ${item.done ? 'text-fg-2' : 'text-fg'}`}>{item.title}</h3>
          {(item.source || item.portion) && (
            <p className="text-sm leading-6 text-fg-2">
              {item.source}
              {item.source && item.portion && <span className="text-muted"> · </span>}
              {item.portion && <span className="font-display text-accent">{item.portion}</span>}
            </p>
          )}
        </div>
      </div>

      {item.description && <p className="mt-3 whitespace-pre-line text-[15px] leading-8 text-fg-2">{item.description}</p>}

      {partial && (
        <div className="mt-3">
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={item.progress} aria-label="ما أنجزته من الدرس">
            <div className="h-full rounded-full bg-accent-fill" style={{ width: `${item.progress}%` }} />
          </div>
          <p className="mt-1.5 text-sm text-fg-2">
            <span className="font-display text-accent">{partLabel(item.progress)}</span>
            <span className="text-muted"> — أكمله متى تيسّر لك</span>
          </p>
        </div>
      )}

      {item.linkUrl &&
        (yt ? (
          <div className="mt-3">
            <LinkPreviewCard
              preview={{ url: normalizeUrl(item.linkUrl), kind: 'youtube', youtubeId: yt, title: item.title, description: item.source, image: null, siteName: null }}
              compact
            />
          </div>
        ) : (
          <a
            href={normalizeUrl(item.linkUrl)}
            target={isInternalPath(item.linkUrl) ? undefined : '_blank'}
            rel="noopener noreferrer"
            className="btn-outline mt-3 inline-flex !min-h-10 items-center gap-1.5 !px-4 !text-sm"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            {item.kind === 'reading' ? 'افتح الكتاب' : item.kind === 'audio' ? 'افتح التسجيل' : 'افتح الرابط'}
          </a>
        ))}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3">
        {item.done ? (
          <>
            <span className="inline-flex items-center gap-1.5 font-display text-success">
              <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
              {item.madeUp ? 'تداركته — أحسنت' : 'أتممته — بارك الله فيك'}
            </span>
            <button
              type="button"
              onClick={() => onToggle(item, false)}
              disabled={busy}
              className="inline-flex min-h-10 items-center gap-1 text-sm text-muted hover:text-fg"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              تراجع
            </button>
          </>
        ) : upcoming ? (
          <span className="text-sm text-muted">يُفتح يوم {gregorianLong(item.date)} — تهيّأ له</span>
        ) : closed ? (
          <span className="text-sm text-muted">مضى وقت تداركه — وما زال نافعًا لك أن تقرأه</span>
        ) : (
          <>
            <button type="button" onClick={() => onToggle(item, true)} disabled={busy} className="btn-primary !min-h-11 !px-6">
              <Check className="h-4 w-4" aria-hidden="true" />
              {late ? 'أتممته تداركًا' : kind.done}
            </button>
            {choices.length > 0 && (
              <button
                type="button"
                onClick={() => setChoosing((c) => !c)}
                aria-expanded={choosing}
                disabled={busy}
                className="inline-flex min-h-10 items-center gap-1 font-display text-sm text-accent hover:text-accent-strong"
              >
                أنجزت بعضه
              </button>
            )}
          </>
        )}
        {item.doneCount > 0 && (
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {othersLabel(item.doneCount)}
          </span>
        )}
      </div>
      {choosing && canTick && choices.length > 0 && (
        <div className="mt-2 rounded-xl border border-line bg-surface-2/50 px-3.5 py-3">
          <p className="mb-2 text-sm text-fg-2">كم أنجزت منه؟ تنال نصيبه من النقاط، وتُتمّه متى تيسّر لك.</p>
          {partChips()}
        </div>
      )}
      {/* «فوائدي» once the member has finished or begun the lesson — part of one can teach too —
          and always while any are kept, even after unticking it. */}
      {(item.done || item.progress > 0 || item.notes.length > 0) && <LessonNotes item={item} actions={notes} canAdd={item.done || item.progress > 0} />}
      <LessonSharedNotes itemId={item.id} count={item.sharedCount} />
    </article>
  );
}
