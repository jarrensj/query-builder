'use client'

import { useEffect, useRef, useState } from 'react';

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

const COPIED_LABEL_MS = 1500;

const selectContents = (element: HTMLElement) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
};

const ResultCard = ({ heading, results, revealSignal }: ResultCardProps) => {
  const [copiedHref, setCopiedHref] = useState('');
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const cardRef = useRef<HTMLElement>(null);
  const [copyFailedHref, setCopyFailedHref] = useState('');
  const linkTexts = useRef<(HTMLElement | null)[]>([]);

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

  const copy = async (href: string, index: number) => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(href);
      copied = true;
    } catch {
      // Clipboard API unavailable or denied. Select the link and try the older copy command, which some
      // in-app browsers still allow. If that fails too, the selection stays so the link can be copied by hand.
      const linkText = linkTexts.current[index];
      if (linkText) {
        selectContents(linkText);
        try {
          copied = document.execCommand('copy');
        } catch {}
        if (copied) window.getSelection()?.removeAllRanges();
      }
    }

    clearTimeout(copiedTimer.current);
    if (copied) {
      setCopyFailedHref('');
      setCopiedHref(href);
      copiedTimer.current = setTimeout(() => setCopiedHref(''), COPIED_LABEL_MS);
    } else {
      setCopiedHref('');
      setCopyFailedHref(href);
    }
  };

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
            {/* A click or tap selects the whole link, for copying by hand. */}
            <code
              ref={(element) => {
                linkTexts.current[index] = element;
              }}
              className="block select-all break-all font-mono text-[12.5px] leading-[1.6] text-ink-muted"
            >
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
              <button type="button" onClick={() => copy(href, index)} className="button-secondary">
                {copiedHref === href ? 'Copied' : 'Copy link'}
              </button>
              {/* Always rendered, so screen readers announce the message when it appears. It clears once the
                  link changes or a copy works. */}
              <p role="status" className="self-center text-[13px] text-ink">
                {copyFailedHref === href && 'Couldn’t copy. The link above is selected, so you can copy it yourself.'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ResultCard;
