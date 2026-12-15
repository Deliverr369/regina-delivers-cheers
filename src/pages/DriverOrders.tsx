import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2, Phone, MapPin, ExternalLink, UserRound, Store as StoreIcon, Truck,
  PackageCheck, LogOut, RefreshCw, CalendarClock, StickyNote, Banknote, CreditCard,
} from "lucide-react";
import logo from "@/assets/deliverr-logo.png";
import HomeScreenAccess from "@/components/HomeScreenAccess";

interface DriverItem {
  name: string;
  quantity: number;
  substituted_name: string | null;
  store_note: string | null;
}

interface DriverOrder {
  id: string;
  status: string;
  created_at: string;
  store_name: string | null;
  store_address: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  delivery_address: string;
  delivery_city: string | null;
  delivery_postal_code: string | null;
  delivery_instructions: string | null;
  delivery_type: string | null;
  delivery_scheduled_at: string | null;
  delivery_window: string | null;
  payment_method: string | null;
  amount_to_collect: number | null;
  receipt_amount: number | null;
  items: DriverItem[];
}

const STATUS_LABEL: Record<string, string> = {
  pending: "New",
  confirmed: "Confirmed",
  preparing: "Shopping",
  out_for_delivery: "On the way",
};

const mapsUrl = (text: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}`;
const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

const ReceiptAmount = ({ order }: { order: DriverOrder }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [value, setValue] = useState(order.receipt_amount != null ? Number(order.receipt_amount).toFixed(2) : "");
  const inputId = `receipt-${order.id}`;

  const save = useMutation({
    mutationFn: async (amount: number) => {
      const { error } = await (supabase.rpc as any)("driver_set_receipt_amount", { _order_id: order.id, _amount: amount });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Purchase amount saved" });
      queryClient.invalidateQueries({ queryKey: ["driver-orders"] });
    },
    onError: () => toast({ title: "Couldn't save the amount", description: "Please try again.", variant: "destructive" }),
  });

  const amount = parseFloat(value);
  const valid = Number.isFinite(amount) && amount > 0;

  return (
    <form
      className="space-y-1.5"
      onSubmit={(e) => { e.preventDefault(); if (valid) save.mutate(amount); }}
    >
      <Label htmlFor={inputId}>Purchase amount (store receipt)</Label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
          <Input
            id={inputId}
            inputMode="decimal"
            placeholder="0.00"
            className="pl-7 h-11"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/[^\d.]/g, ""))}
          />
        </div>
        <Button type="submit" variant="outline" className="h-11" disabled={!valid || save.isPending}>
          {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : order.receipt_amount != null ? "Update" : "Save"}
        </Button>
      </div>
    </form>
  );
};

const DriverSignIn = () => {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await signIn(email.trim(), password);
    if (error) setError("Wrong email or password.");
    setBusy(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="text-center space-y-2">
          <img src={logo} alt="Deliverr" className="h-8 mx-auto" />
          <h1 className="font-display text-xl font-bold text-foreground">Driver sign in</h1>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="driver-email">Email</Label>
          <Input id="driver-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="driver-password">Password</Label>
          <Input id="driver-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full h-11" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}
        </Button>
        <HomeScreenAccess driver />
      </form>
    </div>
  );
};

const DriverOrders = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const ordersQuery = useQuery({
    queryKey: ["driver-orders", user?.id],
    enabled: !!user,
    refetchInterval: 20_000,
    refetchOnWindowFocus: true,
    staleTime: 0,
    retry: false,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("get_driver_orders");
      if (error) throw error;
      return (data || []) as DriverOrder[];
    },
  });

  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "out_for_delivery" | "delivered" }) => {
      const { error } = await (supabase.rpc as any)("driver_set_order_status", { _order_id: id, _status: status });
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      toast({ title: vars.status === "delivered" ? "Marked delivered" : "Marked on the way" });
      queryClient.invalidateQueries({ queryKey: ["driver-orders"] });
    },
    onError: () => toast({ title: "Couldn't update the order", description: "Please try again.", variant: "destructive" }),
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }
  if (!user) return <DriverSignIn />;

  const denied = (ordersQuery.error as { code?: string } | null)?.code === "42501";
  const orders = ordersQuery.data || [];

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur-sm">
        <div className="mx-auto max-w-2xl flex items-center justify-between gap-3 px-4 h-14">
          <div className="flex items-center gap-2 min-w-0">
            <img src={logo} alt="Deliverr" className="h-6" />
            <span className="font-display font-bold text-foreground">Driver</span>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => ordersQuery.refetch()} aria-label="Refresh orders">
              <RefreshCw className={`h-4 w-4 ${ordersQuery.isFetching ? "animate-spin" : ""}`} />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => signOut()}>
              <LogOut className="h-4 w-4 mr-1.5" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl p-4 space-y-4">
        <HomeScreenAccess driver />
        <h1 className="font-display text-xl font-bold text-foreground">
          Current orders{!denied && !ordersQuery.isLoading ? ` (${orders.length})` : ""}
        </h1>

        {ordersQuery.isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : denied ? (
          <div className="rounded-2xl border border-border bg-card p-6 text-center space-y-3">
            <p className="font-medium text-foreground">This account doesn't have driver access.</p>
            <p className="text-sm text-muted-foreground">Sign out and use the driver login you were given.</p>
            <Button variant="outline" onClick={() => signOut()}>Sign out</Button>
          </div>
        ) : ordersQuery.isError ? (
          <div className="rounded-2xl border border-border bg-card p-6 text-center space-y-3">
            <p className="font-medium text-foreground">Couldn't load orders.</p>
            <Button variant="outline" onClick={() => ordersQuery.refetch()}>Try again</Button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <Truck className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="font-medium text-foreground">No orders to deliver right now</p>
            <p className="text-sm text-muted-foreground mt-1">New orders show up here by themselves.</p>
          </div>
        ) : (
          orders.map((o) => {
            const address = [o.delivery_address, o.delivery_city, o.delivery_postal_code].filter(Boolean).join(", ");
            const isCod = o.payment_method === "cod";
            const busy = setStatus.isPending && setStatus.variables?.id === o.id;
            return (
              <article key={o.id} className="rounded-2xl border border-border bg-card p-4 space-y-3 shadow-sm">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <p className="font-mono text-sm font-semibold text-foreground">#{o.id.slice(0, 8).toUpperCase()}</p>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="secondary">{STATUS_LABEL[o.status] || o.status}</Badge>
                    <Badge variant={isCod ? "default" : "outline"} className="gap-1">
                      {isCod ? <Banknote className="h-3 w-3" /> : <CreditCard className="h-3 w-3" />}
                      {isCod ? "Pay at the door" : "Paid by card"}
                    </Badge>
                  </div>
                </div>

                {isCod && o.amount_to_collect != null && (
                  <div className="rounded-xl bg-primary/10 px-3 py-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">Collect at the door</span>
                    <span className="font-display text-lg font-bold text-primary">${Number(o.amount_to_collect).toFixed(2)}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <p className="flex items-center gap-2 font-medium text-foreground">
                    <UserRound className="h-4 w-4 shrink-0 text-muted-foreground" />
                    {o.customer_name || "Customer"}
                  </p>
                  {o.customer_phone ? (
                    <a
                      href={phoneHref(o.customer_phone)}
                      className="flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 font-medium text-primary hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={`Call ${o.customer_name || "customer"} at ${o.customer_phone}`}
                    >
                      <Phone className="h-4 w-4 shrink-0" />
                      {o.customer_phone}
                    </a>
                  ) : (
                    <p className="text-sm text-muted-foreground">No phone number</p>
                  )}
                  <a
                    href={mapsUrl(address)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-start gap-2 rounded-xl border border-border px-3 py-2.5 font-medium text-primary hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={`Open delivery address in Google Maps: ${address}`}
                  >
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                    <span className="flex-1">{address}</span>
                    <ExternalLink className="mt-0.5 h-4 w-4 shrink-0" />
                  </a>
                  {o.delivery_instructions && (
                    <p className="flex items-start gap-2 text-sm text-foreground">
                      <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      {o.delivery_instructions}
                    </p>
                  )}
                  {o.delivery_type === "scheduled" && o.delivery_scheduled_at && (
                    <p className="flex items-center gap-2 text-sm text-foreground">
                      <CalendarClock className="h-4 w-4 shrink-0 text-muted-foreground" />
                      Scheduled {new Date(o.delivery_scheduled_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      {o.delivery_window ? ` · ${o.delivery_window}` : ""}
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-muted/40 p-3 space-y-2">
                  <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <StoreIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
                    Pick up from {o.store_name || "store"}
                  </p>
                  <ul className="space-y-1.5">
                    {(o.items || []).map((it, i) => (
                      <li key={i} className="text-sm text-foreground">
                        <span className="font-semibold">{it.quantity} ×</span> {it.substituted_name || it.name}
                        {it.substituted_name && (
                          <span className="block text-xs text-muted-foreground">Replaces: {it.name}</span>
                        )}
                        {it.store_note && <span className="block text-xs text-muted-foreground">Note: {it.store_note}</span>}
                      </li>
                    ))}
                  </ul>
                </div>

                <ReceiptAmount order={o} />

                {o.status === "out_for_delivery" ? (
                  <Button className="w-full h-11 gap-2" disabled={busy} onClick={() => setStatus.mutate({ id: o.id, status: "delivered" })}>
                    <PackageCheck className="h-4 w-4" /> Mark delivered
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full h-11 gap-2" disabled={busy} onClick={() => setStatus.mutate({ id: o.id, status: "out_for_delivery" })}>
                    <Truck className="h-4 w-4" /> Mark on the way
                  </Button>
                )}
              </article>
            );
          })
        )}
      </main>
    </div>
  );
};

export default DriverOrders;
