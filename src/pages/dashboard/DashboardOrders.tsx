import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ShoppingCart, Search, Filter, DollarSign, ArrowRight, CalendarClock, Clock, CheckCircle2, ShoppingBasket, Truck, PackageCheck, XCircle, Radio, Store as StoreIcon, ChevronDown, ChevronUp, Package, UserRound, Phone, MapPin, ExternalLink } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { ConfirmFinalPriceDrawer } from "@/components/dashboard/ConfirmFinalPriceDrawer";
import OrderTimeline from "@/components/OrderTimeline";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Layers } from "lucide-react";

type OrderStatus = Database["public"]["Enums"]["order_status"];

interface Order {
  id: string;
  user_id: string;
  status: OrderStatus | null;
  total: number;
  subtotal: number;
  tax: number;
  delivery_fee: number | null;
  delivery_address: string;
  delivery_city: string | null;
  delivery_postal_code?: string | null;
  payment_method: string | null;
  created_at: string;
  payment_status: string | null;
  authorized_amount: number | null;
  estimated_total: number | null;
  final_total: number | null;
  final_subtotal: number | null;
  stripe_payment_intent_id: string | null;
  delivery_type?: string | null;
  delivery_scheduled_at?: string | null;
  delivery_window?: string | null;
  driver_receipt_amount?: number | null;
  store_id: string | null;
  stores?: { id: string; name: string } | null;
}

interface StoreOption {
  id: string;
  name: string;
}

interface CustomerProfile {
  id: string;
  full_name: string | null;
  phone: string | null;
}

const fullDeliveryAddress = (order: Pick<Order, "delivery_address" | "delivery_city" | "delivery_postal_code">) =>
  [order.delivery_address, order.delivery_city, order.delivery_postal_code].filter(Boolean).join(", ");

