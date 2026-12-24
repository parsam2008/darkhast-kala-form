import { Suspense } from "react";
import Form from "./Form";
import HomeRequestForm from "./HomeRequestForm";

export default function Home() {
  return (
    <Suspense fallback={<Form initialEditId="" />}>
      <HomeRequestForm />
    </Suspense>
  );
}
