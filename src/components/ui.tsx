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
          <h1 className="text-2xl font-semibold text-[#f2f2f4]">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-[#9a9aa4]">{subtitle}</p>}
        </div>
        {action}
      </div>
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
      <h2 className="text-sm font-medium text-[#c7c7cf]">{children}</h2>
      {right}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-[rgba(99,102,241,0.25)] px-4 py-6 text-center text-sm text-[#9a9aa4]">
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
    "text-sm font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-40";
  const styles = {
    primary: "bg-[var(--color-gold)] text-white hover:bg-[var(--color-gold-bright)]",
    ghost:
      "border border-[rgba(255,255,255,0.12)] text-[#e7e7ea] hover:bg-[rgba(255,255,255,0.06)]",
    danger:
      "border border-[rgba(239,68,68,0.4)] text-[#f87171] hover:bg-[rgba(239,68,68,0.1)]",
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
