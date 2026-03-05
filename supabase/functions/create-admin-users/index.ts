import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { secret } = await req.json();
    
    // Simple secret check to prevent unauthorized use
    if (secret !== "create-admins-2026") {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const users = [
      { email: "zjzjzjcjxjssn@gmail.com", password: "2009121212Rafael@" },
      { email: "loeraagusto@gmail.com", password: "2009121212Rafael@" },
    ];

    const results = [];

    for (const u of users) {
      // Create user
      const { data: userData, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: u.email,
        password: u.password,
        email_confirm: true,
      });

      if (createError) {
        // If user already exists, get their ID
        if (createError.message?.includes("already been registered")) {
          const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
          const existing = existingUsers?.users?.find((eu: any) => eu.email === u.email);
          if (existing) {
            // Assign admin role
            const { error: roleError } = await supabaseAdmin
              .from("user_roles")
              .upsert({ user_id: existing.id, role: "admin" }, { onConflict: "user_id,role" });
            results.push({ email: u.email, status: "existing_user_made_admin", roleError });
          } else {
            results.push({ email: u.email, status: "error", error: "User exists but not found" });
          }
        } else {
          results.push({ email: u.email, status: "error", error: createError.message });
        }
        continue;
      }

      // Assign admin role
      const { error: roleError } = await supabaseAdmin
        .from("user_roles")
        .upsert({ user_id: userData.user.id, role: "admin" }, { onConflict: "user_id,role" });

      results.push({ email: u.email, status: "created_and_admin", roleError });
    }

    return new Response(JSON.stringify({ results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
