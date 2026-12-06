import { useState } from 'react';
import { CircleDot, RotateCcw } from 'lucide-react';

const arNumber = new Intl.NumberFormat('ar');

// The round sizes members usually count to; «بلا حد» just keeps counting.
const TARGETS = [0, 33, 99, 100] as const;

/**
 * «المسبحة»: a plain tap counter. Deliberately keeps nothing — no
 * localStorage, no server — so a reload or leaving the page starts afresh.
 */
export default function MisbahaPage() {
  const [count, setCount] = useState(0);
  const [rounds, setRounds] = useState(0);
  const [target, setTarget] = useState<number>(33);

  const tap = () => {
    const next = count + 1;
    if (target && next >= target) {
      // A round is done: a longer buzz, and the beads start over.
      setRounds((r) => r + 1);
      setCount(0);
      try {
        navigator.vibrate?.([60, 80, 60]);
      } catch {
        /* no vibration on this device */
      }
      return;
    }
    setCount(next);
    try {
      navigator.vibrate?.(15);
    } catch {
      /* no vibration on this device */
    }
  };

  const reset = () => {
    setCount(0);
    setRounds(0);
  };

  const chooseTarget = (t: number) => {
    setTarget(t);
    reset();
  };

  return (
    <div className="container-site max-w-xl py-8">
      <div className="page-header">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-fill text-on-accent">
          <CircleDot className="h-6 w-6" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-black text-fg">المسبحة</h1>
          <p className="text-sm text-muted">اضغط للعدّ، ولا يُحفظ شيء — تبدأ من جديد كلما فتحتها.</p>
        </div>
      </div>

      <div role="radiogroup" aria-label="عدد الدورة" className="mt-6 flex flex-wrap justify-center gap-2">
        {TARGETS.map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={target === t}
            onClick={() => chooseTarget(t)}
            className={`chip min-h-10 px-4 font-display ${
              target === t ? 'border-accent bg-accent-soft text-accent-strong' : 'text-fg-2'
            }`}
          >
            {t ? arNumber.format(t) : 'بلا حد'}
          </button>
        ))}
      </div>

      <div className="mt-8 flex flex-col items-center gap-5">
        <button
          type="button"
          onClick={tap}
          aria-label={`سبّح — العدد ${arNumber.format(count)}`}
          className="flex h-64 w-64 max-w-[80vw] select-none flex-col items-center justify-center rounded-full border-2 border-accent bg-surface text-fg transition active:scale-[0.97] active:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:h-72 sm:w-72"
          style={{ touchAction: 'manipulation' }}
        >
          <span aria-live="polite" className="font-display text-7xl font-black tabular-nums">
            {arNumber.format(count)}
          </span>
          {target > 0 && (
            <span className="mt-2 font-display text-sm text-muted">من {arNumber.format(target)}</span>
          )}
        </button>

        {target > 0 && (
          <p className="font-display text-fg-2">
            الدورات المكتملة: <span className="text-accent">{arNumber.format(rounds)}</span>
          </p>
        )}

        <button type="button" onClick={reset} className="btn-outline">
          <RotateCcw className="h-4 w-4" />
          تصفير
        </button>
      </div>
    </div>
  );
}
