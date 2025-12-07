// @ts-nocheck
// @deno-types="https://deno.land/std@0.168.0/http/server.ts"
// @deno-types="https://cdn.skypack.dev/@supabase/supabase-js@2"

// edge function placeholder
// =============================
// create-task Edge Function
// FULL WORKING VERSION
// =============================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://cdn.skypack.dev/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_KEY")!
);

const ALLOWED_TYPES = ["call", "email", "review"];

serve(async (req: Request): Promise<Response> => {
  try {
    const body = await req.json();

    const { application_id, task_type, due_at, title, tenant_id, owner_id } = body;

    if (!application_id) return new Response("application_id missing", { status: 400 });

    if (!ALLOWED_TYPES.includes(task_type))
      return new Response("invalid task_type", { status: 400 });

    const dueDate = new Date(due_at);
    if (isNaN(dueDate.getTime()) || dueDate <= new Date())
      return new Response("invalid due_at", { status: 400 });

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        related_id: application_id,
        type: task_type,
        due_at: dueDate.toISOString(),
        title,
        tenant_id,
        owner_id
      })
      .select("id")
      .single();

    if (error) return new Response(JSON.stringify(error), { status: 500 });

    return new Response(JSON.stringify({ task_id: data.id }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
});
