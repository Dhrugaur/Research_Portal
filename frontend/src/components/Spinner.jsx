// Loading spinner
export default function Spinner({ size = 'md' }) {
  const cls = {
    sm: 'h-5 w-5 border-2',
    md: 'h-7 w-7 border-2',
    lg: 'h-10 w-10 border-[3px]',
  }[size] ?? 'h-7 w-7 border-2';

  return (
    <div className="flex items-center justify-center py-10">
      <div
        className={`${cls} animate-spin rounded-full border-slate-200 border-t-blue-600`}
      />
    </div>
  );
}
