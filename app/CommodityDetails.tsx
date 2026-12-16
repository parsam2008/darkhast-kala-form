const CommodityDetails = () => {
  const columns = [
    {
      name: "commodityDescription",
      label: "شرح کالا / خدمات",
      type: "text",
    },
    { name: "quantity", label: "تعداد", type: "number" },
    { name: "priceRange", label: "حدود قیمت", type: "text" },
    { name: "commodityUsage", label: "کاربرد", type: "text" },
  ];
  return (
    <section>
      <h2 className="mb-5 text-lg font-bold text-slate-800">
        جزئیات کالا / خدمات درخواستی
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {columns.map((column) => (
          <div className="flex flex-col gap-2" key={column.name}>
            <label
              htmlFor={column.name}
              className="text-sm font-semibold text-slate-700"
            >
              {column.label}
            </label>
            <input
              id={column.name}
              type={column.type}
              name={column.name}
              placeholder={column.label}
              required
              min={column.name === "quantity" ? 1 : undefined}
              step={column.name === "quantity" ? 1 : undefined}
              inputMode={column.name === "quantity" ? "numeric" : undefined}
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-[#BF0016] focus:bg-white focus:shadow-[0_0_0_4px_rgba(191,0,22,0.08)]"
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default CommodityDetails;
