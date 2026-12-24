"use client";

import dynamic from "next/dynamic";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import FieldError from "./FieldError";

const DatePicker = dynamic(() => import("react-multi-date-picker"), {
  ssr: false,
  loading: () => (
    <input
      type="text"
      readOnly
      aria-label="تاریخ درخواست"
      placeholder="در حال بارگذاری تقویم..."
      className="date-input"
    />
  ),
});

type ApplicatorInformationsProps = {
  requestDate: Date | null;
  onRequestDateChange: (date: Date | null) => void;
  requestUnit?: string;
  errors?: Record<string, string>;
  onFieldChange?: (field: string) => void;
};

const ApplicatorInformations = ({
  requestDate,
  onRequestDateChange,
  requestUnit = "",
  errors = {},
  onFieldChange = () => {},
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
            defaultValue={requestUnit}
            placeholder="نام واحد را وارد کنید"
            aria-invalid={Boolean(errors.requestUnit)}
            aria-describedby={errors.requestUnit ? "error-requestUnit" : undefined}
            onChange={() => onFieldChange("requestUnit")}
            className={`h-12 w-full rounded-xl border bg-slate-50 px-4 text-sm outline-none transition focus:bg-white focus:shadow-[0_0_0_4px_rgba(191,0,22,0.08)] ${errors.requestUnit ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-[#BF0016]"}`}
          />
          <FieldError id="error-requestUnit" message={errors.requestUnit} />
        </div>

        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
            تاریخ درخواست
            <DatePicker
              value={requestDate ?? ""}
              onChange={(selectedDate) => {
                onFieldChange("requestDate");
                const picked = Array.isArray(selectedDate)
                  ? selectedDate[0]
                  : selectedDate;
                const singleDate = Array.isArray(picked) ? picked[0] : picked;
                onRequestDateChange(singleDate?.toDate() ?? null);
              }}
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
          <FieldError id="error-requestDate" message={errors.requestDate} />
        </div>
      </div>
    </section>
  );
};

export default ApplicatorInformations;
