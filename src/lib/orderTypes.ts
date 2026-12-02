import type { CampaignPresetId } from "@/data/catalog";

export type DeliveryMethod = "retiro" | "puerto-montt" | "regiones";
export type PaymentChannel = "mercadopago" | "whatsapp";
export type PaymentStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "whatsapp_pending";
export type FulfillmentStatus =
  | "nuevo"
  | "preparando"
  | "listo_retiro"
  | "despachado"
  | "entregado"
  | "cancelado";

export interface OrderCustomerInfo {
  name: string;
  phone: string;
  email: string;
}

export interface OrderDeliveryInfo {
  method: DeliveryMethod;
  label: string;
  address: string;
  commune: string;
  preferredSchedule: string;
  notes: string;
}

export interface OrderLineItem {
  productId: string;
  productName: string;
  quantity: number;
  baseUnitPrice: number;
  unitPrice: number;
  lineTotal: number;
  scentName?: string;
  finishName?: string;
}

export interface OrderRecord {
  id: string;
  externalReference: string;
  createdAt: string;
  updatedAt: string;
  paymentChannel: PaymentChannel;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  campaignId?: CampaignPresetId;
  customer: OrderCustomerInfo;
  delivery: OrderDeliveryInfo;
  items: OrderLineItem[];
  subtotal: number;
  promoDiscount: number;
  total: number;
  mpPreferenceId?: string;
  mpPaymentId?: string;
  mpStatus?: string;
  mpStatusDetail?: string;
  mpPaymentMethod?: string;
  mpPaymentType?: string;
  mpTransactionAmount?: number;
  mpPaidAt?: string;
  whatsappPaymentPreference?: string;
  stockDeducted?: boolean;
}

export const SCHEDULE_OPTIONS = [
  "Coordinar horario por WhatsApp",
  "Mañana (10:30 – 13:30 hrs)",
  "Tarde (14:00 – 17:30 hrs)",
  "Final de tarde (17:30 – 19:30 hrs)",
  "Sábado (10:30 – 15:00 hrs)",
] as const;

export const ORDER_FULFILLMENT_META: Record<
  FulfillmentStatus,
  { label: string; bg: string; text: string }
> = {
  nuevo: {
    label: "Nuevo",
    bg: "bg-[#3182A1]/15",
    text: "text-[#1E5C75]",
  },
  preparando: {
    label: "Preparando",
    bg: "bg-[#E29242]/20",
    text: "text-[#8A4D10]",
  },
  listo_retiro: {
    label: "Listo para retiro",
    bg: "bg-[#9E7B42]/20",
    text: "text-[#5C441D]",
  },
  despachado: {
    label: "Despachado",
    bg: "bg-[#485C34]/15",
    text: "text-[#2D3510]",
  },
  entregado: {
    label: "Entregado",
    bg: "bg-[#485C34]/20",
    text: "text-[#1E2B0A]",
  },
  cancelado: {
    label: "Cancelado",
    bg: "bg-[#E1725D]/20",
    text: "text-[#9C3321]",
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; bg: string; text: string }
> = {
  approved: {
    label: "Pagado",
    bg: "bg-[#485C34]/20",
    text: "text-[#1F350B]",
  },
  pending: {
    label: "Pago pendiente",
    bg: "bg-[#E29242]/20",
    text: "text-[#8A4D10]",
  },
  whatsapp_pending: {
    label: "Por confirmar (WhatsApp)",
    bg: "bg-[#9E7B42]/18",
    text: "text-[#5E451D]",
  },
  rejected: {
    label: "Pago rechazado",
    bg: "bg-[#E1725D]/20",
    text: "text-[#9C3321]",
  },
  cancelled: {
    label: "Anulado",
    bg: "bg-[#3D251E]/10",
    text: "text-[#5E5247]",
  },
};
