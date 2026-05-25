import { createClient } from "@/lib/supabase/server"
import { ScenarioForm } from "@/components/scenario-form"
import type { Database } from "@/lib/database.types"

type Category = Database["public"]["Tables"]["categories"]["Row"]
type Tool = Database["public"]["Tables"]["tools"]["Row"]

export const dynamic = "force-dynamic"

export default async function NewScenarioPage() {
  const supabase = await createClient()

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

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold mb-8">新建场景</h1>
      <ScenarioForm
        categories={categories ?? []}
        allTools={allTools ?? []}
      />
    </div>
  )
}
