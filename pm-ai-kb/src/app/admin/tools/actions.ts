"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export async function saveTool(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get("id") as string | null

  const tagsStr = (formData.get("tags") as string) || ""
  const tags = tagsStr
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)

  const data = {
    name: formData.get("name") as string,
    url: formData.get("url") as string,
    description: (formData.get("description") as string) || null,
    tags,
  }

  if (id) {
    await supabase.from("tools").update(data as never).eq("id", id)
  } else {
    await supabase.from("tools").insert(data as never)
  }

  revalidatePath("/admin/tools")
  redirect("/admin/tools")
}

export async function deleteToolAction(id: string) {
  const supabase = await createClient()
  await supabase.from("tools").delete().eq("id", id)
  revalidatePath("/admin/tools")
  redirect("/admin/tools")
}
