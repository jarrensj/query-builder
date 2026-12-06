'use client'

import { useEffect, useState } from 'react';
import BetweenUsersForm from './BetweenUsersForm';
import KeywordsForm from './KeywordsForm';
import MonthlyTweetForm from './MonthlyTweetForm';

const tools = [
  { id: 'keyword', label: 'Keywords', Tool: KeywordsForm },
  { id: 'monthly', label: 'Monthly', Tool: MonthlyTweetForm },
  { id: 'between', label: 'Between users', Tool: BetweenUsersForm },
];

const ACTIVE_TOOL_KEY = 'active-tool';

// Each tool has its own link, so it can be shared, bookmarked or opened in a new tab.
const TOOL_PARAM = 'tool';
const toolHref = (id: string) => `?${TOOL_PARAM}=${id}`;

const toolIds = tools.map(({ id }) => id);

// The tool in the link, or else the one used last. -1 means neither, so the first tool stays.
const initialToolIndex = () => {
  const linked = toolIds.indexOf(new URLSearchParams(location.search).get(TOOL_PARAM) ?? '');
  if (linked !== -1) return linked;
  try {
    return toolIds.indexOf(localStorage.getItem(ACTIVE_TOOL_KEY) ?? '');
  } catch {
    return -1; // Storage blocked
  }
};

// initialToolIndex again, as source for the scripts below.
const initialToolIndexScript = `(() => {
  const ids = ${JSON.stringify(toolIds)};
  const linked = ids.indexOf(new URLSearchParams(location.search).get('${TOOL_PARAM}'));
  if (linked !== -1) return linked;
  try { return ids.indexOf(localStorage.getItem('${ACTIVE_TOOL_KEY}')); } catch { return -1; }
})()`;

// These run as the page is parsed, so the first paint shows the linked or saved tool instead of the
// prerendered default. The first hides the switcher so that HTML stalling partway through can't paint the default.
const hideUntilRestored = `try {
  if (${initialToolIndexScript} > 0) document.currentScript.parentElement.hidden = true;
} catch {}`;

// The second applies that tool and unhides. It only changes attributes, which is why the active
// tab's styles key off aria-current. The effect in ToolSwitcher then brings React's state in line.
const restoreActiveTool = `{
  const switcher = document.currentScript.parentElement;
  try {
    const index = ${initialToolIndexScript};
    if (index > 0) {
      switcher.querySelectorAll('[data-tool-tab]').forEach((tab, i) => {
        if (i === index) tab.setAttribute('aria-current', 'page');
        else tab.removeAttribute('aria-current');
      });
      switcher.querySelectorAll('[data-tool-panel]').forEach((panel, i) => { panel.hidden = i !== index; });
    }
  } catch {}
  switcher.hidden = false;
}`;

const ToolSwitcher = () => {
  const [activeTool, setActiveTool] = useState(0);

  // Show the linked tool, or else reopen the one used last
  useEffect(() => {
    const index = initialToolIndex();
    if (index !== -1) {
      setActiveTool(index);
    }
  }, []);

  const selectTool = (e: React.MouseEvent<HTMLAnchorElement>, index: number) => {
    // Leave modified clicks to the browser, to open the tool in a new tab or window.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setActiveTool(index);
    localStorage.setItem(ACTIVE_TOOL_KEY, tools[index].id);
    // Replace rather than push, so Back leaves the page instead of stepping back through tabs.
    window.history.replaceState(null, '', toolHref(tools[index].id));
  };

  return (
    <div>
      <script dangerouslySetInnerHTML={{ __html: hideUntilRestored }} />

      <nav aria-label="Tools" className="mt-10 flex gap-7 border-b border-line">
        {tools.map(({ id, label }, index) => (
          <a
            key={id}
            href={toolHref(id)}
            data-tool-tab
            suppressHydrationWarning
            aria-current={activeTool === index ? 'page' : undefined}
            onClick={(e) => selectTool(e, index)}
            className="-mb-px whitespace-nowrap border-b-2 border-transparent pb-3 text-[14px] font-medium text-ink-muted hover:text-ink aria-[current=page]:border-accent aria-[current=page]:text-ink"
          >
            {label}
          </a>
        ))}
      </nav>

      {/* Tools stay mounted while hidden so each keeps its form state across switches. */}
      {tools.map(({ id, Tool }, index) => (
        <div key={id} data-tool-panel suppressHydrationWarning hidden={activeTool !== index}>
          <Tool />
        </div>
      ))}

      <script dangerouslySetInnerHTML={{ __html: restoreActiveTool }} />
    </div>
  );
};

export default ToolSwitcher;
