import { createClient } from "@supabase/supabase-js";

const EVIDENCE_BUCKET = "delivery-evidence";

function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Falta SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY");
  return createClient(url, key);
}

export async function uploadEvidencePhoto(deliveryId: string, file: File) {
  const supabase = getSupabaseAdmin();
  const extension = file.name.split(".").pop() || "jpg";
  const path = `${deliveryId}/${Date.now()}.${extension}`;

  const { error } = await supabase.storage
    .from(EVIDENCE_BUCKET)
    .upload(path, await file.arrayBuffer(), { contentType: file.type });
  if (error) throw error;

  const { data } = supabase.storage.from(EVIDENCE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
