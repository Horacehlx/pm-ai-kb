import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

export const dynamic = "force-dynamic"

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [{ count: scenarioCount }, { count: toolCount }, { count: fileCount }] =
    await Promise.all([
      supabase.from("scenarios").select("*", { count: "exact", head: true }),
      supabase.from("tools").select("*", { count: "exact", head: true }),
      supabase.from("files").select("*", { count: "exact", head: true }),
    ])

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold mb-8">控制台</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">场景数</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{scenarioCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">工具数</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{toolCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">文件数</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{fileCount ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/scenarios"
          className="inline-flex items-center px-4 py-2 rounded-md bg-primary text-primary-foreground hover:opacity-90 text-sm"
        >
          管理场景
        </Link>
        <Link
          href="/admin/tools"
          className="inline-flex items-center px-4 py-2 rounded-md border hover:bg-accent text-sm"
        >
          管理工具
        </Link>
        <Link
          href="/admin/files"
          className="inline-flex items-center px-4 py-2 rounded-md border hover:bg-accent text-sm"
        >
          管理文件
        </Link>
      </div>
    </div>
  )
}
