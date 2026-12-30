import { useState, type FormEvent } from "react";
import { number, type Item } from "./types";
import { getCurrentStage, STAGE_COPY } from "../lib/workflow";

export default function Bulk({
  items,
  done,
}: {
  items: Item[];
  done: (message: string) => void;
}) {
  const [saving, setSaving] = useState(false);
  const targets = items.flatMap((row) => {
    if (!("status" in row) || row.status !== "active" || row.withdrawal) return [];
    const stage = getCurrentStage(row);
    return stage ? [{ row, stage }] : [];
  });
  if (!targets.length) return null;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const selected = targets.filter(({ row }) =>
      data.getAll("id").includes(row._id),
    );
    if (
      !selected.length ||
      saving ||
      !window.confirm(
        "مسئول فعلی " +
          number(selected.length) +
          " درخواست به " +
          data.get("username") +
          " تغییر کند؟",
      )
    )
      return;
    setSaving(true);
    const failed: string[] = [];
    for (const { row } of selected) {
      try {
        const result = await fetch("/api/admin", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "assign",
            id: row._id,
            updatedAt: row.updatedAt,
            reason: data.get("reason"),
            username: data.get("username"),
          }),
        });
        if (result.ok) continue;
      } catch {}
      failed.push(row.commodityDescription);
    }
    setSaving(false);
    done(
      number(selected.length - failed.length) +
        " ارجاع موفق" +
        (failed.length ? " · ارجاع ناموفق برای " + failed.join("، ") : ""),
    );
  }
  return (
    <details className="advanced">
      <summary>ارجاع گروهی درخواست‌های این صفحه</summary>
      <form onSubmit={submit}>
        <fieldset disabled={saving} className="w-full">
          {targets.map(({ row, stage }) => (
            <label
              key={row._id}
              style={{ display: "block", width: "100%", margin: "8px 0" }}
            >
              <input
                style={{ width: 18, height: 18, verticalAlign: "middle" }}
                type="checkbox"
                name="id"
                value={row._id}
              />{" "}
              {row.commodityDescription} · {row.requestUnit} ·{" "}
              {STAGE_COPY[stage].role} · {row.confirmations[stage]}
            </label>
          ))}
          <input
            name="username"
            placeholder="نام کاربری مسئول جدید"
            required
            maxLength={32}
          />
          <input
            name="reason"
            placeholder="دلیل ارجاع"
            required
            maxLength={500}
          />
          <button className="primary">
            {saving ? "در حال ارجاع…" : "ارجاع موارد انتخابی"}
          </button>
        </fieldset>
      </form>
    </details>
  );
}
