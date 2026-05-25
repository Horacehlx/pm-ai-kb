import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import type { Database } from "@/lib/database.types"

type Category = Database["public"]["Tables"]["categories"]["Row"]
type Scenario = Database["public"]["Tables"]["scenarios"]["Row"]

type ScenarioWithCategory = Pick<Scenario, "id" | "title" | "slug" | "summary" | "category_id" | "updated_at"> & {
  categories: Pick<Category, "name"> | null
}

export const dynamic = "force-dynamic"

interface Props {
  searchParams: Promise<{ q?: string; category?: string }>
}

export default async function ScenariosPage({ searchParams }: Props) {
  const { q, category } = await searchParams
  const supabase = await createClient()

  const { data: catData } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order")

  const categories = catData as Category[] | null

  // Build query
  let query = supabase
    .from("scenarios")
    .select("id, title, slug, summary, category_id, categories(name), updated_at")
    .eq("status", "published")
    .order("updated_at", { ascending: false })

  if (q) {
    query = query.or(`title.ilike.%${q}%,summary.ilike.%${q}%`)
  }
  if (category) {
    const { data } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", category)
      .single()
    const cat = data as Pick<Category, "id"> | null
    if (cat) {
      query = query.eq("category_id", cat.id)
    }
  }

  const { data: scnData } = await query
  const scenarios = scnData as ScenarioWithCategory[] | null

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">
        {category
          ? categories?.find((c) => c.slug === category)?.name ?? "场景列表"
          : "全部场景"}
      </h1>
      <p className="text-muted-foreground mb-8">
        {q ? `搜索：${q}` : "按 AI 工具使用场景分类浏览"}
      </p>

      {/* Category filter */}
      {categories && categories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8">
          <Link href="/scenarios">
            <Badge variant={!category ? "default" : "outline"} className="cursor-pointer">
              全部
            </Badge>
          </Link>
          {categories.map((cat) => (
            <Link key={cat.id} href={`/scenarios?category=${cat.slug}`}>
              <Badge
                variant={category === cat.slug ? "default" : "outline"}
                className="cursor-pointer"
              >
                {cat.name}
              </Badge>
            </Link>
          ))}
        </div>
      )}

      {/* Scenario grid */}
      {scenarios && scenarios.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scenarios.map((s) => (
            <Link key={s.id} href={`/scenarios/${s.slug}`}>
              <Card className="hover:shadow-md transition-shadow h-full">
                <CardHeader>
                  <div className="flex items-center gap-2 mb-1">
                    {s.categories && (
                      <Badge variant="secondary" className="text-xs">
                        {s.categories?.name}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg">{s.title}</CardTitle>
                  {s.summary && (
                    <CardDescription>{s.summary}</CardDescription>
                  )}
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          {q ? "未找到匹配的场景" : "暂无场景"}
        </div>
      )}
    </div>
  )
}
