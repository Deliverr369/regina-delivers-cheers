import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Truck, Copy, Loader2, Trash2 } from "lucide-react";

interface Driver {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
}

const driverLink = () => `${window.location.origin.includes("localhost") || window.location.origin.includes("lovable") ? "https://deliverr.ca" : window.location.origin}/driver`;

const DashboardDrivers = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "" });

  const drivers = useQuery({
    queryKey: ["dashboard-drivers"],
    staleTime: 0,
    queryFn: async () => {
      const { data: roles, error } = await supabase.from("user_roles").select("user_id").eq("role", "driver" as any);
      if (error) throw error;
      const ids = (roles || []).map((r) => r.user_id);
      if (ids.length === 0) return [] as Driver[];
      const { data: profiles, error: pErr } = await supabase.from("profiles").select("id, full_name, email, phone").in("id", ids);
      if (pErr) throw pErr;
      return (profiles || []) as Driver[];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("create-driver", {
        body: { ...form, phone: form.phone || undefined },
      });
      if (error) {
        let message = "Could not create the driver login.";
        try {
          const body = await (error as any).context?.json?.();
          if (body?.error) message = body.error;
        } catch { /* keep default */ }
        throw new Error(message);
      }
      return data as { existing: boolean };
    },
    onSuccess: (data) => {
      toast({
        title: "Driver login ready",
        description: data.existing
          ? "That email already had an account, so it keeps its current password and now has driver access."
          : "Share the driver link, email and password with your driver.",
      });
      setForm({ full_name: "", email: "", phone: "", password: "" });
      queryClient.invalidateQueries({ queryKey: ["dashboard-drivers"] });
    },
    onError: (e: Error) => toast({ title: "Couldn't create driver", description: e.message, variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", "driver" as any);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Driver access removed" });
      queryClient.invalidateQueries({ queryKey: ["dashboard-drivers"] });
    },
    onError: () => toast({ title: "Couldn't remove access", variant: "destructive" }),
  });

  const copyLink = async () => {
    await navigator.clipboard.writeText(driverLink());
    toast({ title: "Driver link copied" });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-display text-2xl font-bold text-foreground">Drivers</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Drivers see only current orders: customer, phone, address and items. No prices or earnings, except the amount to collect on Pay at the door orders.
        </p>
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Driver page link</CardTitle></CardHeader>
        <CardContent className="flex items-center gap-2 flex-wrap">
          <code className="rounded-lg bg-muted px-3 py-2 text-sm">{driverLink()}</code>
          <Button variant="outline" size="sm" onClick={copyLink}><Copy className="h-3.5 w-3.5 mr-1.5" />Copy link</Button>
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Create a driver login</CardTitle></CardHeader>
        <CardContent>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => { e.preventDefault(); create.mutate(); }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="drv-name">Driver name</Label>
              <Input id="drv-name" required maxLength={100} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="drv-phone">Phone (optional)</Label>
              <Input id="drv-phone" type="tel" maxLength={30} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="drv-email">Login email</Label>
              <Input id="drv-email" type="email" required maxLength={255} autoComplete="off" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="drv-password">Password (8+ characters)</Label>
              <Input id="drv-password" type="text" required minLength={8} maxLength={72} autoComplete="off" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={create.isPending}>
                {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create driver login"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Truck className="h-4 w-4 text-primary" /> Drivers ({drivers.data?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {drivers.isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          ) : drivers.isError ? (
            <p className="text-sm text-destructive">Couldn't load drivers.</p>
          ) : (drivers.data || []).length === 0 ? (
            <p className="text-sm text-muted-foreground">No drivers yet.</p>
          ) : (
            <div className="space-y-2">
              {drivers.data!.map((d) => (
                <div key={d.id} className="flex items-center justify-between gap-3 rounded-xl bg-muted/30 p-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{d.full_name || "Unnamed"}</p>
                    <p className="text-xs text-muted-foreground truncate">{d.email}{d.phone ? ` · ${d.phone}` : ""}</p>
                  </div>
                  <Button variant="outline" size="sm" disabled={remove.isPending} onClick={() => remove.mutate(d.id)}>
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Remove access
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardDrivers;
