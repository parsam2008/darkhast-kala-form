const Confirmations = () => {
  const endorsers = [
    { id: "requester", title: "درخواست‌کننده" },
    { id: "verifier", title: "تأییدکننده" },
    { id: "approver", title: "تصویب‌کننده" },
    { id: "deliverer", title: "تحویل‌دهنده" },
    { id: "recipient", title: "تحویل‌گیرنده" },
  ];
  return (
    <>
      <h2 className="mb-5 text-lg font-bold text-slate-800">
        تأیید و امضا
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {endorsers.map((endorser) => (
          <div
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
            key={endorser.id}
          >
            <label
              htmlFor={`confirmation_${endorser.id}`}
              className="mb-3 block text-sm font-semibold text-slate-700"
            >
              {endorser.title}
            </label>
            <input
              id={`confirmation_${endorser.id}`}
              type="text"
              name={`confirmation_${endorser.id}`}
              placeholder="نام کامل"
              required
              className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-[#BF0016] focus:shadow-[0_0_0_4px_rgba(191,0,22,0.08)]"
            />
          </div>
        ))}
      </div>
    </>
  );
};

export default Confirmations;
