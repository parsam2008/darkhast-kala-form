"use client";

import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

type ApplicatorInformationsProps = {
  requestDate: Date | null;
  onRequestDateChange: (date: Date | null) => void;
};

const ApplicatorInformations = ({
  requestDate,
  onRequestDateChange,
}: ApplicatorInformationsProps) => {
  return (
    <>
      <div>
        <div>
          <h1
            style={{ color: "#053664", textAlign: "center", fontSize: "27px" }}
          >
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
            name="requestUnit"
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
            value={requestDate ?? ""}
            onChange={(selectedDate) =>
              onRequestDateChange(selectedDate?.toDate() ?? null)
            }
            required
            calendar={persian}
            locale={persian_fa}
            calendarPosition="bottom-right"
            editable={false}
            inputClass="date-input"
            placeholder="تاریخ درخواست"
          />
          <input
            type="hidden"
            name="requestDate"
            value={
              requestDate
                ? `${String(requestDate.getFullYear()).padStart(4, "0")}-${String(requestDate.getMonth() + 1).padStart(2, "0")}-${String(requestDate.getDate()).padStart(2, "0")}`
                : ""
            }
          />
        </div>
      </div>
    </>
  );
};

export default ApplicatorInformations;
