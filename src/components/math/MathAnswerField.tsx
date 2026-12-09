import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import type { MathfieldElement } from 'mathlive';
import { Tex } from './Tex';

export interface MathAnswerFieldHandle {
  insert(latex: string): void;
  focus(): void;
}

interface Props {
  value: string;
  onChange(latex: string): void;
  onEnter(): void;
  onFocus?(): void;
  label?: string;
  unit?: string;
  status?: 'idle' | 'correct' | 'wrong';
  disabled?: boolean;
  autoFocus?: boolean;
  ref?: Ref<MathAnswerFieldHandle>;
}

const statusClasses: Record<NonNullable<Props['status']>, string> = {
  idle: 'border-slate-300 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100',
  correct: 'border-emerald-500 ring-4 ring-emerald-100',
  wrong: 'border-rose-500 ring-4 ring-rose-100',
};

/** Pole odpowiedzi MathLive (<math-field>) z obsługą Enter i polskim przecinkiem. */
export function MathAnswerField({
  value,
  onChange,
  onEnter,
  onFocus,
  label,
  unit,
  status = 'idle',
  disabled = false,
  autoFocus = false,
  ref,
}: Props) {
  const mfRef = useRef<MathfieldElement>(null);
  const handlers = useRef({ onChange, onEnter, onFocus });
  handlers.current = { onChange, onEnter, onFocus };

  useImperativeHandle(ref, () => ({
    insert(latex: string) {
      const mf = mfRef.current;
      if (!mf) return;
      mf.focus();
      mf.executeCommand(['insert', latex, { focus: true, selectionMode: 'placeholder' }]);
      handlers.current.onChange(mf.value);
    },
    focus() {
      mfRef.current?.focus();
    },
  }));

  // konfiguracja i nasłuch zdarzeń
  useEffect(() => {
    const mf = mfRef.current;
    if (!mf) return;
    mf.mathVirtualKeyboardPolicy = 'manual';
    mf.smartFence = true;
    mf.menuItems = [];
    const onInput = () => handlers.current.onChange(mf.value);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        handlers.current.onEnter();
      }
    };
    const onFocusIn = () => {
      handlers.current.onFocus?.();
      if (window.matchMedia('(pointer: coarse)').matches) window.mathVirtualKeyboard.show();
    };
    mf.addEventListener('input', onInput);
    mf.addEventListener('keydown', onKeyDown, { capture: true });
    mf.addEventListener('focusin', onFocusIn);
    return () => {
      mf.removeEventListener('input', onInput);
      mf.removeEventListener('keydown', onKeyDown, { capture: true });
      mf.removeEventListener('focusin', onFocusIn);
    };
  }, []);

  // synchronizacja wartości z zewnątrz (np. wyczyszczenie po zmianie zadania)
  useEffect(() => {
    const mf = mfRef.current;
    if (mf && mf.value !== value) mf.value = value;
  }, [value]);

  useEffect(() => {
    const mf = mfRef.current;
    if (mf) mf.readOnly = disabled;
  }, [disabled]);

  useEffect(() => {
    if (autoFocus) {
      const id = window.setTimeout(() => mfRef.current?.focus(), 50);
      return () => window.clearTimeout(id);
    }
  }, [autoFocus]);

  return (
    <div className="flex items-center justify-center gap-3 text-2xl sm:text-3xl">
      {label && <Tex latex={label} className="shrink-0 text-slate-700" />}
      <div
        className={`min-w-0 flex-1 rounded-2xl border-2 bg-white px-3 py-2 shadow-sm transition ${statusClasses[status]}`}
      >
        <math-field ref={mfRef} className="block w-full text-3xl outline-none" />
      </div>
      {unit && <Tex latex={unit} className="shrink-0 text-slate-600" />}
    </div>
  );
}
