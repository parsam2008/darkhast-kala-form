"use client";

import { useState, type ChangeEventHandler } from "react";

type PasswordFieldProps = {
  id: string;
  name: string;
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  autoComplete: string;
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
  required?: boolean;
  className?: string;
  label: string;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
};

const EYE_ICON =
  "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Zm9.5 2.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z";
const EYE_OFF_ICON =
  "M4 4l16 16M10.6 6.1A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-2.3 3.1M6.4 8.2A16.6 16.6 0 0 0 2.5 12S6 18 12 18a9 9 0 0 0 3.6-.7M9.9 9.9a3 3 0 0 0 4.2 4.2";

export default function PasswordField({
  id,
  name,
  value,
  onChange,
  autoComplete,
  placeholder,
  minLength,
  maxLength,
  required,
  className = "",
  label,
  ariaInvalid,
  ariaDescribedBy,
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const describedBy = [ariaDescribedBy, `${id}-visibility-hint`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={isVisible ? "text" : "password"}
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={maxLength}
        required={required}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        dir="ltr"
        aria-invalid={ariaInvalid}
        aria-describedby={describedBy}
        className={`${className} !pe-12`}
      />
      <button
        type="button"
        onClick={() => setIsVisible((visible) => !visible)}
        onMouseDown={(event) => event.preventDefault()}
        aria-label={
          isVisible ? `پنهان کردن ${label}` : `نمایش ${label}`
        }
        aria-pressed={isVisible}
        aria-controls={id}
        title={isVisible ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
        className="absolute left-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#BF0016] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0016]"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d={isVisible ? EYE_OFF_ICON : EYE_ICON}
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <span id={`${id}-visibility-hint`} className="sr-only">
        {isVisible
          ? "رمز عبور در حال حاضر قابل مشاهده است."
          : "رمز عبور در حال حاضر پنهان است."}
      </span>
    </div>
  );
}
