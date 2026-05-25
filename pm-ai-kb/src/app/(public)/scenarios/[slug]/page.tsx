import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent } from "@/components/ui/card"
import type { Database } from "@/lib/database.types"

type Scenario = Database["public"]["Tables"]["scenarios"]["Row"]
type File = Database["public"]["Tables"]["files"]["Row"]
type Tool = Database["public"]["Tables"]["tools"]["Row"]
type Category = Database["public"]["Tables"]["categories"]["Row"]

interface ScenarioFull extends Scenario {
  categories: Pick<Category, "id" | "name" | "slug"> | null
  scenario_tools: Array<{ tool_id: string; tools: Pick<Tool, "id" | "name" | "url" | "description"> }>
  files: Array<Pick<File, "id" | "name" | "storage_path" | "size_bytes" | "mime_type">>
}

export const dynamic = "force-dynamic"

interface Props {
  params: Promise<{ slug: string }>
}

export default async function ScenarioDetailPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  const { data } = await supabase
    .from("scenarios")
    .select(`
      *,
      categories(id, name, slug),
      scenario_tools(tool_id, tools(id, name, url, description)),
      files(id, name, storage_path, size_bytes, mime_type)
    `)
    .eq("slug", slug)
    .eq("status", "published")
    .single()

  const scenario = data as ScenarioFull | null

  if (!scenario) notFound()

  // Get public URLs for files
  const filesWithUrls = scenario.files
    ? await Promise.all(
        scenario.files.map(async (f) => {
          const { data } = supabase.storage
            .from("resources")
            .getPublicUrl(f.storage_path)
          return { ...f, publicUrl: data.publicUrl }
        })
      )
    : []

  const tools = scenario.scenario_tools
    ? scenario.scenario_tools.map((st) => st.tools)
    : []

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground">首页</Link>
        <span>/</span>
        <Link href="/scenarios" className="hover:text-foreground">场景</Link>
        {scenario.categories && (
          <>
            <span>/</span>
            <Link
              href={`/scenarios?category=${scenario.categories.slug}`}
              className="hover:text-foreground"
            >
              {scenario.categories.name}
            </Link>
          </>
        )}
      </div>

      {/* Title */}
      <h1 className="text-3xl font-bold mb-3">{scenario.title}</h1>
      {scenario.summary && (
        <p className="text-lg text-muted-foreground mb-6">{scenario.summary}</p>
      )}

      {/* Article content */}
      {scenario.content && (
        <article className="prose prose-zinc max-w-none dark:prose-invert mb-12">
          {scenario.content.split("\n").map((line, i) => {
            if (line.startsWith("## ")) {
              return <h2 key={i} className="text-xl font-bold mt-8 mb-4">{line.slice(3)}</h2>
            }
            if (line.startsWith("### ")) {
              return <h3 key={i} className="text-lg font-semibold mt-6 mb-3">{line.slice(4)}</h3>
            }
            if (line.trim() === "") return <div key={i} className="h-3" />
            return <p key={i} className="mb-3 leading-relaxed">{line}</p>
          })}
        </article>
      )}

      <Separator className="my-8" />

      {/* Recommended Tools */}
      {tools.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">推荐 AI 工具</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tools.map((tool) => (
              <Card key={tool.id}>
                <CardContent className="p-4">
                  <div className="font-medium">
                    {tool.url ? (
                      <a
                        href={tool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        {tool.name}
                      </a>
                    ) : (
                      tool.name
                    )}
                  </div>
                  {tool.description && (
                    <p className="text-sm text-muted-foreground mt-1">{tool.description}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Downloadable Files */}
      {filesWithUrls.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">下载资源</h2>
          <div className="space-y-2">
            {filesWithUrls.map((file) => (
              <Card key={file.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <span className="font-medium">{file.name}</span>
                    <span className="text-sm text-muted-foreground ml-3">
                      {(file.size_bytes / 1024).toFixed(1)} KB
                    </span>
                  </div>
                  <a href={file.publicUrl} download={file.name} className={buttonVariants({ size: "sm", variant: "outline" })}>
                    下载
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
