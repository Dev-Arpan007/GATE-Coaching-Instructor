import { useState, useRef, useEffect } from 'react';
import Sidebar, { colorForTopic } from './Sidebar.jsx';

const EXAMPLE_PROMPTS = [
  'explain B+ trees vs B trees',
  'time complexity of quicksort worst case',
  'how to prepare for placements in 4th year',
  'difference between TCP and UDP',
];

const STORAGE_KEY_MESSAGES = 'gate-instructor:messages';
const STORAGE_KEY_TOPICS = 'gate-instructor:topics';

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function Message({ role, content, isError }) {
  const isUser = role === 'user';
  return (
    <div
      className={`msg-enter flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={
          isUser
            ? 'max-w-[80%] rounded-lg border border-[var(--border)] bg-[var(--bg-raised)] px-4 py-3 text-[15px] leading-relaxed'
            : 'max-w-[85%]'
        }
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{content}</p>
        ) : (
          <div className="flex gap-3">
            <span
              className={`font-mono text-sm pt-0.5 ${isError ? 'text-[var(--danger)]' : 'text-[var(--accent)]'}`}
            >
              &gt;
            </span>
            <p
              className={`whitespace-pre-wrap text-[15px] leading-relaxed border-l ${isError ? 'border-[var(--danger)]/40 text-[var(--danger)]' : 'border-[var(--accent-border)] text-[var(--text)]'} pl-3 -ml-3`}
            >
              {content}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex w-full justify-start msg-enter">
      <div className="flex gap-3 max-w-[85%]">
        <span className="font-mono text-sm pt-0.5 text-[var(--accent)] cursor-blink">
          &gt;
        </span>
        <p className="text-[15px] text-[var(--text-dim)] border-l border-[var(--accent-border)] pl-3 -ml-3">
          thinking
          <span className="cursor-blink">…</span>
        </p>
      </div>
    </div>
  );
}

function EmptyState({ onPick }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-4 text-center">
      <div>
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-dim)] font-mono text-2xl text-[var(--accent)] shadow-[0_0_24px_var(--accent-glow)]">
          &gt;_
        </span>
        <h1 className="font-mono text-2xl text-[var(--text)] tracking-tight">
          <span className="text-[var(--accent)]">$</span> gate-instructor
        </h1>
        <p className="mt-2 text-sm text-[var(--text-dim)]">
          Ask anything about GATE CS topics or 4th-year placement prep.
        </p>
      </div>
      <div className="grid w-full max-w-md gap-2 sm:grid-cols-2">
        {EXAMPLE_PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => onPick(p)}
            className="rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-2.5 text-left font-mono text-xs text-[var(--text-dim)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--text)] cursor-pointer"
          >
            <span className="text-[var(--accent)]">$ </span>
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

function App() {
  const [messages, setMessages] = useState(() =>
    loadFromStorage(STORAGE_KEY_MESSAGES, [])
  );
  const [topics, setTopics] = useState(() =>
    loadFromStorage(STORAGE_KEY_TOPICS, {})
  );
  const [activeTopic, setActiveTopic] = useState(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, isLoading]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_TOPICS, JSON.stringify(topics));
  }, [topics]);

  function recordTopic(topic, question, answer) {
    if (!topic) return;
    setTopics((prev) => {
      const existing = prev[topic] || [];
      return { ...prev, [topic]: [...existing, { question, answer }] };
    });
  }

  async function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const nextHistory = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: nextHistory,
          message: trimmed,
        }),
      });

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: 'model', content: data.reply },
      ]);
      if (data.topic) {
        recordTopic(data.topic, trimmed, data.reply);
        setActiveTopic(data.topic);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          content:
            "Couldn't reach the instructor backend. Check your connection and try again.",
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function handleNewChat() {
    setMessages([]);
    setActiveTopic(null);
    setSidebarOpen(false);
  }

  function handleSelectTopic(topic) {
    setActiveTopic((prev) => (prev === topic ? null : topic));
  }

  function handleSelectQuestion(topic, idx) {
    const entry = topics[topic]?.[idx];
    if (!entry) return;
    setSidebarOpen(false);
    setActiveTopic(topic);
    setMessages((prev) => [
      ...prev,
      { role: 'user', content: entry.question },
      { role: 'model', content: entry.answer },
    ]);
  }

  return (
    <div className="flex h-svh w-full">
      <Sidebar
        topics={topics}
        activeTopic={activeTopic}
        onSelectTopic={handleSelectTopic}
        onSelectQuestion={handleSelectQuestion}
        onNewChat={handleNewChat}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="grid-texture flex min-w-0 flex-1 flex-col">
        {/* header */}
        <header className="flex items-center justify-between border-b border-[var(--border-soft)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setSidebarOpen(true)}
              className="mr-1 flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] md:hidden"
              aria-label="Open sidebar"
            >
              ☰
            </button>
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--accent-border)] bg-[var(--accent-dim)] font-mono text-sm text-[var(--accent)]">
              &gt;_
            </span>
            <div>
              <h2 className="font-mono text-sm font-medium text-[var(--text)]">
                GATE Instructor
              </h2>
              <p className="text-xs text-[var(--text-faint)]">
                DSA &amp; placement prep, no fluff
              </p>
            </div>
          </div>
          {activeTopic && (
            <span
              className="flex items-center gap-1.5 rounded-full border border-[var(--border)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-dim)]"
              style={{ borderColor: colorForTopic(activeTopic) + '55' }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: colorForTopic(activeTopic) }}
              />
              {activeTopic}
            </span>
          )}
        </header>

        {/* message list / empty state */}
        {messages.length === 0 ? (
          <EmptyState onPick={(p) => sendMessage(p)} />
        ) : (
          <div
            ref={scrollRef}
            className="scroll-thin flex-1 overflow-y-auto px-5 py-6"
          >
            <div className="mx-auto flex max-w-3xl flex-col gap-5">
              {messages.map((m, i) => (
                <Message
                  key={i}
                  role={m.role}
                  content={m.content}
                  isError={m.isError}
                />
              ))}
              {isLoading && <TypingIndicator />}
            </div>
          </div>
        )}

        {/* input bar */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-[var(--border-soft)] px-5 py-4"
        >
          <div className="mx-auto max-w-3xl">
            <div className="flex items-end gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 transition-colors focus-within:border-[var(--accent-border)] focus-within:shadow-[0_0_0_3px_var(--accent-dim)]">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a GATE or placement question…"
                rows={1}
                className="flex-1 resize-none bg-transparent py-1.5 text-[15px] text-[var(--text)] placeholder:text-[var(--text-faint)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--accent)] font-mono text-sm text-[#060a10] shadow-[0_0_16px_var(--accent-glow)] transition-opacity disabled:opacity-30 disabled:shadow-none cursor-pointer disabled:cursor-not-allowed"
                aria-label="Send message"
              >
                →
              </button>
            </div>
            <p className="mt-2 text-center text-xs text-[var(--text-faint)]">
              Enter to send · Shift+Enter for a new line
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
