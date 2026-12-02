// Generic accessible field: input / textarea / select
export default function FormField({
  label,
  id,
  error,
  required,
  as = 'input',
  hint,
  children,
  ...props
}) {
  const baseClass = `
    w-full rounded-lg border px-3 py-2 text-sm text-slate-900
    shadow-sm outline-none transition
    focus:border-blue-500 focus:ring-2 focus:ring-blue-100
    disabled:bg-slate-50 disabled:text-slate-400
    ${error ? 'border-red-400 focus:border-red-400 focus:ring-red-100' : 'border-slate-300'}
  `;

  return (
    <div className="flex flex-col gap-1 w-full">
      <label htmlFor={id} className="text-sm font-medium text-slate-700 select-none">
        {label}
        {required && <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>}
      </label>

      {as === 'select' ? (
        <select id={id} className={baseClass} {...props}>
          {children}
        </select>
      ) : as === 'textarea' ? (
        <textarea id={id} rows={4} className={`${baseClass} resize-y`} {...props} />
      ) : (
        <input id={id} className={baseClass} {...props} />
      )}

      {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
      {error && <p className="text-xs text-red-500 leading-snug">{error}</p>}
    </div>
  );
}
