const TOPIC_COLORS = [
  '#2ee6ff',
  '#7c5cff',
  '#ff5c9e',
  '#5cffb0',
  '#ffd166',
  '#5c9eff',
];

function colorForTopic(topic) {
  let hash = 0;
  for (let i = 0; i < topic.length; i++) {
    hash = (hash << 5) - hash + topic.charCodeAt(i);
    hash |= 0;
  }
  return TOPIC_COLORS[Math.abs(hash) % TOPIC_COLORS.length];
}

function Sidebar({
  topics,
  activeTopic,
  onSelectTopic,
  onSelectQuestion,
  onNewChat,
  isOpen,
  onClose,
}) {
  const topicNames = Object.keys(topics);

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
        />
      )}
      <aside
        className={`fixed z-30 h-full w-64 shrink-0 border-r border-[var(--border-soft)] bg-[var(--bg-sidebar)] transition-transform md:relative md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="p-3">
            <button
              onClick={onNewChat}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-[var(--accent-border)] bg-[var(--accent-dim)] px-3 py-2.5 font-mono text-xs text-[var(--accent)] transition-colors hover:bg-[var(--accent-dim)]/80 cursor-pointer"
            >
              + new chat
            </button>
          </div>

          <div className="scroll-thin flex-1 overflow-y-auto px-3 pb-4">
            <p className="px-1 pb-2 pt-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-faint)]">
              Subjects
            </p>

            {topicNames.length === 0 ? (
              <p className="px-1 py-3 text-xs text-[var(--text-faint)]">
                Topics appear here automatically as you ask questions.
              </p>
            ) : (
              <div className="flex flex-col gap-1">
                {topicNames.map((topic) => {
                  const isActive = activeTopic === topic;
                  const color = colorForTopic(topic);
                  return (
                    <div key={topic}>
                      <button
                        onClick={() => onSelectTopic(topic)}
                        className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--bg-raised)] text-[var(--text)]'
                            : 'text-[var(--text-dim)] hover:bg-[var(--bg-raised)]/60 hover:text-[var(--text)]'
                        }`}
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{
                            background: color,
                            boxShadow: `0 0 6px ${color}`,
                          }}
                        />
                        <span className="flex-1 truncate">{topic}</span>
                        <span className="shrink-0 rounded-full bg-[var(--border)] px-1.5 py-0.5 text-[10px] text-[var(--text-faint)]">
                          {topics[topic].length}
                        </span>
                      </button>

                      {isActive && (
                        <div className="ml-3 flex flex-col gap-0.5 border-l border-[var(--border-soft)] pl-3 pt-1">
                          {topics[topic].map((entry, idx) => (
                            <button
                              key={idx}
                              onClick={() => onSelectQuestion(topic, idx)}
                              className="truncate rounded px-2 py-1.5 text-left text-xs text-[var(--text-faint)] transition-colors hover:bg-[var(--bg-raised)]/50 hover:text-[var(--text-dim)] cursor-pointer"
                              title={entry.question}
                            >
                              {entry.question}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="border-t border-[var(--border-soft)] p-3">
            <p className="font-mono text-[11px] text-[var(--text-faint)]">
              <span className="text-[var(--accent)]">&gt;_</span> GATE
              Instructor
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
export { colorForTopic };
