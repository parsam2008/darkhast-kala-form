import ApplicatorInformations from "./ApplicatorInformations";
import CommodityDetails from "./CommodityDetails";
import AdditionalDetails from "./AdditionalDetails";
import Confirmations from "./Confirmations";
const Form = () => {
  return (
    <>
      <form className="mx-auto max-w-[1100px] rounded-[18px] bg-white p-[35px] shadow-[0_10px_40px_rgba(15,23,42,0.07)]">
        <ApplicatorInformations />
        <CommodityDetails />
        <AdditionalDetails />
        <Confirmations />

        <div className="mt-[30px] flex justify-end gap-3">
          <button
            type="button"
            className="w-[150px] cursor-pointer rounded-md bg-[#be0017] px-[25px] py-3 text-[13px] font-semibold text-white transition duration-200 hover:bg-[#8e0011]"
          >
            ثبت
          </button>
        </div>
      </form>
    </>
  );
};

export default Form;
