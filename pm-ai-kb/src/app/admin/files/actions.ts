"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function uploadFileStandalone(formData: FormData) {
  const supabase = await createClient()
  const file = formData.get("file") as File

  if (!file || file.size === 0) return { error: "No file selected" }

  const filePath = `${Date.now()}-${file.name}`
  const { error: uploadError } = await supabase.storage
    .from("resources")
    .upload(filePath, file)

  if (uploadError) return { error: uploadError.message }

  await supabase.from("files").insert({
    name: file.name,
    storage_path: filePath,
    size_bytes: file.size,
    mime_type: file.type || null,
  } as never)

  revalidatePath("/admin/files")
}

export async function deleteFileStandalone(fileId: string) {
  const supabase = await createClient()

  const { data: fileData } = await supabase
    .from("files")
    .select("storage_path")
    .eq("id", fileId)
    .single()

  const file = fileData as { storage_path: string } | null
  if (file) {
    await supabase.storage.from("resources").remove([file.storage_path])
  }

  await supabase.from("files").delete().eq("id", fileId)
  revalidatePath("/admin/files")
}