const googleMapsUrl = (order: Pick<Order, "delivery_address" | "delivery_city" | "delivery_postal_code">) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullDeliveryAddress(order))}`;

const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

interface OrderItem {
  id: string;
  product_name: string;
  quantity: number;
  price: number;
  estimated_price: number | null;
  final_price: number | null;
  substituted_name: string | null;
  store_note: string | null;
}

const STATUS_FLOW: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
];

const statusColors: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  preparing: "bg-indigo-100 text-indigo-800 border-indigo-200",
  out_for_delivery: "bg-violet-100 text-violet-800 border-violet-200",
  delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

const statusIcon = {
  pending: Clock,
  confirmed: CheckCircle2,
  preparing: ShoppingBasket,
  out_for_delivery: Truck,
  delivered: PackageCheck,
  cancelled: XCircle,
} as const;

const STAT_CARDS: { key: OrderStatus | "active"; label: string; tone: string }[] = [
  { key: "active", label: "Active", tone: "text-primary" },
  { key: "pending", label: "Pending", tone: "text-amber-600" },
  { key: "confirmed", label: "Confirmed", tone: "text-blue-600" },
  { key: "preparing", label: "Preparing", tone: "text-indigo-600" },
  { key: "out_for_delivery", label: "On the way", tone: "text-violet-600" },
  { key: "delivered", label: "Delivered", tone: "text-emerald-600" },
];

const nextStatus = (s: OrderStatus | null): OrderStatus | null => {
  if (!s) return "confirmed";
  const idx = STATUS_FLOW.indexOf(s);
  if (idx === -1 || idx >= STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
};

const PAYMENT_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "All payments" },
  { value: "pending", label: "Pending" },
  { value: "authorized", label: "Authorized" },
  { value: "captured", label: "Captured" },
  { value: "refunded", label: "Refunded" },
  { value: "failed", label: "Failed" },
];

const DashboardOrders = () => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Record<string, CustomerProfile>>({});
  const [customerOrderNumbers, setCustomerOrderNumbers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("active");
  const [storeFilter, setStoreFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [splitOnly, setSplitOnly] = useState<boolean>(false);
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [confirmOrderId, setConfirmOrderId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [advancingId, setAdvancingId] = useState<string | null>(null);
  const [groupIntentId, setGroupIntentId] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchOrders();
    fetchStores();
  }, []);

  // Realtime: any change to any order triggers a refetch.
  useEffect(() => {
    const channel = supabase
      .channel("admin-orders")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        () => fetchOrders()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchOrders = async () => {
    // Fetch only the most recent 500 orders. Earlier orders aren't needed for
    // the operational dashboard and pulling them slows the page massively.
    const { data, error } = await supabase
      .from("orders")
      .select("*, stores ( id, name )")
      .order("created_at", { ascending: false })
      .limit(500);

    if (error) {
      toast({ title: "Error", description: "Failed to fetch orders", variant: "destructive" });
    } else {
      const fetchedOrders = (data as unknown as Order[]) || [];
      setOrders(fetchedOrders);
      void fetchCustomerDetails(fetchedOrders);
    }
    setLoading(false);
  };

  const fetchCustomerDetails = async (orderList: Order[]) => {
    const userIds = Array.from(new Set(orderList.map((order) => order.user_id).filter(Boolean)));
    if (userIds.length === 0) {
      setCustomers({});
      setCustomerOrderNumbers({});
      return;
    }

    const profiles: Record<string, CustomerProfile> = {};
    const idChunks = Array.from({ length: Math.ceil(userIds.length / 200) }, (_, index) =>
      userIds.slice(index * 200, index * 200 + 200)
    );

    await Promise.all([
      ...idChunks.map(async (ids) => {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, full_name, phone")
          .in("id", ids);
        if (error) {
          console.error("Failed to fetch order customer profiles:", error);
          return;
        }
        for (const profile of (data as CustomerProfile[]) || []) profiles[profile.id] = profile;
      }),
      (async () => {
        const history: { id: string; user_id: string }[] = [];
        for (let from = 0; ; from += 1000) {
          const { data, error } = await supabase
            .from("orders")
            .select("id, user_id")
            .order("created_at", { ascending: true })
            .order("id", { ascending: true })
            .range(from, from + 999);
          if (error) {
            console.error("Failed to fetch customer order history:", error);
            return;
          }
          history.push(...((data as { id: string; user_id: string }[]) || []));
          if (!data || data.length < 1000) break;
        }

        const seenByCustomer: Record<string, number> = {};
        const orderNumbers: Record<string, number> = {};
        for (const order of history) {
          seenByCustomer[order.user_id] = (seenByCustomer[order.user_id] || 0) + 1;
          orderNumbers[order.id] = seenByCustomer[order.user_id];
        }
        setCustomerOrderNumbers(orderNumbers);
      })(),
    ]);

    setCustomers(profiles);
  };

  const fetchStores = async () => {
    const { data } = await supabase
      .from("stores")
      .select("id, name")
      .order("name", { ascending: true });
    setStores((data as StoreOption[]) || []);
  };

  const updateStatus = async (orderId: string, newStatus: OrderStatus) => {
    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);

    if (error) {
      toast({ title: "Error", description: "Failed to update order status", variant: "destructive" });
    } else {
      toast({ title: "Updated", description: `Order moved to ${newStatus.replace(/_/g, " ")}.` });
      // Optimistic update — realtime will reconcile
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
    }
  };

  const advance = async (order: Order) => {
    const next = nextStatus(order.status);
    if (!next) return;
    setAdvancingId(order.id);
    try {
      await updateStatus(order.id, next);
    } finally {
      setAdvancingId(null);
    }
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = { active: 0, pending: 0, confirmed: 0, preparing: 0, out_for_delivery: 0, delivered: 0, cancelled: 0 };
    for (const o of orders) {
      const s = (o.status || "pending") as string;
      c[s] = (c[s] || 0) + 1;
      if (s !== "delivered" && s !== "cancelled") c.active += 1;
    }
    return c;
  }, [orders]);

  // Build a set of payment_intent_ids that appear on more than one order so
  // we can flag split orders (one checkout → multiple per-store orders share
  // the same intent).
  const splitIntentIds = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const o of orders) {
      const id = o.stripe_payment_intent_id;
      if (!id) continue;
      counts[id] = (counts[id] || 0) + 1;
    }
    return new Set(Object.entries(counts).filter(([, n]) => n > 1).map(([id]) => id));
  }, [orders]);

  const isSplit = (o: Order) => !!o.stripe_payment_intent_id && splitIntentIds.has(o.stripe_payment_intent_id);

  const filtered = orders.filter((o) => {
    const storeName = o.stores?.name || "";
    const matchSearch =
      search === "" ||
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.delivery_address.toLowerCase().includes(search.toLowerCase()) ||
      storeName.toLowerCase().includes(search.toLowerCase());
    const status = o.status || "pending";
    const matchStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "active"
          ? status !== "delivered" && status !== "cancelled"
          : status === statusFilter;
    const matchStore =
      storeFilter === "all"
        ? true
        : storeFilter === "unassigned"
          ? !o.store_id
          : o.store_id === storeFilter;
    const matchPayment =
      paymentFilter === "all" ? true : (o.payment_status || "pending") === paymentFilter;
    const matchSplit = !splitOnly || isSplit(o);
    return matchSearch && matchStatus && matchStore && matchPayment && matchSplit;
  });

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-muted animate-pulse rounded-lg" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-20 bg-muted animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Order Management</h2>
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
            <Radio className="h-3.5 w-3.5 text-success animate-pulse" />
            Live — updates appear in real time
          </p>
        </div>
      </div>

      {/* Status count cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {STAT_CARDS.map((card) => {
          const isSelected = statusFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setStatusFilter(card.key)}
              className={`text-left rounded-xl border bg-card p-3 transition-all ${
                isSelected ? "border-primary shadow-sm shadow-primary/10 ring-1 ring-primary/30" : "border-border hover:border-primary/40"
              }`}
            >
              <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">{card.label}</p>
              <p className={`font-display text-2xl font-bold mt-0.5 ${card.tone}`}>{counts[card.key] || 0}</p>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by ID, address, or store..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active only</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="preparing">Preparing</SelectItem>
            <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={storeFilter} onValueChange={setStoreFilter}>
          <SelectTrigger className="w-52">
            <StoreIcon className="h-4 w-4 mr-2" />
            <SelectValue placeholder="All Stores" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            <SelectItem value="all">All Stores</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {stores.map((s) => (
              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={paymentFilter} onValueChange={setPaymentFilter}>
          <SelectTrigger className="w-44">
            <DollarSign className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Payment" />
          </SelectTrigger>
          <SelectContent>
            {PAYMENT_OPTIONS.map((p) => (
              <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant={splitOnly ? "default" : "outline"}
          size="sm"
          className="h-10 gap-1.5"
          onClick={() => setSplitOnly((v) => !v)}
          title="Show only orders that are part of a multi-store checkout"
        >
          <StoreIcon className="h-3.5 w-3.5" />
          Split orders
          <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 py-0">
            {orders.filter((o) => isSplit(o)).length}
          </Badge>
        </Button>
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Orders ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">No orders found</p>
              <p className="text-xs text-muted-foreground mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((order) => {
                const status = (order.status || "pending") as OrderStatus;
                const next = nextStatus(status);
                const StatusIcon = statusIcon[status as keyof typeof statusIcon] || Clock;
                const customer = customers[order.user_id];
                const customerOrderNumber = customerOrderNumbers[order.id];
                const address = fullDeliveryAddress(order);
                return (
                  <div
                    key={order.id}
                    className={`rounded-xl border border-border/70 bg-card p-4 hover:border-primary/30 hover:shadow-sm transition-all ${isSplit(order) ? "cursor-pointer" : ""}`}
                    onClick={isSplit(order) ? () => setGroupIntentId(order.stripe_payment_intent_id) : undefined}
                  >
                    {/* Top row: ID, status, total, scheduled time */}
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-mono text-sm font-semibold text-foreground">
                            #{order.id.slice(0, 8).toUpperCase()}
                          </p>
                          <Badge className={`${statusColors[status]} text-[10px] font-medium capitalize border`}>
                            <StatusIcon className="h-3 w-3 mr-1 inline" />
                            {status.replace(/_/g, " ")}
                          </Badge>
                          <Badge
                            variant="secondary"
                            className="text-[10px] font-medium gap-1 cursor-pointer hover:bg-secondary/80"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (order.store_id) setStoreFilter(order.store_id);
                            }}
                            title={order.stores?.name ? `Filter by ${order.stores.name}` : "No store assigned"}
                          >
                            <StoreIcon className="h-3 w-3" />
                            {order.stores?.name || "Unassigned"}
                          </Badge>
                          {order.delivery_type === "scheduled" && order.delivery_scheduled_at && (
                            <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">
                              <CalendarClock className="h-3 w-3 mr-1 inline" />
                              {new Date(order.delivery_scheduled_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                              {order.delivery_window ? ` · ${order.delivery_window}` : ""}
                            </Badge>
                          )}
                          {isSplit(order) && (
                            <Badge
                              variant="outline"
                              className="text-[10px] border-amber-400/60 bg-amber-50 text-amber-800 cursor-pointer hover:bg-amber-100"
                              title="Part of a multi-store checkout — click to view all orders in this group"
                              onClick={(e) => {
                                e.stopPropagation();
                                setGroupIntentId(order.stripe_payment_intent_id);
                              }}
                            >
                              <Layers className="h-3 w-3 mr-1 inline" />
                              Split group
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className={`text-[10px] capitalize ${
                              order.payment_status === "captured"
                                ? "border-emerald-400/60 bg-emerald-50 text-emerald-800"
                                : order.payment_status === "authorized"
                                  ? "border-blue-400/60 bg-blue-50 text-blue-800"
                                  : order.payment_status === "failed"
                                    ? "border-red-400/60 bg-red-50 text-red-800"
                                    : "border-amber-400/60 bg-amber-50 text-amber-800"
                            }`}
                          >
                            <DollarSign className="h-3 w-3 mr-0.5 inline" />
                            {order.payment_status || "pending"}
                          </Badge>
                          <Badge variant={order.payment_method === "cod" ? "default" : "secondary"} className="text-xs">
                            {order.payment_method === "cod" ? "Pay at the door" : "Card"}
                          </Badge>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                          <p className="flex items-center gap-1.5 font-medium text-foreground">
                            <UserRound className="h-4 w-4 shrink-0 text-muted-foreground" />
                            <span>{customer?.full_name || "Customer"}</span>
                            {customerOrderNumber && (
                              <span className="text-xs font-normal text-muted-foreground">
                                · Customer order #{customerOrderNumber}
                              </span>
                            )}
                          </p>
                          {customer?.phone ? (
                            <a
                              href={phoneHref(customer.phone)}
                              className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                              aria-label={`Call ${customer.full_name || "customer"} at ${customer.phone}`}
                              onClick={(event) => event.stopPropagation()}
                            >
                              <Phone className="h-4 w-4 shrink-0" />
                              {customer.phone}
                            </a>
                          ) : (
                            <span className="text-xs text-muted-foreground">No phone number</span>
                          )}
                        </div>
                        <a
                          href={googleMapsUrl(order)}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1.5 inline-flex max-w-full items-start gap-1.5 text-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                          aria-label={`Open delivery address in Google Maps: ${address}`}
                          title="Open delivery address in Google Maps"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{address}</span>
                          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        </a>
                        <p className="text-xs text-muted-foreground mt-1">
                          Placed {new Date(order.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[11px] font-medium text-muted-foreground">
                          {order.payment_status === "captured" ? "Final paid total" : order.final_total != null ? "Final total" : "Estimated total"}
                        </p>
                        <p className="font-bold text-lg text-foreground">${Number(order.final_total ?? order.total).toFixed(2)}</p>
                        {order.final_total != null && order.estimated_total != null && (
                          <p className="text-[11px] text-muted-foreground">
                            Original estimate ${Number(order.estimated_total).toFixed(2)}
                          </p>
                        )}
                        <p className="text-[11px] text-muted-foreground">
                          Items ${Number(order.final_subtotal ?? order.subtotal).toFixed(2)}
                          {Number(order.delivery_fee) > 0 && (
                            <> · Del ${Number(order.delivery_fee).toFixed(2)}</>
                          )}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {order.authorized_amount
                            ? `Auth $${Number(order.authorized_amount).toFixed(2)} · `
                            : ""}
                          {order.payment_status || "pending"}
                        </p>
                        {order.driver_receipt_amount != null && (
                          <p className="text-[11px] font-medium text-primary">
                            Driver purchase ${Number(order.driver_receipt_amount).toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Timeline */}
                    <div className="mb-3 px-1">
                      <OrderTimeline status={status} />
                    </div>

                    {/* Items */}
                    {expandedItems[order.id] && <OrderItemsList orderId={order.id} />}

                    {/* Action row */}
                    <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-border/60" onClick={(e) => e.stopPropagation()}>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-9 gap-1.5 text-xs"
                        onClick={() =>
                          setExpandedItems((prev) => ({ ...prev, [order.id]: !prev[order.id] }))
                        }
                      >
                        <Package className="h-3.5 w-3.5" />
                        {expandedItems[order.id] ? "Hide items" : "View items"}
                        {expandedItems[order.id] ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </Button>

                      {next && status !== "cancelled" && (
                        <Button
                          size="sm"
                          variant="default"
                          className="h-9 gap-1.5"
                          disabled={advancingId === order.id}
                          onClick={() => advance(order)}
                        >
                          Advance to {next.replace(/_/g, " ")}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      )}

                      {order.payment_status !== "captured" && status !== "cancelled" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-9"
                          onClick={() => { setConfirmOrderId(order.id); setConfirmOpen(true); }}
                        >
                          <DollarSign className="h-3.5 w-3.5 mr-1" />
                          {order.stripe_payment_intent_id ? "Confirm & Capture" : "Set final price"}
                        </Button>
                      )}

                      {order.payment_status === "captured" && (
                        <Button size="sm" variant="outline" className="h-9"
                          onClick={() => { setConfirmOrderId(order.id); setConfirmOpen(true); }}>
                          View final price
                        </Button>
                      )}

                      <div className="ml-auto">
                        <Select
                          value={status}
                          onValueChange={(val) => updateStatus(order.id, val as OrderStatus)}
                        >
                          <SelectTrigger className="w-[160px] h-9 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="preparing">Preparing</SelectItem>
                            <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmFinalPriceDrawer
        orderId={confirmOrderId}
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        onCaptured={fetchOrders}
      />

      <SplitGroupDrawer
        intentId={groupIntentId}
        orders={orders}
        onOpenChange={(open) => { if (!open) setGroupIntentId(null); }}
      />
    </div>
  );
};

const ETA_BY_STORE: Record<string, string> = {
  Costco: "45–60 min",
  Superstore: "35–50 min",
};
const etaFor = (storeName?: string | null) => {
  if (!storeName) return "30–45 min";
  for (const k of Object.keys(ETA_BY_STORE)) if (storeName.includes(k)) return ETA_BY_STORE[k];
  return "30–45 min";
};

interface SplitGroupDrawerProps {
  intentId: string | null;
  orders: Order[];
  onOpenChange: (open: boolean) => void;
}

const SplitGroupDrawer = ({ intentId, orders, onOpenChange }: SplitGroupDrawerProps) => {
  const group = useMemo(
    () => (intentId ? orders.filter((o) => o.stripe_payment_intent_id === intentId) : []),
    [intentId, orders]
  );

  const totals = useMemo(() => {
    const subtotal = group.reduce((s, o) => s + Number(o.subtotal || 0), 0);
    const delivery = group.reduce((s, o) => s + Number(o.delivery_fee || 0), 0);
    const tax = group.reduce((s, o) => s + Number(o.tax || 0), 0);
    const grand = group.reduce((s, o) => s + Number(o.final_total ?? o.total ?? 0), 0);
    const auth = group.reduce((s, o) => s + Number(o.authorized_amount || 0), 0);
    return { subtotal, delivery, tax, grand, auth };
  }, [group]);

  const placedAt = group[0]?.created_at;
  const paymentStatuses = Array.from(new Set(group.map((o) => o.payment_status || "pending")));

  return (
    <Sheet open={!!intentId} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-amber-600" />
            Split checkout · {group.length} orders
          </SheetTitle>
          <SheetDescription className="text-xs">
            {intentId ? <>Intent <span className="font-mono">{intentId.slice(0, 18)}…</span></> : null}
            {placedAt ? <> · Placed {new Date(placedAt).toLocaleString()}</> : null}
          </SheetDescription>
        </SheetHeader>

        {/* Group totals */}
        <div className="mt-5 rounded-xl border border-border/70 bg-muted/30 p-4">
          <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground mb-2">
            Group totals
          </p>
          <div className="grid grid-cols-2 gap-y-1.5 text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="text-right font-medium">${totals.subtotal.toFixed(2)}</span>
            <span className="text-muted-foreground">Delivery (sum)</span>
            <span className="text-right font-medium">${totals.delivery.toFixed(2)}</span>
            <span className="text-muted-foreground">Tax</span>
            <span className="text-right font-medium">${totals.tax.toFixed(2)}</span>
            <span className="font-semibold pt-1 border-t border-border/60 mt-1">Grand total</span>
            <span className="text-right font-bold text-base pt-1 border-t border-border/60 mt-1">
              ${totals.grand.toFixed(2)}
            </span>
            {totals.auth > 0 && (
              <>
                <span className="text-muted-foreground text-xs">Authorized</span>
                <span className="text-right text-xs">${totals.auth.toFixed(2)}</span>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {paymentStatuses.map((p) => (
              <Badge
                key={p}
                variant="outline"
                className={`text-[10px] capitalize ${
                  p === "captured"
                    ? "border-emerald-400/60 bg-emerald-50 text-emerald-800"
                    : p === "authorized"
                      ? "border-blue-400/60 bg-blue-50 text-blue-800"
                      : p === "failed"
                        ? "border-red-400/60 bg-red-50 text-red-800"
                        : "border-amber-400/60 bg-amber-50 text-amber-800"
                }`}
              >
                <DollarSign className="h-3 w-3 mr-0.5 inline" />
                {p}
              </Badge>
            ))}
          </div>
        </div>

        {/* Per-store orders */}
        <div className="mt-5 space-y-3">
          <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
            Per-store orders
          </p>
          {group.map((o) => {
            const status = (o.status || "pending") as OrderStatus;
            const StatusIcon = statusIcon[status as keyof typeof statusIcon] || Clock;
            const eta = o.delivery_type === "scheduled" && o.delivery_scheduled_at
              ? `${new Date(o.delivery_scheduled_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}${o.delivery_window ? ` · ${o.delivery_window}` : ""}`
              : etaFor(o.stores?.name);
            return (
              <div key={o.id} className="rounded-xl border border-border/70 bg-card p-3.5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="font-mono text-xs font-semibold">#{o.id.slice(0, 8).toUpperCase()}</p>
                      <Badge className={`${statusColors[status]} text-[10px] font-medium capitalize border`}>
                        <StatusIcon className="h-3 w-3 mr-1 inline" />
                        {status.replace(/_/g, " ")}
                      </Badge>
                      <Badge variant="secondary" className="text-[10px] gap-1">
                        <StoreIcon className="h-3 w-3" />
                        {o.stores?.name || "Unassigned"}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
                      <Truck className="h-3 w-3" />
                      ETA · {eta}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-sm">${Number(o.final_total ?? o.total).toFixed(2)}</p>
                    <p className="text-[10px] text-muted-foreground">
                      Sub ${Number(o.subtotal).toFixed(2)}
                      {Number(o.delivery_fee) > 0 && <> · Del ${Number(o.delivery_fee).toFixed(2)}</>}
                    </p>
                  </div>
                </div>
                <div className="px-1 mt-1">
                  <OrderTimeline status={status} />
                </div>
                <div className="flex items-center justify-between gap-3 mt-2 pt-2 border-t border-border/60 text-[11px] text-muted-foreground">
                  <a
                    href={googleMapsUrl(o)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-start gap-1 text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    aria-label={`Open delivery address in Google Maps: ${fullDeliveryAddress(o)}`}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{fullDeliveryAddress(o)}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                  <Badge
                    variant="outline"
                    className={`text-[10px] capitalize ${
                      o.payment_status === "captured"
                        ? "border-emerald-400/60 bg-emerald-50 text-emerald-800"
                        : o.payment_status === "authorized"
                          ? "border-blue-400/60 bg-blue-50 text-blue-800"
                          : o.payment_status === "failed"
                            ? "border-red-400/60 bg-red-50 text-red-800"
                            : "border-amber-400/60 bg-amber-50 text-amber-800"
                    }`}
                  >
                    {o.payment_status || "pending"}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>

        {/* Payment timeline */}
        <div className="mt-5 rounded-xl border border-border/70 bg-card p-4">
          <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground mb-3">
            Payment timeline
          </p>
          <ol className="relative border-l border-border/60 ml-2 space-y-3">
            {placedAt && (
              <li className="ml-4">
                <div className="absolute -left-[5px] mt-1 h-2.5 w-2.5 rounded-full bg-primary" />
                <p className="text-xs font-medium">Checkout placed</p>
                <p className="text-[11px] text-muted-foreground">{new Date(placedAt).toLocaleString()}</p>
              </li>
            )}
            {paymentStatuses.includes("authorized") && (
              <li className="ml-4">
                <div className="absolute -left-[5px] mt-1 h-2.5 w-2.5 rounded-full bg-blue-500" />
                <p className="text-xs font-medium">Authorized · ${totals.auth.toFixed(2)}</p>
                <p className="text-[11px] text-muted-foreground">Funds reserved across split orders</p>
              </li>
            )}
            {paymentStatuses.includes("captured") && (
              <li className="ml-4">
                <div className="absolute -left-[5px] mt-1 h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <p className="text-xs font-medium">Captured</p>
                <p className="text-[11px] text-muted-foreground">Final amounts charged after confirmation</p>
              </li>
            )}
            {paymentStatuses.includes("refunded") && (
              <li className="ml-4">
                <div className="absolute -left-[5px] mt-1 h-2.5 w-2.5 rounded-full bg-muted-foreground" />
                <p className="text-xs font-medium">Refunded</p>
              </li>
            )}
            {paymentStatuses.includes("failed") && (
              <li className="ml-4">
                <div className="absolute -left-[5px] mt-1 h-2.5 w-2.5 rounded-full bg-red-500" />
                <p className="text-xs font-medium">Failed</p>
              </li>
            )}
          </ol>
        </div>
      </SheetContent>
    </Sheet>
  );
};

function OrderItemsList({ orderId }: { orderId: string }) {
  const [items, setItems] = useState<OrderItem[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("order_items")
        .select("id, product_name, quantity, price, estimated_price, final_price, substituted_name, store_note")
        .eq("order_id", orderId)
        .order("created_at", { ascending: true });
      if (!cancelled) setItems((data as OrderItem[]) || []);
    })();
    return () => { cancelled = true; };
  }, [orderId]);

  if (items === null) {
    return (
      <div className="mb-3 rounded-lg border border-border/60 bg-muted/30 p-3 text-xs text-muted-foreground">
        Loading items…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mb-3 rounded-lg border border-border/60 bg-muted/30 p-3 text-xs text-muted-foreground">
        No items recorded for this order.
      </div>
    );
  }

  return (
    <div className="mb-3 rounded-lg border border-border/60 bg-muted/30 divide-y divide-border/50">
      {items.map((item) => {
        const unitPrice = Number(item.final_price ?? item.price ?? 0);
        return (
          <div key={item.id} className="flex items-start justify-between gap-3 px-3 py-2">
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground leading-snug">
                <span className="text-muted-foreground font-semibold mr-1.5">{item.quantity}×</span>
                {item.product_name}
              </p>
              {item.substituted_name && (
                <p className="text-[11px] text-amber-700 mt-0.5">
                  Substituted with: {item.substituted_name}
                </p>
              )}
              {item.store_note && (
                <p className="text-[11px] text-muted-foreground mt-0.5">Note: {item.store_note}</p>
              )}
            </div>
            <p className="text-sm font-semibold text-foreground shrink-0 tabular-nums">
              ${(unitPrice * item.quantity).toFixed(2)}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default DashboardOrders;
