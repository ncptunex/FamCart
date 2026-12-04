import type { FormEvent, ReactNode } from 'react';

type AuthFormProps = {
  title: string;
  subtitle?: string;
  submitLabel: string;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  submitDisabled?: boolean;
  error?: string | null;
  notice?: string | null;
  children: ReactNode;
};

export default function AuthForm({
  title,
  subtitle,
  submitLabel,
  onSubmit,
  submitDisabled = false,
  error,
  notice,
  children,
}: AuthFormProps) {
  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-charcoal">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-charcoal/70">{subtitle}</p>}

        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          {children}

          {error && (
            <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {notice && (
            <div className="rounded-xl bg-sage-light/40 px-4 py-3 text-sm text-sage-dark">
              {notice}
            </div>
          )}

          <button
            type="submit"
            disabled={submitDisabled}
            className="w-full rounded-full bg-sage px-6 py-2.5 font-medium text-white transition hover:bg-sage-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitDisabled ? 'Please wait…' : submitLabel}
          </button>
        </form>
      </div>
    </div>
  );
}
