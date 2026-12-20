window.__ModuleLoader__.load({
  id: 'dsh-my-questions',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const PACKAGE = 'dsh-my-questions';
    const TAB_KIND = PACKAGE + ':questions';
    const TAB_TYPE_ID = TAB_KIND;
    const LOCALE_NAMESPACE = PACKAGE + ':labels';
    const QUESTION_EVENT_KIND = 'input-message';
    const EMPTY_QUESTIONS = Object.freeze([]);
    const EMPTY_STATE = Object.freeze({ questions: EMPTY_QUESTIONS, hasMore: false });
    const OPEN_RETRY_MS = 120;
    const OPEN_RETRY_LIMIT = 20;
    const OPEN_INITIAL_DELAY_MS = 60;
    const JUMP_RETRY_LIMIT_MS = 2500;
    const JUMP_ACTIVE_LOCK_MS = 700;
    const SCROLL_NEAR_BOTTOM_PX = 25;
    const READ_LINE_MAX_PX = 96;
    const READ_LINE_RATIO = 0.2;
    const REVEAL_MARGIN_PX = 8;
    const FILE_REFERENCE_PATTERN = /(^|\s)@(?:"(?:[^"\\]|\\.)*"|[^\s"]+)/g;

    const DICTIONARIES = {
      zh: {
        tab: '我的提问',
        countLabel: '提问数：{count}',
        empty: '这个会话里还没有提问。',
        loading: '正在加载提问…',
        loadFailed: '部分更早的提问加载失败。',
        historyUnavailable: '会话记录暂不可用。',
        retry: '重试',
        jumpTo: '跳转到第 {number} 个提问',
        noText: '无文字',
        bottom: '到底部',
        refs: '引用文件：{count}',
        quotes: '引文：{count}',
        guideDescription: '按时间顺序列出你在当前会话中提过的所有问题，点击即可跳转到对应位置。',
      },
      en: {
        tab: 'My questions',
        countLabel: 'Questions: {count}',
        empty: 'No questions in this conversation yet.',
        loading: 'Loading questions…',
        loadFailed: 'Some earlier questions could not be loaded.',
        historyUnavailable: 'Conversation history is unavailable.',
        retry: 'Retry',
        jumpTo: 'Jump to question {number}',
        noText: 'No text',
        bottom: 'Jump to bottom',
        refs: 'Referenced files: {count}',
        quotes: 'Quotes: {count}',
        guideDescription: 'Lists every question you asked in the current conversation in chronological order. Select one to jump to it.',
      },
    };

    const STYLE_TEXT = `
.dsh-my-questions-root {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font: inherit;
}
.dsh-my-questions-header {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px 10px;
}
.dsh-my-questions-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.dsh-my-questions-heading-icon {
  display: flex;
  flex: none;
  color: var(--dsw-alias-label-secondary);
}
.dsh-my-questions-title {
  min-width: 0;
  margin: 0;
  overflow: hidden;
  font-size: 1em;
  font-weight: 600;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-my-questions-count {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  min-width: 1.75em;
  height: 1.75em;
  box-sizing: border-box;
  padding: 0 0.4em;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 0.75em;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 1;
}
.dsh-my-questions-list {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-height: 0;
  box-sizing: border-box;
  margin: 0;
  padding: 0 8px 12px;
  overflow-y: auto;
  overscroll-behavior: contain;
  list-style: none;
}
.dsh-my-questions-row {
  margin: 0;
}
.dsh-my-questions-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  box-sizing: border-box;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}
.dsh-my-questions-item:hover {
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-my-questions-item--active {
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary);
}
.dsh-my-questions-item--active .dsh-my-questions-index {
  color: var(--dsw-alias-brand-primary);
  font-weight: 600;
}
.dsh-my-questions-item:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-my-questions-index {
  flex: none;
  min-width: 1.5em;
  padding-top: 0.1em;
  color: var(--dsw-alias-label-secondary);
  font-size: 0.75em;
  font-variant-numeric: tabular-nums;
  line-height: 1.7;
  text-align: right;
}
.dsh-my-questions-badge {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 2px;
  padding-top: 0.2em;
  color: var(--dsw-alias-label-secondary);
  font-size: 0.72em;
  font-variant-numeric: tabular-nums;
  line-height: 1.7;
}
.dsh-my-questions-text {
  display: -webkit-box;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  font-size: 0.85em;
  line-height: 1.4;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}
.dsh-my-questions-empty {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 160px;
  box-sizing: border-box;
  padding: 24px;
  color: var(--dsw-alias-label-secondary);
  line-height: 1.5;
  text-align: center;
}
.dsh-my-questions-empty-icon {
  color: var(--dsw-alias-state-idle-primary);
}
.dsh-my-questions-status {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  box-sizing: border-box;
  padding: 0 16px 12px;
  color: var(--dsw-alias-label-secondary);
  font-size: 0.86em;
  line-height: 1.5;
}
.dsh-my-questions-status--error {
  color: var(--dsw-alias-state-warn-primary);
}
.dsh-my-questions-retry {
  flex: none;
  padding: 2px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 6px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}
.dsh-my-questions-retry:hover {
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-my-questions-retry:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.dsh-my-questions-bottom-bar {
  flex: none;
  padding: 0 8px 10px;
}
.dsh-my-questions-bottom-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  box-sizing: border-box;
  padding: 7px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 0.86em;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}
.dsh-my-questions-bottom-button:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-my-questions-bottom-button:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.dsh-my-questions-bottom-button:disabled {
  opacity: 0.45;
  cursor: default;
}
.dsh-my-questions-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
`;

    /** A small speech bubble with a short list of asked questions. */
    function QuestionsGlyph({ size = 16, className, style } = {}) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          className,
          style,
          'aria-hidden': 'true',
        },
        h('path', {
          d: 'M3.25 2.75h9.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H7.4L4.4 13.3v-2.55H3.25a1.5 1.5 0 0 1-1.5-1.5v-5a1.5 1.5 0 0 1 1.5-1.5Z',
        }),
        h('path', { d: 'M5 5.5h6M5 8h4' }),
      );
    }

    function BottomGlyph({ size = 14 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('path', { d: 'M8 2.5v10' }),
        h('path', { d: 'M4 9l4 4 4-4' }),
      );
    }

    function PaperclipGlyph({ size = 12 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('path', {
          d: 'm21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48',
        }),
      );
    }

    function QuoteGlyph({ size = 12 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'currentColor',
          'aria-hidden': 'true',
        },
        h('path', {
          d: 'M3.4 4.4h4v4.1c0 2.2-1.2 3.6-3.3 4.1l-.5-1c1.1-.4 1.8-1 2-2H3.4V4.4Zm5.2 0h4v4.1c0 2.2-1.2 3.6-3.3 4.1l-.5-1c1.1-.4 1.8-1 2-2H8.6V4.4Z',
        }),
      );
    }

    /**
     * Conversation Context key of a human input message. Chat publishes the
     * stable key on its rendered message seat, which is the jump target.
     */
    function userMessageNodeKey(messageId) {
      return QUESTION_EVENT_KIND.length + ':' + QUESTION_EVENT_KIND + String(messageId);
    }

    /**
     * Remove @file references from the preview text. References may be quoted
     * (for paths with spaces) or bare tokens; the original text stays on the
     * question for the row tooltip.
     */
    function stripFileReferences(text) {
      let count = 0;
      const stripped = text
        .replace(FILE_REFERENCE_PATTERN, (match, prefix) => {
          count += 1;
          return prefix;
        })
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
      return { text: stripped, count: count };
    }

    /**
     * DSH quotes earlier messages as Markdown blockquote lines inside the
     * user's text. Drop those lines for the preview so the reader's own
     * question stays visible; the full text remains on the row tooltip.
     */
    function stripQuotedLines(text) {
      const kept = [];
      let blocks = 0;
      let inQuote = false;
      for (const line of text.split(/\r?\n/)) {
        if (/^\s{0,3}>/.test(line)) {
          if (!inQuote) {
            blocks += 1;
            inQuote = true;
          }
          continue;
        }
        inQuote = false;
        kept.push(line);
      }
      return {
        text: kept.join('\n').replace(/\n{2,}/g, '\n').trim(),
        count: blocks,
      };
    }

    /**
     * The list preview is clamped to a few lines, so line breaks in the
     * reader's own input would waste lines. Join the lines back together;
     * keep a single space between Latin words, and drop it between CJK text
     * and CJK punctuation.
     */
    function flattenLineBreaks(text) {
      return text
        .replace(/[ \t]*\r?\n[ \t]*/g, ' ')
        .replace(
          /([\u3000-\u303F\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF])\s+(?=[\u3000-\u303F\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF])/g,
          '$1',
        )
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
    }

    /** One durable human prompt, or null for injected context, retries, and commands. */
    function questionFromEvent(event) {
      if (event === null || event === undefined || event.type !== 'user/message') return null;
      const data = event.data;
      if (data === null || data === undefined) return null;
      const source = data.source;
      if (source === null || source === undefined || source.kind !== 'user') return null;
      if (data.id === null || data.id === undefined || typeof event.seq !== 'number') return null;
      const parts = [];
      if (Array.isArray(data.content)) {
        for (const block of data.content) {
          if (block !== null && block !== undefined && block.type === 'text' && typeof block.text === 'string') {
            parts.push(block.text);
          }
        }
      }
      const text = parts.join('\n').trim();
      const quote = stripQuotedLines(text);
      const display = stripFileReferences(quote.text);
      return {
        id: String(data.id),
        seq: event.seq,
        nodeKey: userMessageNodeKey(data.id),
        text: text,
        displayText: flattenLineBreaks(display.text),
        referenceCount: display.count,
        quoteCount: quote.count,
      };
    }

    function questionsFromEntries(entries) {
      const questions = [];
      if (!Array.isArray(entries)) return questions;
      for (const entry of entries) {
        if (entry === null || entry === undefined || entry.type !== 'event') continue;
        const question = questionFromEvent(entry.event);
        if (question !== null) questions.push(question);
      }
      return questions;
    }

    function deriveQuestionState(snapshot) {
      const questions = snapshot === null || snapshot === undefined
        ? EMPTY_QUESTIONS
        : questionsFromEntries(snapshot.entries);
      return {
        questions,
        hasMore: snapshot !== null && snapshot !== undefined && snapshot.hasMore === true,
      };
    }

    function sameQuestionState(left, right) {
      return left.hasMore === right.hasMore && left.questions === right.questions;
    }

    /**
     * Maintain the human-prompt list incrementally from the Session event
     * window. Assistant chunks and other irrelevant appends do not create a
     * new snapshot, so they do not re-render this panel.
     */
    function useQuestionState(sessions, sessionId) {
      const binding = sessions.binding(sessionId);
      const source = binding === undefined ? undefined : binding.eventSource;
      const [state, setState] = React.useState(() => (
        source === undefined ? EMPTY_STATE : deriveQuestionState(source.getSnapshot())
      ));

      React.useEffect(() => {
        if (source === undefined) {
          setState((previous) => sameQuestionState(previous, EMPTY_STATE) ? previous : EMPTY_STATE);
          return undefined;
        }

        let current = deriveQuestionState(source.getSnapshot());
        setState((previous) => sameQuestionState(previous, current) ? previous : current);

        const onChange = () => {
          const snapshot = source.getSnapshot();
          const change = snapshot.change;
          let next;
          if (change === null || change === undefined || change.kind === 'replace') {
            next = deriveQuestionState(snapshot);
          } else if (change.kind === 'prepend') {
            const older = questionsFromEntries(change.entries);
            next = {
              questions: older.length === 0 ? current.questions : older.concat(current.questions),
              hasMore: snapshot.hasMore,
            };
          } else if (change.kind === 'append') {
            const added = questionsFromEntries(change.entries);
            next = {
              questions: added.length === 0 ? current.questions : current.questions.concat(added),
              hasMore: snapshot.hasMore,
            };
          } else {
            next = current;
          }
          if (sameQuestionState(current, next)) return;
          current = next;
          setState((previous) => sameQuestionState(previous, current) ? previous : current);
        };

        return source.subscribe(onChange);
      }, [source]);

      return state;
    }

    function sessionAddress(sessions, sessionId) {
      const child = typeof sessions.subagentAddress === 'function'
        ? sessions.subagentAddress(sessionId)
        : undefined;
      return child === undefined ? { kind: 'session', sessionId } : { kind: 'subagent', ...child };
    }

    /**
     * Read the complete question list through the session events remote.
     * Unlike loadThrough(), this does not expand the Chat window, so it does
     * not disturb the reader's saved scroll position.
     */
    async function fetchQuestionHistory(remote, sessions, sessionId, signal, onProgress) {
      const address = sessionAddress(sessions, sessionId);
      const collected = new Map();
      let beforeSeq;
      for (;;) {
        if (signal.aborted) throw new Error('aborted');
        const request = { address, maxMessages: 500 };
        if (beforeSeq !== undefined) request.beforeSeq = beforeSeq;
        const result = await remote.session.events(request, signal);
        if (result === null || result === undefined || result.ok !== true) {
          throw new Error('session events request failed');
        }
        const page = result.value;
        if (page === null || page === undefined) throw new Error('session page missing');
        const records = Array.isArray(page.records) ? page.records : [];
        let firstSeq = null;
        for (const record of records) {
          const event = record === null || record === undefined ? undefined : record.event;
          if (event === null || event === undefined || typeof event.seq !== 'number') continue;
          if (firstSeq === null) firstSeq = event.seq;
          const question = questionFromEvent(event);
          if (question !== null) collected.set(question.seq, question);
        }
        if (collected.size > 0) {
          onProgress([...collected.values()].sort((left, right) => left.seq - right.seq));
        }
        if (page.hasMore !== true) break;
        if (firstSeq === null) break;
        if (beforeSeq !== undefined && firstSeq >= beforeSeq) break;
        beforeSeq = firstSeq;
      }
      return [...collected.values()].sort((left, right) => left.seq - right.seq);
    }

    /**
     * Whole-session question history without touching Chat's loaded window.
     * Live questions still come from useQuestionState, so new prompts appear
     * while older pages are being read.
     */
    function useRemoteQuestions(remote, sessions, sessionId, openState) {
      const [state, setState] = React.useState({
        sessionId: null,
        status: 'loading',
        questions: EMPTY_QUESTIONS,
      });
      const [retryToken, setRetryToken] = React.useState(0);

      React.useEffect(() => {
        if (openState !== 'open') return undefined;
        if (remote === null || remote === undefined || typeof remote.session?.events !== 'function') {
          setState((previous) => ({
            sessionId,
            status: 'error',
            questions: previous.sessionId === sessionId ? previous.questions : EMPTY_QUESTIONS,
          }));
          return undefined;
        }
        const controller = new AbortController();
        let active = true;
        setState({ sessionId, status: 'loading', questions: EMPTY_QUESTIONS });
        void (async () => {
          try {
            const loaded = await fetchQuestionHistory(remote, sessions, sessionId, controller.signal, (partial) => {
              if (!active) return;
              setState({ sessionId, status: 'loading', questions: partial });
            });
            if (!active) return;
            setState({ sessionId, status: 'ready', questions: loaded });
          } catch (_error) {
            if (!active || controller.signal.aborted) return;
            setState((previous) => ({
              sessionId,
              status: 'error',
              questions: previous.sessionId === sessionId ? previous.questions : EMPTY_QUESTIONS,
            }));
          }
        })();
        return () => {
          active = false;
          controller.abort();
        };
      }, [remote, sessions, sessionId, openState, retryToken]);

      return {
        state,
        retry: () => { setRetryToken((value) => value + 1); },
      };
    }

    function escapeAttributeValue(value) {
      return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    }

    function findQuestionNode(nodeKey, sessionId) {
      if (typeof document === 'undefined') return null;
      const selector = '[data-chat-node-key="' + escapeAttributeValue(nodeKey) + '"]';
      const candidates = document.querySelectorAll(selector);
      for (const candidate of candidates) {
        if (candidate === null || typeof candidate.closest !== 'function') continue;
        if (candidate.isConnected !== true) continue;
        if (candidate.closest('[data-sidebar-right-session]') !== null) continue;
        const occurrence = candidate.closest('[data-conversation-session]');
        if (occurrence !== null && occurrence.getAttribute('data-conversation-session') !== sessionId) continue;
        if (candidate.getClientRects().length === 0) continue;
        return candidate;
      }
      return null;
    }

    function nextFrame() {
      return new Promise((resolve) => {
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => { resolve(); });
        } else {
          setTimeout(resolve, 16);
        }
      });
    }

    function findConversationScroller(sessionId) {
      if (typeof document === 'undefined') return null;
      const roots = document.querySelectorAll('[data-conversation-session]');
      for (const root of roots) {
        if (root.getAttribute('data-conversation-session') !== sessionId) continue;
        if (root.closest('[data-sidebar-right-session]') !== null) continue;
        const scroller = root.querySelector('[data-conversation-scroll]');
        if (scroller === null || scroller.isConnected !== true) continue;
        if (scroller.getClientRects().length === 0) continue;
        return scroller;
      }
      return null;
    }

    /**
     * Rendered question nodes in event order. Chat publishes one wrapper per
     * routed node; the same wrapper may be duplicated while transitioning, so
     * each question is taken once and only when it has a live layout box.
     */
    function collectVisibleQuestionNodes(sessionId, questions) {
      if (typeof document === 'undefined') return [];
      const seqByKey = new Map();
      for (const question of questions) seqByKey.set(question.nodeKey, question.seq);
      const found = [];
      const seen = new Set();
      const candidates = document.querySelectorAll('[data-chat-node-key]');
      for (const candidate of candidates) {
        const key = candidate.getAttribute('data-chat-node-key');
        const seq = seqByKey.get(key);
        if (seq === undefined || seen.has(seq)) continue;
        if (candidate.isConnected !== true) continue;
        if (candidate.closest('[data-sidebar-right-session]') !== null) continue;
        const occurrence = candidate.closest('[data-conversation-session]');
        if (occurrence !== null && occurrence.getAttribute('data-conversation-session') !== sessionId) continue;
        if (candidate.getClientRects().length === 0) continue;
        seen.add(seq);
        found.push({ seq: seq, top: candidate.getBoundingClientRect().top });
      }
      found.sort((left, right) => left.seq - right.seq);
      return found;
    }

    function isConversationNearBottom(scroller) {
      const floor = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      return Math.abs(floor - scroller.scrollTop) <= SCROLL_NEAR_BOTTOM_PX;
    }

    async function waitForQuestionNode(nodeKey, sessionId, stillCurrent) {
      const deadline = Date.now() + JUMP_RETRY_LIMIT_MS;
      for (;;) {
        if (!stillCurrent()) return null;
        const node = findQuestionNode(nodeKey, sessionId);
        if (node !== null) return node;
        if (Date.now() >= deadline) return null;
        await nextFrame();
      }
    }

    function QuestionsTitle({ t }) {
      return h(
        React.Fragment,
        null,
        h(QuestionsGlyph, {
          size: 16,
          style: { flex: 'none', color: 'var(--dsw-alias-label-secondary)' },
        }),
        t('tab'),
      );
    }

    function QuestionsBody({ sessionId, t, sessions, sidebar, useSession, remote }) {
      const questionState = useQuestionState(sessions, sessionId);
      const liveQuestions = questionState.questions;
      const openState = useSession((state) => state.openState);
      const remoteQuery = useRemoteQuestions(remote, sessions, sessionId, openState);
      const remoteQuestions = remoteQuery.state.sessionId === sessionId
        ? remoteQuery.state.questions
        : EMPTY_QUESTIONS;
      const questions = React.useMemo(() => {
        if (liveQuestions.length === 0) return remoteQuestions;
        if (remoteQuestions.length === 0) return liveQuestions;
        const bySeq = new Map();
        for (const question of remoteQuestions) bySeq.set(question.seq, question);
        for (const question of liveQuestions) bySeq.set(question.seq, question);
        return [...bySeq.values()].sort((left, right) => left.seq - right.seq);
      }, [liveQuestions, remoteQuestions]);
      const headingId = React.useId();
      const mountedRef = React.useRef(true);
      const jumpTokenRef = React.useRef(0);
      const jumpLockUntilRef = React.useRef(0);
      const listRef = React.useRef(null);
      const [activeSeq, setActiveSeq] = React.useState(null);
      const [atBottom, setAtBottom] = React.useState(false);

      React.useEffect(() => {
        mountedRef.current = true;
        return () => { mountedRef.current = false; };
      }, []);

      // Follow the reader's place in Chat: the latest question whose turn
      // starts near the top of the scrollport, or the latest question while
      // following the tail. This mirrors Chat's own reading line.
      React.useEffect(() => {
        if (typeof document === 'undefined') return undefined;

        let frame = 0;
        const compute = () => {
          frame = 0;
          if (!mountedRef.current) return;
          if (Date.now() < jumpLockUntilRef.current) return;
          const scroller = findConversationScroller(sessionId);
          if (scroller === null) return;
          const nearBottom = isConversationNearBottom(scroller);
          setAtBottom((previous) => previous === nearBottom ? previous : nearBottom);
          if (questions.length === 0) {
            setActiveSeq((previous) => previous === null ? previous : null);
            return;
          }

          let next = null;
          if (nearBottom) {
            next = questions[questions.length - 1].seq;
          } else {
            const nodes = collectVisibleQuestionNodes(sessionId, questions);
            if (nodes.length === 0) return;
            const line = scroller.getBoundingClientRect().top
              + Math.min(READ_LINE_MAX_PX, scroller.clientHeight * READ_LINE_RATIO);
            for (const node of nodes) {
              if (node.top <= line) next = node.seq;
              else break;
            }
            if (next === null) next = nodes[0].seq;
          }
          if (next === null) return;
          setActiveSeq((previous) => previous === next ? previous : next);
        };

        const schedule = () => {
          if (frame !== 0) return;
          if (typeof requestAnimationFrame === 'function') {
            frame = requestAnimationFrame(compute);
          } else {
            frame = setTimeout(compute, 32);
          }
        };

        const onScroll = (event) => {
          const target = event.target;
          if (target === null || target === undefined) return;
          if (typeof target.matches !== 'function') return;
          if (!target.matches('[data-conversation-scroll]')) return;
          const occurrence = target.closest('[data-conversation-session]');
          if (occurrence !== null && occurrence.getAttribute('data-conversation-session') !== sessionId) return;
          schedule();
        };

        document.addEventListener('scroll', onScroll, true);
        window.addEventListener('resize', schedule);

        let observer = null;
        const scroller = findConversationScroller(sessionId);
        if (scroller !== null && typeof ResizeObserver === 'function') {
          observer = new ResizeObserver(schedule);
          observer.observe(scroller);
        }
        schedule();

        return () => {
          document.removeEventListener('scroll', onScroll, true);
          window.removeEventListener('resize', schedule);
          if (observer !== null) observer.disconnect();
          if (frame === 0) return;
          if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame);
          else clearTimeout(frame);
        };
      }, [sessionId, questions]);

      // Keep the highlighted question in view when the reader moves.
      React.useEffect(() => {
        if (activeSeq === null) return;
        const list = listRef.current;
        if (list === null) return;
        const item = list.querySelector('.dsh-my-questions-item--active');
        if (item === null) return;
        const itemRect = item.getBoundingClientRect();
        const listRect = list.getBoundingClientRect();
        if (itemRect.top < listRect.top) {
          list.scrollTop -= listRect.top - itemRect.top + REVEAL_MARGIN_PX;
        } else if (itemRect.bottom > listRect.bottom) {
          list.scrollTop += itemRect.bottom - listRect.bottom + REVEAL_MARGIN_PX;
        }
      }, [activeSeq, questions]);

      const remoteReady = remoteQuery.state.sessionId === sessionId;
      const unavailable = openState === 'error';
      const failed = unavailable !== true && remoteReady && remoteQuery.state.status === 'error';
      const loading = unavailable !== true && failed !== true && (
        openState !== 'open'
        || !remoteReady
        || remoteQuery.state.status === 'loading'
      );
      const status = loading ? 'loading' : failed ? 'failed' : unavailable ? 'unavailable' : null;
      const statusText = status === 'loading'
        ? t('loading')
        : status === 'failed'
          ? t('loadFailed')
          : status === 'unavailable'
            ? t('historyUnavailable')
            : null;
      const showRetry = status === 'failed';
      const statusClass = status === 'failed' || status === 'unavailable'
        ? 'dsh-my-questions-status dsh-my-questions-status--error'
        : 'dsh-my-questions-status';

      const retry = remoteQuery.retry;

      const jumpTo = (question) => {
        const token = jumpTokenRef.current + 1;
        jumpTokenRef.current = token;
        setActiveSeq(question.seq);
        const stillCurrent = () => (
          mountedRef.current
          && jumpTokenRef.current === token
          && sidebar.mounted.getSnapshot() === sessionId
        );
        void (async () => {
          const binding = sessions.binding(sessionId);
          if (binding !== undefined) {
            try {
              await binding.session.loadThrough(question.seq);
            } catch (_error) {
              // The panel's status area reports the resulting history state.
            }
          }
          if (!stillCurrent()) return;
          const node = await waitForQuestionNode(question.nodeKey, sessionId, stillCurrent);
          if (node === null || !stillCurrent()) return;
          node.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
          jumpLockUntilRef.current = Date.now() + JUMP_ACTIVE_LOCK_MS;
          setActiveSeq(question.seq);
        })();
      };

      const scrollToBottom = () => {
        const scroller = findConversationScroller(sessionId);
        if (scroller === null) return;
        scroller.scrollTo({ top: scroller.scrollHeight, behavior: 'instant' });
        jumpLockUntilRef.current = Date.now() + JUMP_ACTIVE_LOCK_MS;
        if (questions.length > 0) setActiveSeq(questions[questions.length - 1].seq);
        setAtBottom(true);
      };

      let emptyContent;
      if (statusText !== null) {
        emptyContent = h(
          React.Fragment,
          null,
          h('span', { role: 'status', className: status === 'failed' || status === 'unavailable' ? 'dsh-my-questions-status--error' : undefined }, statusText),
          showRetry ? h('button', { type: 'button', className: 'dsh-my-questions-retry', onClick: retry }, t('retry')) : null,
        );
      } else {
        emptyContent = h(
          React.Fragment,
          null,
          h('span', { className: 'dsh-my-questions-empty-icon' }, h(QuestionsGlyph, { size: 28 })),
          h('span', null, t('empty')),
        );
      }

      const list = questions.length > 0
        ? h(
          'ol',
          {
            key: 'list',
            className: 'dsh-my-questions-list',
            ref: listRef,
            'aria-labelledby': headingId,
            'aria-busy': loading || undefined,
          },
          questions.map((question, index) => {
            const plainText = question.displayText === undefined ? question.text : question.displayText;
            const displayText = plainText === '' ? t('noText') : plainText;
            const referenceCount = typeof question.referenceCount === 'number' ? question.referenceCount : 0;
            const quoteCount = typeof question.quoteCount === 'number' ? question.quoteCount : 0;
            const active = activeSeq === question.seq;
            return h(
              'li',
              { key: String(question.seq), className: 'dsh-my-questions-row' },
              h(
                'button',
                {
                  type: 'button',
                  className: active
                    ? 'dsh-my-questions-item dsh-my-questions-item--active'
                    : 'dsh-my-questions-item',
                  title: question.text === '' ? undefined : question.text,
                  'aria-current': active ? 'true' : undefined,
                  onClick: () => { jumpTo(question); },
                },
                h('span', { className: 'dsh-my-questions-sr' }, t('jumpTo', { number: index + 1 })),
                h('span', { className: 'dsh-my-questions-index', 'aria-hidden': 'true' }, String(index + 1)),
                quoteCount > 0
                  ? h(
                    'span',
                    {
                      className: 'dsh-my-questions-badge',
                      title: t('quotes', { count: quoteCount }),
                      'aria-label': t('quotes', { count: quoteCount }),
                    },
                    h(QuoteGlyph, { size: 12 }),
                    String(quoteCount),
                  )
                  : null,
                referenceCount > 0
                  ? h(
                    'span',
                    {
                      className: 'dsh-my-questions-badge',
                      title: t('refs', { count: referenceCount }),
                      'aria-label': t('refs', { count: referenceCount }),
                    },
                    h(PaperclipGlyph, { size: 12 }),
                    String(referenceCount),
                  )
                  : null,
                h('span', { className: 'dsh-my-questions-text' }, displayText),
              ),
            );
          }),
        )
        : h('div', { key: 'empty', className: 'dsh-my-questions-empty' }, emptyContent);

      const footer = questions.length > 0 && statusText !== null
        ? h(
          'div',
          { key: 'status', className: statusClass, role: 'status' },
          h('span', null, statusText),
          showRetry ? h('button', { type: 'button', className: 'dsh-my-questions-retry', onClick: retry }, t('retry')) : null,
        )
        : null;

      return h(
        'div',
        { className: 'dsh-my-questions-root' },
        h('style', { key: 'style' }, STYLE_TEXT),
        h(
          'div',
          { key: 'header', className: 'dsh-my-questions-header' },
          h(
            'div',
            { className: 'dsh-my-questions-heading' },
            h('span', { className: 'dsh-my-questions-heading-icon' }, h(QuestionsGlyph, { size: 16 })),
            h('h2', { id: headingId, className: 'dsh-my-questions-title' }, t('tab')),
          ),
          h(
            'span',
            {
              className: 'dsh-my-questions-count',
              'aria-label': t('countLabel', { count: questions.length }),
            },
            String(questions.length),
          ),
        ),
        list,
        footer,
        h(
          'div',
          { key: 'bottom', className: 'dsh-my-questions-bottom-bar' },
          h(
            'button',
            {
              type: 'button',
              className: 'dsh-my-questions-bottom-button',
              onClick: scrollToBottom,
              disabled: atBottom,
            },
            h(BottomGlyph, { size: 14 }),
            t('bottom'),
          ),
        ),
      );
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'sidebarRightTabs', 'sidebarRight', 'remote', 'remote.session'],

      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(LOCALE_NAMESPACE, DICTIONARIES),
          'my-questions: labels',
        );
        const t = ctx.locale.bind(LOCALE_NAMESPACE);

        ctx.effect(() => {
          const disposers = [];
          const sidebar = ctx.sidebarRight;

          disposers.push(ctx.sidebarRightTabs.register({
            id: TAB_TYPE_ID,
            kind: TAB_KIND,
            priority: 'extension',
            title: () => t('tab'),
            guide: [
              {
                id: 'questions',
                order: 60,
                title: () => t('tab'),
                description: () => t('guideDescription'),
                icon: QuestionsGlyph,
              },
            ],
          }));

          disposers.push(ctx.slots.inject('sidebar.right.pane.tab', () => (
            ctx.slots.register(
              {
                name: 'sidebar.right.pane.tab',
                key: TAB_TYPE_ID,
                locale: LOCALE_NAMESPACE,
                inject: () => ({ sessions: ctx.sessions, sidebar: ctx.sidebarRight, remote: ctx.remote }),
              },
              QuestionsBody,
            )
          )));

          disposers.push(ctx.slots.inject('sidebar.right.pane.tab.title', () => (
            ctx.slots.register(
              {
                name: 'sidebar.right.pane.tab.title',
                key: TAB_TYPE_ID,
                locale: LOCALE_NAMESPACE,
              },
              QuestionsTitle,
            )
          )));

          // Follow the on-screen Session. The sidebar store for a Session is
          // minted by its rendered seat, which may trail the mounted update, so
          // failed opens retry briefly. Once this plugin's tab is observed the
          // retry stops; a manual close is not immediately undone.
          let stopped = false;
          const retries = new Map();
          const hasOurTab = (sessionId) => (
            sidebar.openTabs.getSnapshot().some((tab) => (
              tab.sessionId === sessionId && tab.kind === TAB_KIND
            ))
          );
          const clearRetry = (sessionId) => {
            const entry = retries.get(sessionId);
            if (entry === undefined) return;
            retries.delete(sessionId);
            if (entry.timer !== undefined) clearTimeout(entry.timer);
          };
          const attemptOpen = (sessionId) => {
            const entry = retries.get(sessionId);
            if (entry === undefined) return;
            entry.timer = undefined;
            if (stopped || sidebar.mounted.getSnapshot() !== sessionId) {
              clearRetry(sessionId);
              return;
            }
            if (hasOurTab(sessionId)) {
              clearRetry(sessionId);
              return;
            }
            if (entry.attempts < OPEN_RETRY_LIMIT) {
              try {
                sidebar.openTab(TAB_KIND);
              } catch (_error) {
                // The Session's sidebar surface may not be mounted yet.
              }
              entry.attempts += 1;
            }
            if (hasOurTab(sessionId)) {
              clearRetry(sessionId);
              return;
            }
            if (entry.attempts >= OPEN_RETRY_LIMIT) {
              clearRetry(sessionId);
              return;
            }
            entry.timer = setTimeout(() => { attemptOpen(sessionId); }, OPEN_RETRY_MS);
          };
          const followMounted = () => {
            const current = sidebar.mounted.getSnapshot();
            for (const sessionId of [...retries.keys()]) {
              if (sessionId !== current) clearRetry(sessionId);
            }
            if (current === undefined) return;
            if (hasOurTab(current)) {
              clearRetry(current);
              return;
            }
            if (retries.has(current)) return;
            const entry = { attempts: 0, timer: undefined };
            retries.set(current, entry);
            entry.timer = setTimeout(() => { attemptOpen(current); }, OPEN_INITIAL_DELAY_MS);
          };

          const stopMounted = sidebar.mounted.subscribe(followMounted);
          followMounted();

          return () => {
            stopped = true;
            stopMounted();
            for (const entry of retries.values()) {
              if (entry.timer !== undefined) clearTimeout(entry.timer);
            }
            retries.clear();

            // Close only this plugin's own page occurrences. Other tabs and
            // other kinds keep their state and remain usable.
            for (const tab of [...sidebar.openTabs.getSnapshot()]) {
              if (tab.kind !== TAB_KIND) continue;
              try {
                sidebar.closeIn(tab.sessionId, tab.tabId);
              } catch (error) {
                console.error('my-questions: failed to close an owned tab', error);
              }
            }

            for (const dispose of disposers.reverse()) {
              try {
                dispose();
              } catch (error) {
                console.error('my-questions: failed to release a registration', error);
              }
            }
          };
        }, 'my-questions: right-sidebar tab');
      },
    };
  },
});
