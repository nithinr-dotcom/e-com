import type { OrderStatus } from "@/lib/server/db";

const statusStyle: Record<OrderStatus, string> = {
  pending_payment: "bg-line text-muted",
  paid: "bg-green-100 text-green-900",
  confirmed: "bg-amber-100 text-amber-900",
  shipped: "bg-sky-100 text-sky-900",
  delivered: "bg-ink text-ivory",
  cancelled: "bg-red-100 text-red-900",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block px-2 py-0.5 text-[0.7rem] uppercase tracking-[0.08em] ${statusStyle[status]}`}>
      {status.replace("_", " ")}
    </span>
  );
}

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export function formatDate(d: Date) {
  return dateFmt.format(d);
}

export function PageTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex items-center justify-between gap-4">
      <h1 className="font-serif text-4xl">{children}</h1>
      {action}
    </div>
  );
}
