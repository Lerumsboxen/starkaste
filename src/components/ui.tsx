// Komponenter från designsystemet Starkaste, portade till React.
// Klassnamnen (st-*) och stilarna kommer från src/styles/components.css.
import type { ButtonHTMLAttributes, ReactNode } from "react";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/* Loggan: ett S med en skivstång genom mitten. Tar textens färg. */
const MARK_S = "M106 16 H68 A16 16 0 0 0 68 48 H92 A16 16 0 0 1 92 80 H54";
const MARK_BARS: Array<[number, number, number, number, number]> = [
  [6, 45.5, 148, 5, 2.5],
  [7, 39, 5, 18, 2],
  [14, 31, 7, 34, 2.5],
  [23, 24, 9, 48, 2.5],
  [128, 24, 9, 48, 2.5],
  [139, 31, 7, 34, 2.5],
  [148, 39, 5, 18, 2],
];

export function Mark({ className }: { className?: string }) {
  // Samma mask-id i varje instans är ofarligt: definitionerna är identiska.
  return (
    <svg className={cx("st-mark", className)} viewBox="0 0 160 96" aria-hidden="true" focusable="false">
      <defs>
        <mask id="st-mark-gap" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="96">
          <rect width="160" height="96" fill="#fff" />
          <path d={MARK_S} fill="none" stroke="#000" strokeWidth={22} />
        </mask>
      </defs>
      <g fill="currentColor" mask="url(#st-mark-gap)">
        {MARK_BARS.map(([x, y, w, h, r], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx={r} />
        ))}
      </g>
      <path d={MARK_S} fill="none" stroke="currentColor" strokeWidth={12} />
    </svg>
  );
}

export function Wordmark({
  brand = "starkaste",
  logoSrc,
  mark = true,
  className,
}: {
  brand?: "starkaste" | "lerumsboxen";
  logoSrc?: string;
  mark?: boolean;
  className?: string;
}) {
  if (brand === "lerumsboxen") {
    return (
      <span className={cx("st-wordmark", "st-wordmark-lbx", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {logoSrc ? <img src={logoSrc} alt="" width={28} height={28} /> : null}
        <span>Lerumsboxen</span>
      </span>
    );
  }
  return (
    <span className={cx("st-wordmark", className)}>
      {mark ? <Mark /> : null}
      <span>
        starkaste<em>.se</em>
      </span>
    </span>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  block,
  className,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "sm";
  block?: boolean;
}) {
  return (
    <button
      type={type}
      {...rest}
      className={cx("st-btn", `st-btn-${variant}`, size === "sm" && "st-btn-sm", block && "st-btn-block", className)}
    />
  );
}

export type BadgeTone = "neutral" | "accent" | "public" | "account" | "member" | "success" | "warning" | "danger";

export function Badge({ tone = "neutral", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return <span className={cx("st-badge", `st-badge-${tone}`, className)}>{children}</span>;
}

const LEVELS = { besokare: "Besökare", konto: "Konto", medlem: "Lerumsboxen-medlem" } as const;

export function PlateMark({ level = "konto", label }: { level?: keyof typeof LEVELS; label?: string }) {
  return (
    <span className={cx("st-plate", `st-plate-${level}`)}>
      <i aria-hidden="true" />
      <b>{label ?? LEVELS[level]}</b>
    </span>
  );
}

export function Card({
  eyebrow,
  title,
  featured,
  href,
  children,
  className,
}: {
  eyebrow?: string;
  title?: ReactNode;
  featured?: boolean;
  href?: string;
  children?: ReactNode;
  className?: string;
}) {
  const classes = cx("st-card", featured && "st-card-featured", href && "st-card-action", className);
  const inner = (
    <>
      {eyebrow ? <span className="st-eyebrow">{eyebrow}</span> : null}
      {title ? <span className="st-card-title">{title}</span> : null}
      {children ? <div className="st-card-body">{children}</div> : null}
    </>
  );
  return href ? (
    <a href={href} className={classes}>
      {inner}
    </a>
  ) : (
    <div className={classes}>{inner}</div>
  );
}

export function WorkoutCard({ date, title, parts }: { date?: string; title: string; parts: string[] }) {
  return (
    <article className="st-card st-workout">
      <span className="st-eyebrow">Dagens pass{date ? ` · ${date}` : ""}</span>
      <span className="st-workout-title">{title}</span>
      <ol>
        {parts.map((part, i) => (
          <li key={i}>{part}</li>
        ))}
      </ol>
    </article>
  );
}

export function StatTile({ label, value, unit, delta }: { label: string; value: ReactNode; unit?: string; delta?: string }) {
  return (
    <div className="st-card st-stat">
      <span className="st-eyebrow">{label}</span>
      <span className="st-stat-value">
        {value}
        {unit ? <small> {unit}</small> : null}
      </span>
      {delta ? <span className="st-stat-delta">▲ {delta}</span> : null}
    </div>
  );
}

export function LockedNotice({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="st-locked">
      <span className="st-locked-icon" aria-hidden="true" />
      <div>
        <p>{children}</p>
        {action}
      </div>
    </div>
  );
}

export function PoweredBy({ className }: { className?: string }) {
  return (
    <span className={cx("st-powered", className)}>
      Powered by <b>Lerumsboxen</b>
    </span>
  );
}
