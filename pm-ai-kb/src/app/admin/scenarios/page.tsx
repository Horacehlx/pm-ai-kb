import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Button, buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { deleteScenarioAction } from "./actions"
import type { Database } from "@/lib/database.types"

type ScenarioRow = Pick<Database["public"]["Tables"]["scenarios"]["Row"], "id" | "title" | "slug" | "status" | "updated_at"> & {
  categories: { name: string } | null
}

export const dynamic = "force-dynamic"

export default async function AdminScenariosPage() {
  const supabase = await createClient()

  const { data: scnData } = await supabase
    .from("scenarios")
    .select("id, title, slug, status, updated_at, categories(name)")
    .order("updated_at", { ascending: false })

  const scenarios = scnData as ScenarioRow[] | null

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">场景管理</h1>
        <Link href="/admin/scenarios/new" className={buttonVariants()}>
          新建场景
        </Link>
      </div>

      {scenarios && scenarios.length > 0 ? (
        <div className="space-y-2">
          {scenarios.map((s) => (
            <Card key={s.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div>
                    <Link
                      href={`/admin/scenarios/${s.id}`}
                      className="font-medium hover:underline"
                    >
                      {s.title}
                    </Link>
                    <div className="flex items-center gap-2 mt-1">
                      {s.categories && (
                        <span className="text-xs text-muted-foreground">
                          {s.categories.name}
                        </span>
                      )}
                      <Badge variant={s.status === "published" ? "default" : "secondary"}>
                        {s.status === "published" ? "已发布" : "草稿"}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/scenarios/${s.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                    编辑
                  </Link>
                  <form action={deleteScenarioAction.bind(null, s.id)}>
                    <Button variant="ghost" size="sm" type="submit">
                      删除
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          暂无场景，点击右上角新建
        </div>
      )}
    </div>
  )
}
