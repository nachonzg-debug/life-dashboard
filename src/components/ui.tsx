import type { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <header className="px-5 pt-8 pb-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl text-gold-glow uppercase">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-[#a79b8c]">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="deco-divider mt-4" />
    </header>
  );
}

export function DecoCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`deco-card p-4 ${className}`}>{children}</div>;
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h2 className="font-display text-xs uppercase tracking-[0.18em] text-[var(--color-gold)]">
        {children}
      </h2>
      {right}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-[rgba(212,175,55,0.25)] px-4 py-6 text-center text-sm text-[#8a8077]">
      {children}
    </p>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  const base =
    "font-display text-xs uppercase tracking-wide px-4 py-2 rounded-xl transition-colors disabled:opacity-40";
  const styles = {
    primary:
      "bg-[var(--color-gold)] text-black hover:bg-[var(--color-gold-bright)] shadow-[0_0_14px_rgba(212,175,55,0.35)]",
    ghost:
      "border border-[rgba(212,175,55,0.4)] text-[var(--color-gold-bright)] hover:bg-[rgba(212,175,55,0.08)]",
    danger:
      "border border-[rgba(179,24,47,0.6)] text-[#ff6b7a] hover:bg-[rgba(179,24,47,0.12)]",
  }[variant];

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${styles} ${className}`}>
      {children}
    </button>
  );
}

export function Pill({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px]"
      style={{ background: `${color}1a`, color, border: `1px solid ${color}55` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
      {children}
    </span>
  );
}
