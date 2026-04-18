import { useMemo, useState } from 'react';

export interface CommandItem {
  id: string;
  label: string;
  hint?: string;
  action: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  commands,
}: {
  isOpen: boolean;
  onClose: () => void;
  commands: CommandItem[];
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return commands;
    return commands.filter((item) => item.label.toLowerCase().includes(q));
  }, [commands, query]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="cmd-overlay" onClick={onClose}>
      <div className="cmd-panel" onClick={(event) => event.stopPropagation()}>
        <div className="cmd-header">
          <input
            className="input"
            autoFocus
            placeholder="Search commands..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <div className="cmd-list">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              className="cmd-item"
              onClick={() => {
                item.action();
                onClose();
              }}
            >
              <span>{item.label}</span>
              {item.hint && <span className="cmd-hint">{item.hint}</span>}
            </button>
          ))}

          {filtered.length === 0 && <p className="cmd-empty">No matching commands.</p>}
        </div>
      </div>
    </div>
  );
}
