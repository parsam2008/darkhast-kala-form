const AdditionalDetails = ({ initialValue = "" }: { initialValue?: string }) => {
  return (
    <section>
      <h2 className="mb-5 text-lg font-bold text-slate-800">
        توضیحات تکمیلی
      </h2>
      <label
        htmlFor="additionalDetails"
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        توضیحات (اختیاری)
      </label>
      <textarea
        id="additionalDetails"
        name="additionalDetails"
        defaultValue={initialValue}
        rows={5}
        placeholder="توضیحات تکمیلی درخواست را وارد کنید..."
        className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-7 outline-none transition placeholder:text-slate-400 focus:border-[#BF0016] focus:bg-white focus:shadow-[0_0_0_4px_rgba(191,0,22,0.08)]"
      />
    </section>
  );
};

export default AdditionalDetails;
