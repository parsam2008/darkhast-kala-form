import type { Withdrawal } from "./lib/workflow";

export default function WithdrawalStatus({
  row,
  expanded = false,
}: {
  row: { withdrawal?: Withdrawal | null; withdrawalHistory?: Withdrawal[] };
  expanded?: boolean;
}) {
  const history = row.withdrawalHistory ?? [];
  const entries = row.withdrawal ? [...history, row.withdrawal] : history;
  if (!entries.length) return null;
  return (
    <div className="my-2 space-y-2 text-sm">
      {(expanded ? entries : entries.slice(-1)).map((item) => (
        <div
          key={item._id}
          className="rounded-xl border border-amber-200 bg-amber-50 p-3 leading-7 text-amber-950"
        >
          تقاضای {item.kind === "delete" ? "حذف" : "لغو"}{" "}
          {item.actor ? (
            <>
              توسط {item.actor} {item.approved ? "تأیید" : "رد"} شد.
            </>
          ) : (
            <>
              در انتظار تصمیم {item.reviewer || "مدیر سامانه"} است. گردش درخواست
              تا آن زمان متوقف می‌ماند.
            </>
          )}
          {expanded && (
            <>
              <p className="whitespace-pre-wrap break-words">{item.reason}</p>
              <small>
                ارسال در {new Date(item.at).toLocaleString("fa-IR")}
                {item.decidedAt &&
                  " · تصمیم در " +
                    new Date(item.decidedAt).toLocaleString("fa-IR")}
              </small>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
