import type { InputHTMLAttributes } from 'react';

export function Input({
  label,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
}) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="text-sm font-medium text-ink-700">{label}</span>}
      <input
        className="w-full rounded-xl border border-gold-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-200/50"
        {...props}
      />
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  );
}

export function Textarea({
  label,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="text-sm font-medium text-ink-700">{label}</span>}
      <textarea
        className="w-full rounded-xl border border-gold-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-200/50"
        rows={4}
        {...props}
      />
    </label>
  );
}
