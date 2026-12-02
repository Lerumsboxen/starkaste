"use client";

// Komponenter med eget tillstånd. Samma beteende som i designsystemet.
import { useState } from "react";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function SlotPicker({
  slots,
  value,
  defaultValue = null,
  onChange,
  label = "Välj tid",
}: {
  slots: { time: string; full?: boolean }[];
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (time: string) => void;
  label?: string;
}) {
  const [inner, setInner] = useState<string | null>(defaultValue);
  const current = value !== undefined ? value : inner;
  return (
    <div className="st-slots" role="group" aria-label={label}>
      {slots.map((s) => (
        <button
          key={s.time}
          type="button"
          disabled={!!s.full}
          aria-pressed={current === s.time}
          className={cx("st-slot", current === s.time && "is-on")}
          onClick={() => {
            if (value === undefined) setInner(s.time);
            onChange?.(s.time);
          }}
        >
          {s.time}
          {s.full ? <small>Fullt</small> : null}
        </button>
      ))}
    </div>
  );
}

export function TabBar({
  items,
  active,
}: {
  items: { id: string; label: string; href: string }[];
  active: string;
}) {
  return (
    <nav className="st-tabbar" aria-label="Huvudmeny">
      {items.map((it) => {
        const on = it.id === active;
        return (
          <a key={it.id} href={it.href} aria-current={on ? "page" : undefined} className={cx("st-tab", on && "is-on")}>
            <i aria-hidden="true" />
            {it.label}
          </a>
        );
      })}
    </nav>
  );
}
