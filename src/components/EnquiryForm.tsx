"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitEnquiry, type EnquiryActionState } from "@/app/(site)/contact/actions";
import { enquirySubjectOptions } from "@/lib/content/contact";
import { contactDataNotice } from "@/lib/content/privacy";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { StateBanner } from "@/components/ui/StateBanner";

const initialState: EnquiryActionState = {};

function isValidSubject(value: string): value is keyof typeof enquirySubjectOptions {
  return value in enquirySubjectOptions;
}

export function EnquiryForm({
  defaultSubject = "",
  sentReference = "",
}: {
  defaultSubject?: string;
  sentReference?: string;
}) {
  const [state, formAction, isPending] = useActionState(submitEnquiry, initialState);
  const values = state.values;
  const errors = state.errors ?? {};
  const initialSubject =
    values?.subject ?? (isValidSubject(defaultSubject) ? defaultSubject : "");

  if (sentReference) {
    return (
      <div className="border border-form-border bg-form-bg p-4 sm:p-8 lg:p-12">
        {/* Flat noir with a gold rule — the institutional register. This was a
            two-tone gradient panel. */}
        <div className="relative overflow-hidden rounded-none border-t-2 border-brand-accent bg-noir p-8 text-ivory sm:p-12" role="status">
          <span className="inline-grid h-14 w-14 place-items-center rounded-none border border-gold text-xl text-gold" aria-hidden="true">
            ✓
          </span>
          <h2 className="mt-6 font-serif text-title">Message received.</h2>
          <p className="mt-4 max-w-lg text-sm muted-on-dark">
            Thank you for writing to Origina. Your enquiry is now in our review queue and the
            appropriate team will respond using the details you supplied.
          </p>
          <p className="mt-8 border-t border-gold/30 pt-5 text-eyebrow uppercase tracking-[0.14em] text-gold-light">
            Reference · {sentReference}
          </p>
          <Link href="/contact#enquiry-form" className="btn-gold mt-6 inline-flex">
            Send another enquiry
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-form-border bg-form-bg p-4 sm:p-8 lg:p-12">
      <form action={formAction} className="relative grid gap-5 sm:grid-cols-2" noValidate>
        <div className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        {errors.form ? (
          <StateBanner tone="danger" className="sm:col-span-2">
            {errors.form}
          </StateBanner>
        ) : null}

        <TextField
          id="name"
          name="name"
          label="Full name"
          maxLength={100}
          autoComplete="name"
          required
          defaultValue={values?.name ?? ""}
          error={errors.name}
        />

        <TextField
          id="email"
          name="email"
          type="email"
          label="Email address"
          maxLength={190}
          autoComplete="email"
          required
          defaultValue={values?.email ?? ""}
          error={errors.email}
        />

        <TextField
          id="organization"
          name="organization"
          label="Organisation"
          optional
          maxLength={150}
          autoComplete="organization"
          defaultValue={values?.organization ?? ""}
          error={errors.organization}
        />

        <TextField
          id="phone"
          name="phone"
          type="tel"
          label="Phone"
          optional
          maxLength={40}
          autoComplete="tel"
          defaultValue={values?.phone ?? ""}
          error={errors.phone}
        />

        <SelectField
          id="subject"
          name="subject"
          label="Enquiry type"
          required
          defaultValue={initialSubject}
          error={errors.subject}
          fieldClassName="sm:col-span-2"
        >
          <option value="">Choose enquiry category</option>
          {Object.entries(enquirySubjectOptions).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>

        <TextAreaField
          id="message"
          name="message"
          label="Your message"
          minLength={30}
          maxLength={5000}
          required
          defaultValue={values?.message ?? ""}
          hint="Include the context, opportunity, timing, and next step you are requesting."
          error={errors.message}
          fieldClassName="sm:col-span-2"
          className="min-h-[150px]"
        />

        <p className="border-l-2 border-brand-rule pl-3 text-[0.8125rem] leading-relaxed text-stone-deep sm:col-span-2">
          {contactDataNotice}
        </p>

        <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xs text-[0.8125rem] text-stone-deep">
            By submitting, you consent to Origina using these details to respond to your enquiry.
          </p>
          <button
            type="submit"
            disabled={isPending}
            className="btn-primary w-full disabled:opacity-60 sm:w-auto"
          >
            {isPending ? "Sending…" : "Send enquiry"}
          </button>
        </div>
      </form>
    </div>
  );
}
