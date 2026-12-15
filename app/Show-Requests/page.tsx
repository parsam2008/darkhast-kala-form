"use client";

import { useEffect, useState } from "react";
import DeleteConfirmDialog from "../DeleteConfirmDialog";

const persianDateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "UTC",
});

const formatRequestDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : persianDateFormatter.format(date);
};

export default function ShowRequests() {
  const table = [
    { id: "row", title: "ردیف" },
    { id: "requestUnit", title: " واحد درخواست‌کننده" },
    { id: "description", title: "شرح" },
    { id: "quantity", title: "تعداد" },
    { id: "priceRange", title: "حدود قیمت" },
    { id: "usage", title: "کاربرد" },
    { id: "requestDate", title: "تاریخ درخواست" },
    { id: "details", title: "توضیحات" },
    { id: "", title: "" }
  ];

  type RequestFields = {
    _id: string;
    requestUnit: string;
    requestDate: string;
    commodityDescription: string;
    quantity: number;
    priceRange: string;
    commodityUsage: string;
    additionalDetails: string;
  };

  const [requests, setRequest] = useState<RequestFields[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<RequestFields | null>(null);

  useEffect(() => {
    const getInformation = async () => {
      try {
        const response = await fetch("/api/requests");
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "دریافت درخواست‌ها ناموفق بود.");
        }

        setRequest(Array.isArray(data.requests) ? data.requests : []);
      } catch (error) {
        setError(error instanceof Error ? error.message : "خطای نامشخصی رخ داد.");
      } finally {
        setIsLoading(false);
      }
    };

    getInformation();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const id = deleteTarget._id;
    setDeletingId(id);
    setDeleteError("");

    try {
      const response = await fetch(`/api/requests?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "حذف درخواست ناموفق بود.");
      }

      setRequest((currentRequests) =>
        currentRequests.filter((request) => request._id !== id),
      );
      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "حذف درخواست ناموفق بود.",
      );
    } finally {
      setDeletingId("");
    }
  };

  return (
    <>
      {deleteError && (
        <p role="alert" className="mb-4 text-center text-sm text-red-600">
          {deleteError}
        </p>
      )}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr className="bg-white border-b border-slate-200">
              <th
                colSpan={table.length}
                className="px-4 py-4 text-center text-base font-bold text-slate-800"
              >
                اطلاعات درخواست کالا / خدمات
              </th>
            </tr>
            <tr>
              {table.map((data) => (
                <th
                  className="px-4 py-3 text-start font-bold w-16"
                  key={data.id}
                >
                  {data.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody id="table-body" className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td
                  colSpan={table.length}
                  className="px-4 py-3 text-center"
                >
                  در حال بارگذاری...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td
                  colSpan={table.length}
                  className="px-4 py-3 text-center text-red-600"
                >
                  {error}
                </td>
              </tr>
            ) : (
              requests.map((request, index) => (
                <tr key={request._id}>
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="px-4 py-3">{request.requestUnit}</td>
                  <td className="px-4 py-3">{request.commodityDescription}</td>
                  <td className="px-4 py-3">{request.quantity}</td>
                  <td className="px-4 py-3">{request.priceRange}</td>
                  <td className="px-4 py-3">{request.commodityUsage}</td>
                  <td className="px-4 py-3">
                    {formatRequestDate(request.requestDate)}
                  </td>
                  <td className="px-4 py-3">{request.additionalDetails}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError("");
                        setDeleteTarget(request);
                      }}
                      disabled={deletingId !== ""}
                      className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-600 transition-all duration-200 hover:border-red-600 hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      حذف درخواست
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {deleteTarget && (
        <DeleteConfirmDialog
          requestLabel={deleteTarget.commodityDescription}
          isDeleting={deletingId === deleteTarget._id}
          error={deleteError}
          onCancel={() => {
            if (!deletingId) setDeleteTarget(null);
          }}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
}
