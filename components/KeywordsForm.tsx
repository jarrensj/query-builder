'use client'

import { useState, useEffect } from 'react';
import cleanHandle from '../lib/cleanHandle';
import ResultCard from './ResultCard';

const KeywordsForm = () => {
  const [handle, setHandle] = useState('');
  const [keywords, setKeywords] = useState(''); // all required keywords that must be found in the tweet
  const [revealCount, setRevealCount] = useState(0);

  // Load handle from localStorage on component mount
  // TODO: a saved handle is enough for a result, so returning visitors get one straight away, but it only
  // appears after hydration and pushes the page down. Show it on first paint too.
  useEffect(() => {
    const savedHandle = localStorage.getItem('twitter-handle');
    if (savedHandle) {
      setHandle(savedHandle);
    }
  }, []);

  // Save handle to localStorage whenever it changes
  const handleHandleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newHandle = e.target.value;
    setHandle(newHandle);
    localStorage.setItem('twitter-handle', newHandle);
  };

  // This tool has no submit step, so Return closes the on-screen keyboard and brings the result into view.
  // Not while an input method is composing, where Return confirms the text.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.currentTarget.blur();
    setRevealCount((count) => count + 1);
  };

  const buildQuery = () => {
    const queryParts = [];

    const words = keywords.trim();
    if (words) {
      queryParts.push(words.split(/\s+/).map((word) => encodeURIComponent(word)).join('%20'));
    }
    const user = cleanHandle(handle);
    if (user) {
      queryParts.push(`from%3A${encodeURIComponent(user)}`);
    }

    if (queryParts.length > 0) {
      return `https://x.com/search?q=${queryParts.join('%20')}&src=typed_query&f=top`;
    }
    return '';
  };

  const query = buildQuery();

  return (
    <>
      <div className="form-row">
        <label htmlFor="handle" className="form-label">
          Posted by
        </label>
        <input
          type="text"
          id="handle"
          value={handle}
          onChange={handleHandleChange}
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
        <label htmlFor="keywords" className="form-label">
          Must include
        </label>
        <input
          type="text"
          id="keywords"
          value={keywords}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setKeywords(e.target.value)}
          onKeyDown={handleKeyDown}
          enterKeyHint="done"
          className="field-input"
          placeholder="words separated by spaces"
          autoComplete="off"
        />
      </div>

      <p className="form-hint pt-5">
        Finds posts with every word, in any order. The link updates as you type.
      </p>

      {query && <ResultCard results={[{ href: query }]} revealSignal={revealCount} />}
    </>
  );
};

export default KeywordsForm;
