import type { ReactNode, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from "react";

/*
 * Form fields.
 *
 * Each field owns the three things that are easy to forget and invisible when
 * missing:
 *
 *   1. The label is bound to the control with `htmlFor`/`id`.
 *   2. Hint and error text are announced, via `aria-describedby`.
 *   3. An invalid control is marked `aria-invalid`, so the state is exposed to
 *      assistive technology and not carried by colour alone (WCAG 1.4.1).
 *
 * None of these set `outline: none`. The sitewide `:focus-visible` ring is the
 * focus indicator and removing it is a WCAG 2.4.7 failure.
 */

type FieldShellProps = {
  id: string;
  label: ReactNode;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
};

/** Ids for a field's hint and error, so controls and messages agree on them. */
export function fieldIds(id: string) {
  return { hintId: `${id}-hint`, errorId: `${id}-error` };
}

/** The `aria-describedby` value for a control, or undefined when nothing describes it. */
export function describedBy(id: string, hasHint: boolean, hasError: boolean): string | undefined {
  const { hintId, errorId } = fieldIds(id);
  const parts = [hasHint ? hintId : null, hasError ? errorId : null].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : undefined;
}

function FieldShell({ id, label, optional, hint, error, className, children }: FieldShellProps) {
  const { hintId, errorId } = fieldIds(id);

  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {optional ? <span className="field-optional">Optional</span> : null}
      </label>
      {children}
      {hint ? (
        <span id={hintId} className="field-hint">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={errorId} className="field-error">
          {/* The icon means the state survives without colour. */}
          <span aria-hidden="true">!</span>
          <span>{error}</span>
        </span>
      ) : null}
    </div>
  );
}

type SharedProps = {
  id: string;
  label: ReactNode;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  fieldClassName?: string;
};

export function TextField({
  id,
  label,
  optional,
  hint,
  error,
  fieldClassName,
  className,
  ...rest
}: SharedProps & Omit<InputHTMLAttributes<HTMLInputElement>, "id">) {
  return (
    <FieldShell id={id} label={label} optional={optional} hint={hint} error={error} className={fieldClassName}>
      <input
        {...rest}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, Boolean(hint), Boolean(error))}
        className={`field-control ${className ?? ""}`.trim()}
      />
    </FieldShell>
  );
}

export function TextAreaField({
  id,
  label,
  optional,
  hint,
  error,
  fieldClassName,
  className,
  ...rest
}: SharedProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">) {
  return (
    <FieldShell id={id} label={label} optional={optional} hint={hint} error={error} className={fieldClassName}>
      <textarea
        {...rest}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, Boolean(hint), Boolean(error))}
        className={`field-control resize-y ${className ?? ""}`.trim()}
      />
    </FieldShell>
  );
}

export function SelectField({
  id,
  label,
  optional,
  hint,
  error,
  fieldClassName,
  className,
  children,
  ...rest
}: SharedProps & Omit<SelectHTMLAttributes<HTMLSelectElement>, "id">) {
  return (
    <FieldShell id={id} label={label} optional={optional} hint={hint} error={error} className={fieldClassName}>
      <select
        {...rest}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, Boolean(hint), Boolean(error))}
        className={`field-control field-select ${className ?? ""}`.trim()}
      >
        {children}
      </select>
    </FieldShell>
  );
}
