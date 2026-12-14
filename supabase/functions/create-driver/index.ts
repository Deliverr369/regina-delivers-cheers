// Admin-only: create a driver login (or give an existing account driver access).
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const Body = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(8).max(72),
  full_name: z.string().trim().min(1).max(100),
  phone: z.string().trim().max(30).optional(),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!token) return json({ error: "Unauthorized" }, 401);
    const { data: userData, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !userData.user) return json({ error: "Unauthorized" }, 401);

    const { data: roleRow } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) return json({ error: "Forbidden — admin only" }, 403);

    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return json({ error: "Invalid details", fields: parsed.error.flatten().fieldErrors }, 400);
    }
    const { email, password, full_name, phone } = parsed.data;

    let userId: string | null = null;
    let existing = false;

    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name, phone: phone || null },
    });

    if (created?.user) {
      userId = created.user.id;
    } else {
      // Email already has an account: give that account driver access, keep its password.
      const { data: profile } = await admin
        .from("profiles")
        .select("id")
        .eq("email", email)
        .maybeSingle();
      if (!profile) {
        return json({ error: createErr?.message || "Could not create the driver login" }, 400);
      }
      userId = profile.id;
      existing = true;
    }

    const { data: already } = await admin
      .from("user_roles")
      .select("id")
      .eq("user_id", userId)
      .eq("role", "driver")
      .maybeSingle();
    if (!already) {
      const { error: roleErr } = await admin
        .from("user_roles")
        .insert({ user_id: userId, role: "driver" });
      if (roleErr) return json({ error: roleErr.message }, 500);
    }

    if (!existing) {
      await admin.from("profiles").update({ full_name, phone: phone || null }).eq("id", userId);
    }

    return json({ ok: true, user_id: userId, existing });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Unexpected error" }, 500);
  }
});
