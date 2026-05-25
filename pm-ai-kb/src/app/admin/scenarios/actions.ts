"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export async function saveScenario(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get("id") as string | null

  const data = {
    title: formData.get("title") as string,
    slug: formData.get("slug") as string,
    summary: (formData.get("summary") as string) || null,
    content: (formData.get("content") as string) || null,
    category_id: (formData.get("category_id") as string) || null,
    status: formData.get("status") as "draft" | "published",
  }

  if (id) {
    const { error } = await supabase.from("scenarios").update(data as never).eq("id", id)
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase.from("scenarios").insert(data as never)
    if (error) return { error: error.message }
  }

  revalidatePath("/admin/scenarios")
  revalidatePath("/scenarios")
  revalidatePath("/")
  redirect("/admin/scenarios")
}

export async function deleteScenarioAction(id: string) {
  const supabase = await createClient()
  await supabase.from("scenarios").delete().eq("id", id)
  revalidatePath("/admin/scenarios")
  redirect("/admin/scenarios")
}

export async function linkToolToScenario(scenarioId: string, toolId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("scenario_tools")
    .upsert({ scenario_id: scenarioId, tool_id: toolId } as never)
  if (error) return { error: error.message }
  revalidatePath(`/admin/scenarios/${scenarioId}`)
}

export async function unlinkToolFromScenario(scenarioId: string, toolId: string) {
  const supabase = await createClient()
  await supabase
    .from("scenario_tools")
    .delete()
    .eq("scenario_id", scenarioId)
    .eq("tool_id", toolId)
  revalidatePath(`/admin/scenarios/${scenarioId}`)
}

export async function uploadFile(scenarioId: string, formData: FormData) {
  const supabase = await createClient()
  const file = formData.get("file") as File

  if (!file || file.size === 0) return { error: "No file selected" }

  const filePath = `${Date.now()}-${file.name}`
  const { error: uploadError } = await supabase.storage
    .from("resources")
    .upload(filePath, file)

  if (uploadError) return { error: uploadError.message }

  const { error: dbError } = await supabase.from("files").insert({
    name: file.name,
    storage_path: filePath,
    size_bytes: file.size,
    mime_type: file.type || null,
    scenario_id: scenarioId || null,
  } as never)

  if (dbError) return { error: dbError.message }

  revalidatePath(`/admin/scenarios/${scenarioId}`)
}

export async function deleteFileAction(fileId: string, scenarioId: string) {
  const supabase = await createClient()

  // Get the file's storage path first
  const { data: fileData } = await supabase
    .from("files")
    .select("storage_path")
    .eq("id", fileId)
    .single()

  const file = fileData as { storage_path: string } | null
  if (file) {
    await supabase.storage.from("resources").remove([file.storage_path])
    await supabase.from("files").delete().eq("id", fileId)
  }

  revalidatePath(`/admin/scenarios/${scenarioId}`)
}

export async function unlinkFileFromScenario(fileId: string, scenarioId: string) {
  const supabase = await createClient()
  await supabase
    .from("files")
    .update({ scenario_id: null } as never)
    .eq("id", fileId)
  revalidatePath(`/admin/scenarios/${scenarioId}`)
}
