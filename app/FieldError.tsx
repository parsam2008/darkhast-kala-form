export default function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p id={id} role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium leading-6 text-rose-800 shadow-sm shadow-rose-900/5">
    <span aria-hidden="true" className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#BF0016] text-[10px] font-black text-white">!</span>
    <span>{message}</span>
  </p>;
}
