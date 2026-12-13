const CommodityDetails = () => {
  const columns = [
    { name: "commodityDescription", placeholder: "شرح کالا", type: "text" },
    { name: "quantity", placeholder: "تعداد", type: "number" },
    { name: "priceRange", placeholder: " بازه قیمت", type: "text" },
    { name: "commodityUsage", placeholder: "کاربرد", type: "text" },
  ];
  return (
    <>
      <h3 className="mb-[18px] text-base font-bold text-[#053664]">جزئیات کالا / خدمات درخواستی</h3>

      <div className="mb-[35px] overflow-x-auto">
        <table className="w-full min-w-[750px] overflow-hidden rounded-[10px] border border-[#e2e8f0] border-separate border-spacing-0">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.name} className="bg-[#eff6ff] px-[10px] py-[15px] text-center text-[13px] font-bold text-[#053664]">{column.placeholder}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {columns.map((column) => (
                <td key={column.name} className="border-t border-[#e2e8f0] p-[9px] text-center">
                  <input
                    type={column.type}
                    name={column.name}
                    placeholder={column.placeholder}
                    required
                    min={column.name === "quantity" ? 1 : undefined}
                    step={column.name === "quantity" ? 1 : undefined}
                    className="placeholder:text-center h-[45px] w-full rounded-[9px] border border-transparent bg-[#f8fafc] px-[13px] py-[10px] text-justify text-[13px] transition focus:border-[#2563eb] focus:bg-white"
                  />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
};

export default CommodityDetails;
