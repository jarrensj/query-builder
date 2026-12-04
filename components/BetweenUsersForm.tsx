'use client'

import { useState } from 'react';
import cleanHandle from '../lib/cleanHandle';
import ResultCard from './ResultCard';

const buildSearchUrl = (from: string, to: string) =>
  `https://x.com/search?q=(from%3A${encodeURIComponent(from)})%20(to%3A${encodeURIComponent(to)})&src=typed_query`;

const BetweenUsersForm = () => {
  const [user1, setUser1] = useState('');
  const [user2, setUser2] = useState('');
  const [bothDirections, setBothDirections] = useState(false);
  const [revealCount, setRevealCount] = useState(0);

  const from = cleanHandle(user1);
  const to = cleanHandle(user2);

  // This tool has no submit step, so Return closes the on-screen keyboard and brings the result into view.
  // Not while an input method is composing, where Return confirms the text.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.currentTarget.blur();
    setRevealCount((count) => count + 1);
  };

  const results = !from || !to
    ? []
    : bothDirections
      ? [
          { label: `From @${from} to @${to}`, href: buildSearchUrl(from, to) },
          { label: `From @${to} to @${from}`, href: buildSearchUrl(to, from) },
        ]
      : [{ href: buildSearchUrl(from, to) }];

  return (
    <>
      <div className="form-row">
        <label htmlFor="user1" className="form-label">
          From
        </label>
        <input
          type="text"
          id="user1"
          value={user1}
          onChange={(e) => setUser1(e.target.value)}
          onKeyDown={handleKeyDown}
          enterKeyHint="done"
          className="field-input"
          placeholder="jarrensj"
          autoComplete="off"
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
        />
      </div>
      <div className="form-row">
        <label htmlFor="user2" className="form-label">
          To
        </label>
        <input
          type="text"
          id="user2"
          value={user2}
          onChange={(e) => setUser2(e.target.value)}
          onKeyDown={handleKeyDown}
          enterKeyHint="done"
          className="field-input"
          placeholder="omakasemoney"
          autoComplete="off"
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
        />
      </div>
      <div className="form-row">
        <span className="form-label">Direction</span>
        <label className="flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            id="bothDirections"
            checked={bothDirections}
            onChange={(e) => setBothDirections(e.target.checked)}
            className="h-4 w-4 shrink-0 accent-accent"
          />
          Both ways — build a second link for the replies back
        </label>
      </div>

      <p className="form-hint pt-5">The link updates as you type.</p>

      {results.length > 0 && <ResultCard results={results} revealSignal={revealCount} />}
    </>
  );
};

export default BetweenUsersForm;
