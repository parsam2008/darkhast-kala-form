"use client";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
// import { useState } from "react";
const ApplicatorInformations = () => {
  // const [requestDate, setRequestDate] = useState(null);
  return (
    <>
      <div>
        <div>
          <h1 style={{ color: "#053664", textAlign: "center" }}>
            فرم درخواست کالا
          </h1>
        </div>
      </div>

      <h3 className="mb-[18px] text-base font-bold text-[#053664]">
        اطلاعات درخواست‌کننده
      </h3>

      <div className="mb-[35px] grid grid-cols-2 gap-5">
        <div className="flex flex-col gap-2">
          <label className="text-[13px] font-semibold text-[#053664]">
            واحد درخواست‌کننده
          </label>
          <input
            type="text"
            placeholder="نام واحد را وارد کنید"
            required
            className="placeholder:text-center h-[45px] w-full rounded-[9px] border border-[#cbd5e1] bg-white px-[13px] py-[10px] text-[13px] outline-none transition duration-200 focus:border-[#053664] focus:shadow-[0_0_0_3px_#2563eb15]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[13px] font-semibold text-[#053664]">
            تاریخ درخواست
          </label>
          <DatePicker
            // value={requestDate}
            // onChange={setRequestDate()}
            calendar={persian}
            locale={persian_fa}
            calendarPosition="bottom-right"
            editable={false}
            inputClass="date-input"
            placeholder="تاریخ درخواست"
            className="h-[45px] w-full rounded-[9px] border border-[#cbd5e1] bg-white px-[13px] py-[10px] text-[13px] outline-none transition duration-200 focus:border-[#053664] focus:shadow-[0_0_0_3px_#2563eb15]"
          />
        </div>
      </div>
    </>
  );
};

export default ApplicatorInformations;
