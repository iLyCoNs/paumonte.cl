import React from "react";
import { PaymentResultView } from "@/components/PaymentResultView";

export default function PagoFalloPage() {
  return <PaymentResultView outcome="failure" />;
}
