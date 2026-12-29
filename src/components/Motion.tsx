'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, Menu, X } from 'lucide-react';
import { tilt } from '@/lib/motion';

/** Words that rise in reading order, once. Screen readers get the sentence whole. */
export function RevealText({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, i) => (
          <React.Fragment key={i}>
            {i > 0 && ' '}
            <span className="fx-word" style={{ animationDelay: `${i * 45}ms` }}>{word}</span>
          </React.Fragment>
        ))}
      </span>
    </>
  );
}

/** A number whose changed digits drop into place. */
export function PopNumber({ value }: { value: string | number }) {
  const next = String(value);
  const [shown, setShown] = useState({ now: next, before: '' });
  if (shown.now !== next) setShown({ now: next, before: shown.now });
  const before = shown.now === next ? shown.before : shown.now;
  const off = next.length - before.length;
  return (
    <span className="whitespace-nowrap">
      <span className="sr-only">{next}</span>
      <span aria-hidden="true">
        {[...next].map((digit, i) => (
          <span key={`${i}-${digit}`} className={before[i - off] === digit ? 'inline-block whitespace-pre' : 'fx-digit'} style={{ animationDelay: `${i * 30}ms` }}>
            {digit}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Tips a few degrees toward the finger or the mouse, and settles when it leaves. */
export function Tilt({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? tilt(ref.current, 5) : undefined), []);
  return <div ref={ref}>{children}</div>;
}

/** The menu lines turn into the cross. */
export function MenuIcon({ open }: { open: boolean }) {
  return (
    <span className="fx-icons w-5 h-5" aria-hidden="true">
      <Menu data-on={!open} className="w-5 h-5" />
      <X data-on={open} className="w-5 h-5" />
    </span>
  );
}

/** An icon that turns into a tick once the thing is done. */
export function DoneIcon({ done, icon: Icon }: { done: boolean; icon: React.ElementType }) {
  return (
    <span className="fx-icons w-3.5 h-3.5" aria-hidden="true">
      <Icon data-on={!done} className="w-3.5 h-3.5" />
      <Check data-on={done} className="w-3.5 h-3.5" />
    </span>
  );
}

/** While the co-pilot works: the answer's own shape, with light moving over it. */
export function AnswerBeingWritten({ label }: { label: string }) {
  return (
    <div role="status" className="mt-4 rounded-xl p-4 border border-indigo-500/20 bg-slate-950/60 space-y-3">
      <p className="text-xs font-bold"><span className="fx-shimmer">{label}</span></p>
      <div aria-hidden="true" className="space-y-3">
        <div className="fx-organic h-5 w-3/5" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="fx-organic h-14" />
          <div className="fx-organic h-14" />
        </div>
      </div>
    </div>
  );
}
