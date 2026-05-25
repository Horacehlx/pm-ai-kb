import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ScenarioForm } from "@/components/scenario-form"
import type { Database } from "@/lib/database.types"

type Scenario = Database["public"]["Tables"]["scenarios"]["Row"]
type Category = Database["public"]["Tables"]["categories"]["Row"]
type Tool = Database["public"]["Tables"]["tools"]["Row"]
type File = Database["public"]["Tables"]["files"]["Row"]

interface ScenarioFull extends Scenario {
  categories: Pick<Category, "id" | "name"> | null
  scenario_tools: Array<{ tool_id: string; tools: Pick<Tool, "id" | "name" | "url" | "description"> }>
  files: Array<Pick<File, "id" | "name" | "storage_path" | "size_bytes" | "mime_type" | "scenario_id" | "created_at">>
}

export const dynamic = "force-dynamic"

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditScenarioPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data } = await supabase
    .from("scenarios")
    .select(`
      *,
      categories(id, name),
      scenario_tools(tool_id, tools(id, name, url, description)),
      files(id, name, storage_path, size_bytes, mime_type, scenario_id, created_at)
    `)
    .eq("id", id)
    .single()

  const scenario = data as ScenarioFull | null
  if (!scenario) notFound()

  const { data: catData } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order")

  const categories = catData as Category[] | null

  const { data: toolData } = await supabase
    .from("tools")
    .select("*")
    .order("name")

  const allTools = toolData as Tool[] | null

  const filesWithUrls = scenario.files
    ? await Promise.all(
        scenario.files.map(async (f) => {
          const { data } = supabase.storage.from("resources").getPublicUrl(f.storage_path)
          return { ...f, publicUrl: data.publicUrl }
        })
      )
    : []

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold mb-8">编辑场景</h1>
      <ScenarioForm
        scenario={scenario as never}
        categories={categories ?? []}
        allTools={allTools ?? []}
        files={filesWithUrls}
      />
    </div>
  )
}
