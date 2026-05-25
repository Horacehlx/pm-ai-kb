import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import type { Database } from "@/lib/database.types"

type Category = Database["public"]["Tables"]["categories"]["Row"]
type Scenario = Database["public"]["Tables"]["scenarios"]["Row"]

export const dynamic = "force-dynamic"

export default async function Home() {
  const supabase = await createClient()

  const [{ data: catData }, { data: scnData }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase
      .from("scenarios")
      .select("id, title, slug, summary, category_id, categories(name)")
      .eq("status", "published")
      .order("updated_at", { ascending: false })
      .limit(12),
  ])

  const categories = catData as Category[] | null
  type ScenarioRow = Pick<Scenario, "id" | "title" | "slug" | "summary" | "category_id"> & { categories: { name: string } | null }
  const scenarios = scnData as ScenarioRow[] | null

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Hero */}
      <section className="text-center mb-16">
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          产品经理的 AI 工具实战指南
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          按工作场景学习如何用好 AI 工具。从写 PRD 到竞品分析，每个场景都有可落地的教程和模板。
        </p>
        {/* Search placeholder */}
        <form action="/scenarios" method="GET" className="max-w-md mx-auto">
          <Input name="q" placeholder="搜索场景，如：竞品分析、数据分析..." />
        </form>
      </section>

      {/* Category Cards */}
      {categories && categories.length > 0 && (
        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-6">按场景分类浏览</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <Link key={cat.id} href={`/scenarios?category=${cat.slug}`}>
                <Card className="hover:shadow-md transition-shadow h-full">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {cat.icon && <span className="mr-2">{cat.icon}</span>}
                      {cat.name}
                    </CardTitle>
                    {cat.description && (
                      <CardDescription>{cat.description}</CardDescription>
                    )}
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recent Scenarios */}
      {scenarios && scenarios.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold">最新场景</h2>
            <Link
              href="/scenarios"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              查看全部 →
            </Link>
          </div>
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
        </section>
      )}

      {(!categories || categories.length === 0) && (
        <section className="text-center py-20">
          <p className="text-muted-foreground">
            暂无内容。请先在管理后台添加场景分类和内容。
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            访问 <Link href="/admin" className="underline">管理后台</Link> 开始创作
          </p>
        </section>
      )}
    </div>
  )
}
