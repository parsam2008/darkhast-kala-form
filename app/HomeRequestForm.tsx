"use client";

import { useSearchParams } from "next/navigation";
import Form from "./Form";

export default function HomeRequestForm() {
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit") ?? "";

  return <Form key={editId || "new-request"} initialEditId={editId} />;
}
