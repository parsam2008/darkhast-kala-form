import dynamic from "next/dynamic";
import { useState } from "react";
import persian from "react-date-object/calendars/persian";
import persianFa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import english from "react-date-object/locales/gregorian_en";
import DateObject from "react-date-object";

const Picker = dynamic(() => import("react-multi-date-picker"), { ssr: false });

export default function DateField({
  name,
  title,
  initial,
}: {
  name: "from" | "until";
  title: string;
  initial: string;
}) {
  const [iso, setIso] = useState(initial);
  return (
    <div className="reportDate">
      <label htmlFor={name}>{title}</label>
      <div className="relative">
        <Picker
          id={name}
          calendar={persian}
          locale={persianFa}
          format="YYYY/MM/DD"
          value={
            iso
              ? new DateObject({ date: iso, format: "YYYY-MM-DD" }).convert(
                  persian,
                  persianFa,
                )
              : null
          }
          placeholder="انتخاب تاریخ"
          editable={false}
          containerStyle={{ width: "100%" }}
          calendarPosition="bottom-center"
          onChange={(value) => {
            const selected = Array.isArray(value) ? value.flat()[0] : value;
            setIso(
              selected
                ? new DateObject(selected)
                    .convert(gregorian, english)
                    .format("YYYY-MM-DD")
                : "",
            );
          }}
        />
        {iso && (
          <button
            type="button"
            aria-label={"پاک کردن " + title}
            onClick={() => setIso("")}
          >
            ×
          </button>
        )}
      </div>
      <input type="hidden" name={name} value={iso} />
    </div>
  );
}
