import { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6">
      <div>
        {eyebrow && <div className="eyebrow mb-2">{eyebrow}</div>}
        <h1 className="font-display text-display-md tracking-tight text-ink">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 max-w-2xl text-[14px] text-ink-muted">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}
