import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Estado de Pago | Paumonté",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function PagoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
