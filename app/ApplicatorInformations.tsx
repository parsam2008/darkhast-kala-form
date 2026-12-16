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
    <section>
      <h2 className="mb-5 text-lg font-bold text-slate-800">
        اطلاعات درخواست‌کننده
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="requestUnit"
            className="text-sm font-semibold text-slate-700"
          >
            واحد درخواست‌کننده
          </label>
          <input
            id="requestUnit"
            type="text"
            name="requestUnit"
            placeholder="نام واحد را وارد کنید"
            required
            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-[#BF0016] focus:bg-white focus:shadow-[0_0_0_4px_rgba(191,0,22,0.08)]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
            تاریخ درخواست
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
          </label>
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
    </section>
  );
};

export default ApplicatorInformations;
