import type { ReactNode } from "react";

export type StateTone = "success" | "warning" | "danger" | "info";

/*
 * A short status message. Each tone pairs its colour with a word, so the
 * meaning survives for anyone who cannot distinguish the colours (WCAG 1.4.1).
 *
 * `danger` and `warning` announce assertively because they report something
 * that just went wrong; `success` and `info` announce politely.
 */
const toneLabel: Record<StateTone, string> = {
  success: "Success",
  warning: "Warning",
  danger: "Error",
  info: "Note",
};

export function StateBanner({
  tone,
  children,
  label,
  className,
}: {
  tone: StateTone;
  children: ReactNode;
  /** Overrides the default visually-hidden tone word. */
  label?: string;
  className?: string;
}) {
  const assertive = tone === "danger" || tone === "warning";

  return (
    <div
      role={assertive ? "alert" : "status"}
      className={`state-banner state-banner--${tone} ${className ?? ""}`.trim()}
    >
      <span className="sr-only">{label ?? toneLabel[tone]}: </span>
      <span>{children}</span>
    </div>
  );
}
