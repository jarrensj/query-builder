'use client'

import { useEffect, useRef, useState } from 'react';
import Toast from './Toast';

type Result = {
  // Only needed when there is more than one link.
  label?: string;
  href: string;
};

type ResultCardProps = {
  heading?: string;
  results: Result[];
  // Forms increment this when Return closes the on-screen keyboard.
  revealSignal?: number;
};

// How long the "Copied" label and the toast stay up.
const COPY_FEEDBACK_MS = 2000;

type CopyAttempt = {
  href: string;
  copied: boolean;
};

const ResultCard = ({ heading, results, revealSignal }: ResultCardProps) => {
  const [copyAttempt, setCopyAttempt] = useState<CopyAttempt | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>();
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  // The result renders below the form, where an on-screen keyboard would hide it. On touch devices, bring it
  // into view once Return has closed the keyboard. Not on mount: the card first appears while someone is
  // still typing, and scrolling then would move the field away from them.
  const lastRevealSignal = useRef(revealSignal);
  useEffect(() => {
    if (revealSignal === lastRevealSignal.current) return;
    lastRevealSignal.current = revealSignal;
    if (window.matchMedia('(pointer: coarse)').matches) {
      cardRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [revealSignal]);

  const copy = async (href: string) => {
    let copied = true;
    try {
      await navigator.clipboard.writeText(href);
    } catch {
      copied = false; // Clipboard unavailable or denied. The toast says so, and the label stays "Copy link".
    }
    setCopyAttempt({ href, copied });
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopyAttempt(null), COPY_FEEDBACK_MS);
  };

  const toastMessage = !copyAttempt
    ? ''
    : copyAttempt.copied
      ? 'Link copied'
      : "Couldn't copy. Select the link and copy it instead.";

  return (
    <section ref={cardRef} className="mt-11 border-t-2 border-accent pt-4">
      <h2 className="text-[12px] font-medium uppercase tracking-[0.06em] text-ink-muted">
        {results.length > 1 ? 'Your links' : 'Your link'}
      </h2>
      {heading && <p className="mt-2 text-[17px] font-medium">{heading}</p>}
      <div className="mt-3.5 grid gap-[22px]">
        {results.map(({ label, href }, index) => (
          <div key={index} className="grid gap-2.5">
            {label && <p className="text-[14px] font-medium text-ink-muted">{label}</p>}
            <code className="block break-all font-mono text-[12.5px] leading-[1.6] text-ink-muted">
              {href}
            </code>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="button-primary button-small"
              >
                Open on X
              </a>
              <button type="button" onClick={() => copy(href)} className="button-secondary">
                {copyAttempt?.copied && copyAttempt.href === href ? 'Copied' : 'Copy link'}
              </button>
            </div>
          </div>
        ))}
      </div>
      <Toast message={toastMessage} />
    </section>
  );
};

export default ResultCard;
