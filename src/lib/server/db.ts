import "server-only";
import { MongoClient, type Db, type ObjectId } from "mongodb";
import type { Product } from "@/lib/products";

declare global {
  var _jorzzMongo: Promise<MongoClient> | undefined;
}

function getClient() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Copy .env.example to .env.local.");
  // Reuse one client across hot reloads and route invocations.
  if (!globalThis._jorzzMongo) {
    globalThis._jorzzMongo = new MongoClient(uri, { maxPoolSize: 10 }).connect().catch((err) => {
      globalThis._jorzzMongo = undefined; // allow a retry on the next request
      throw err;
    });
  }
  return globalThis._jorzzMongo;
}

export async function getDb(): Promise<Db> {
  return (await getClient()).db(process.env.MONGODB_DB || "jorzz_aura");
}

// ---- Document shapes -------------------------------------------------------

export type ProductDoc = Omit<Product, "id"> & {
  _id: ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export type OrderStatus =
  | "pending_payment" // Razorpay order created, waiting for payment
  | "paid" // prepaid, payment verified
  | "confirmed" // cash on delivery, placed
  | "shipped"
  | "delivered"
  | "cancelled";

export type OrderItem = {
  slug: string;
  name: string;
  price: number;
  qty: number;
  optionName?: string;
  optionValue?: string;
};

export type OrderDoc = {
  _id: ObjectId;
  publicId: string; // unguessable id used in customer-facing URLs
  number: string; // human order number, e.g. JA1001
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  codFee: number;
  total: number;
  customer: { name: string; email: string; phone: string };
  address: { line1: string; line2?: string; city: string; state: string; pincode: string };
  paymentMethod: "razorpay" | "cod";
  status: OrderStatus;
  razorpay?: { orderId: string; paymentId?: string };
  tracking?: { carrier?: string; number?: string };
  stockCommitted: boolean;
  stockIssue?: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type AdminDoc = {
  _id: ObjectId;
  email: string;
  passwordHash: string;
  failedLogins: number;
  lockedUntil?: Date;
  createdAt: Date;
};

export async function collections() {
  const db = await getDb();
  return {
    products: db.collection<ProductDoc>("products"),
    orders: db.collection<OrderDoc>("orders"),
    admins: db.collection<AdminDoc>("admins"),
    counters: db.collection<{ _id: string; seq: number }>("counters"),
  };
}
