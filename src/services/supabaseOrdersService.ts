import { supabase } from "../lib/supabase";
import type {
  CartItem,
  Order,
  OrderStatus,
} from "../types";

type SupabaseOrderRow = {
  id: string;
  user_id: string | null;
  customer_name: string;
  phone: string;
  email: string | null;
  city: string | null;
  address: string;
  comment: string | null;
  delivery_method: Order["deliveryMethod"] | null;
  payment_method: Order["paymentMethod"] | null;
  delivery_zone: string | null;
  delivery_price: number;
  subtotal: number | null;
  discount: number | null;
  total_price: number;
  promo_code: string | null;
  items: CartItem[];
  status: OrderStatus;
  created_at: string;
  updated_at: string;
};

type OrderWithCheckoutFields = Order & {
  discountAmount?: number;
  promoCode?: string;
  deliveryZone?: string;
  deliveryPrice?: number;
  subtotal?: number;
};

function mapOrder(row: SupabaseOrderRow): OrderWithCheckoutFields {
  return {
    id: row.id,
    userId: row.user_id ?? undefined,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email ?? undefined,
    city: row.city ?? undefined,
    address: row.address,
    comment: row.comment ?? undefined,
    deliveryMethod: row.delivery_method ?? undefined,
    paymentMethod: row.payment_method ?? undefined,
    deliveryZone:
      row.delivery_zone === "tashkent" || row.delivery_zone === "regions"
        ? row.delivery_zone
        : undefined,
    deliveryPrice: Number(row.delivery_price ?? 0),
    subtotal: row.subtotal === null ? undefined : Number(row.subtotal),
    discountAmount: row.discount === null ? undefined : Number(row.discount),
    promoCode: row.promo_code ?? undefined,
    items: row.items ?? [],
    totalPrice: Number(row.total_price),
    status: row.status,
    createdAt: row.created_at,
  };
}

function orderToRow(
  order: OrderWithCheckoutFields,
  userId: string | null,
) {
  return {
    id: order.id,
    user_id: userId,
    customer_name: order.customerName,
    phone: order.phone,
    email: order.email ?? null,
    city: order.city ?? null,
    address: order.address,
    comment: order.comment ?? null,
    delivery_method: order.deliveryMethod ?? null,
    payment_method: order.paymentMethod ?? null,
    delivery_zone: order.deliveryZone ?? null,
    delivery_price: order.deliveryPrice ?? 0,
    subtotal: order.subtotal ?? order.totalPrice,
    discount: order.discountAmount ?? 0,
    total_price: order.totalPrice,
    promo_code: order.promoCode ?? null,
    items: order.items,
    status: order.status ?? "new",
    created_at: order.createdAt,
    updated_at: new Date().toISOString(),
  };
}

async function getCurrentUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.user?.id ?? null;
}

export const supabaseOrdersService = {
  async createOrder(
    order: OrderWithCheckoutFields,
  ): Promise<OrderWithCheckoutFields> {
    const userId = await getCurrentUserId();

    const { data, error } = await supabase
      .from("orders")
      .insert(orderToRow(order, userId))
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return mapOrder(data as SupabaseOrderRow);
  },

  async getOrders(): Promise<OrderWithCheckoutFields[]> {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return (data as SupabaseOrderRow[]).map(mapOrder);
  },

  async getOrdersByUserId(
    userId: string,
  ): Promise<OrderWithCheckoutFields[]> {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return (data as SupabaseOrderRow[]).map(mapOrder);
  },

  async getOrderById(
    orderId: string,
  ): Promise<OrderWithCheckoutFields | undefined> {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return data ? mapOrder(data as SupabaseOrderRow) : undefined;
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
  ): Promise<OrderWithCheckoutFields> {
    const { data, error } = await supabase
      .from("orders")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return mapOrder(data as SupabaseOrderRow);
  },
};
