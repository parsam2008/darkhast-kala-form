const AdditionalDetails = () => {
  return (
    <>
      <h3 className="mb-[18px] text-base font-bold text-[#053664]">توضیحات تکمیلی</h3>

      <div className="mb-[35px] overflow-x-auto">
        <table className="w-full min-w-[750px] overflow-hidden rounded-[10px] border border-[#e2e8f0] border-separate border-spacing-0">
          <thead>
            <tr>
              <th className="bg-[#eff6ff] px-[10px] py-[15px] text-center text-[13px] font-bold text-[#053664]">توضیحات</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td className="border-t border-[#e2e8f0] p-[9px] text-center">
                <textarea
                  name="additionalDetails"
                  placeholder="توضیحات تکمیلی درخواست را وارد کنید..."
                  className="h-[150px] w-full resize-none rounded-[9px] border border-[#cbd5e1] font-inherit placeholder:text-center"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
};

export default AdditionalDetails;
