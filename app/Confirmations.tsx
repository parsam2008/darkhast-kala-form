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
      <h3 className="mb-[18px] text-base font-bold text-[#053664]">
        تأیید و امضا
      </h3>

      <div className="mt-5 grid grid-cols-5 gap-3">
        {endorsers.map((endorser) => (
          <div
            className="min-h-[120px] rounded-[10px] border border-[#e2e8f0] px-[10px] py-[15px] text-center"
            key={endorser.id}
          >
            <label className="mb-5 block text-[#334155]">
              {endorser.title}
            </label>
            <input
              type="text"
              name={`confirmation_${endorser.id}`}
              placeholder="نام و امضا"
              required
              className="rounded-none border-0 border-b border-dashed border-[#94a3b8] text-center"
            />
          </div>
        ))}
      </div>
    </>
  );
};

export default Confirmations;
