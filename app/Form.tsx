"use client";

import { useState, type FormEvent } from "react";
import ApplicatorInformations from "./ApplicatorInformations";
import CommodityDetails from "./CommodityDetails";
import AdditionalDetails from "./AdditionalDetails";
import Confirmations from "./Confirmations";
import Link from "next/link";
import SuccessDialog from "./SuccessDialog";

const Form = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [requestDate, setRequestDate] = useState<Date | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const value = (name: string) => String(formData.get(name) ?? "");
    setIsSubmitting(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestUnit: value("requestUnit"),
          requestDate: value("requestDate"),
          commodityDescription: value("commodityDescription"),
          quantity: value("quantity"),
          priceRange: value("priceRange"),
          commodityUsage: value("commodityUsage"),
          additionalDetails: value("additionalDetails"),
          confirmations: {
            requester: value("confirmation_requester"),
            verifier: value("confirmation_verifier"),
            approver: value("confirmation_approver"),
            deliverer: value("confirmation_deliverer"),
            recipient: value("confirmation_recipient"),
          },
        }),
      });


      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "ثبت درخواست ناموفق بود.");
      }


      form.reset();
      setRequestDate(null);
      setSuccessMessage("درخواست با موفقیت ثبت شد.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "ثبت درخواست ناموفق بود.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-[1100px] rounded-[18px] bg-white p-[35px] shadow-[0_10px_40px_rgba(15,23,42,0.07)]"
      >
        <ApplicatorInformations
          requestDate={requestDate}
          onRequestDateChange={setRequestDate}
        />
        <CommodityDetails />
        <AdditionalDetails />
        <Confirmations />

        {errorMessage && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {errorMessage}
          </p>
        )}

        <div className="mt-[30px] flex justify-end gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-[150px] cursor-pointer rounded-md bg-[#be0017] px-[25px] py-3 text-[13px] font-semibold text-white transition duration-200 hover:bg-[#8e0011] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "در حال ثبت..." : "ثبت"}
          </button>
        </div>
      </form>

      {successMessage && (
        <SuccessDialog
          eyebrow="ثبت موفق"
          title="درخواست شما ثبت شد"
          description="اطلاعات با موفقیت ذخیره شد و برای پیگیری در سامانه قرار گرفت."
          onClose={() => setSuccessMessage("")}
          action={
            <Link
              href="/Show-Requests"
              onClick={() => setSuccessMessage("")}
              className="inline-flex w-full justify-center rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              برو به صفحه نمایش درخواست‌ها
            </Link>
          }
        />
      )}
    </>
  );
};

export default Form;
