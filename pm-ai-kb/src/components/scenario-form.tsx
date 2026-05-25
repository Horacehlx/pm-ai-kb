"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { saveScenario, linkToolToScenario, unlinkToolFromScenario, uploadFile, unlinkFileFromScenario, deleteFileAction } from "@/app/admin/scenarios/actions"
import { toast } from "sonner"
import type { Database } from "@/lib/database.types"

type Scenario = Database["public"]["Tables"]["scenarios"]["Row"] & {
  categories?: { id: string; name: string } | null
  scenario_tools?: Array<{
    tool_id: string
    tools: Database["public"]["Tables"]["tools"]["Row"]
  }>
  files?: Array<Database["public"]["Tables"]["files"]["Row"] & { publicUrl?: string }>
}

interface Props {
  scenario?: Scenario | null
  categories: Array<Database["public"]["Tables"]["categories"]["Row"]>
  allTools: Array<Database["public"]["Tables"]["tools"]["Row"]>
  files?: Array<Database["public"]["Tables"]["files"]["Row"] & { publicUrl?: string }>
}

export function ScenarioForm({ scenario, categories, allTools, files }: Props) {
  const router = useRouter()
  const isEdit = !!scenario
  const [saving, setSaving] = useState(false)

  // Simple markdown preview
  const [content, setContent] = useState(scenario?.content ?? "")
  const [activeTab, setActiveTab] = useState("edit")

  // Linked tool IDs
  const linkedToolIds = new Set(
    (scenario?.scenario_tools as unknown as Array<{ tool_id: string }>)?.map((st) => st.tool_id) ?? []
  )

  return (
    <form
      action={async (formData) => {
        setSaving(true)
        const result = await saveScenario(formData)
        if (result?.error) {
          toast.error(result.error)
          setSaving(false)
        }
      }}
      className="space-y-8"
    >
      {scenario && <input type="hidden" name="id" value={scenario.id} />}

      {/* Basic info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="title">标题</Label>
          <Input
            id="title"
            name="title"
            required
            defaultValue={scenario?.title ?? ""}
            placeholder="例如：用 AI 写竞品分析报告"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug">URL 标识</Label>
          <Input
            id="slug"
            name="slug"
            required
            defaultValue={scenario?.slug ?? ""}
            placeholder="ai-competitor-analysis"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="summary">简介</Label>
        <Textarea
          id="summary"
          name="summary"
          rows={2}
          defaultValue={scenario?.summary ?? ""}
          placeholder="一句话描述这个场景..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category_id">分类</Label>
          <Select name="category_id" defaultValue={scenario?.category_id ?? ""}>
            <SelectTrigger>
              <SelectValue placeholder="选择分类" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">无分类</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">状态</Label>
          <Select name="status" defaultValue={scenario?.status ?? "draft"}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="published">发布</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Separator />

      {/* Content editor */}
      <div>
        <Label className="mb-2 block">正文内容（Markdown）</Label>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-2">
            <TabsTrigger value="edit">编辑</TabsTrigger>
            <TabsTrigger value="preview">预览</TabsTrigger>
          </TabsList>
          <TabsContent value="edit">
            <Textarea
              id="content"
              name="content"
              rows={20}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="font-mono text-sm"
              placeholder="## 背景&#10;&#10;## 推荐工具&#10;&#10;## 操作步骤&#10;&#10;## 提示词模板&#10;&#10;## 注意事项"
            />
          </TabsContent>
          <TabsContent value="preview">
            <article className="prose prose-zinc max-w-none dark:prose-invert border rounded-md p-6 min-h-[400px] bg-white">
              {content.split("\n").map((line, i) => {
                if (line.startsWith("## ")) {
                  return <h2 key={i} className="text-xl font-bold mt-6 mb-3">{line.slice(3)}</h2>
                }
                if (line.startsWith("### ")) {
                  return <h3 key={i} className="text-lg font-semibold mt-4 mb-2">{line.slice(4)}</h3>
                }
                if (line.trim() === "") return <div key={i} className="h-3" />
                return <p key={i} className="mb-2 leading-relaxed">{line}</p>
              })}
              {!content && <p className="text-muted-foreground">暂无内容</p>}
            </article>
          </TabsContent>
        </Tabs>
      </div>

      {/* Tool linking (only in edit mode) */}
      {isEdit && (
        <>
          <Separator />
          <div>
            <h3 className="font-semibold mb-3">关联工具</h3>
            {allTools.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                暂无工具，请先在工具管理中添加。
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {allTools.map((tool) => {
                  const linked = linkedToolIds.has(tool.id)
                  return (
                    <div
                      key={tool.id}
                      className="flex items-center justify-between p-3 border rounded-md"
                    >
                      <div>
                        <span className="font-medium text-sm">{tool.name}</span>
                        <p className="text-xs text-muted-foreground">{tool.url}</p>
                      </div>
                      <form
                        action={async () => {
                          if (linked) {
                            await unlinkToolFromScenario(scenario.id, tool.id)
                          } else {
                            const r = await linkToolToScenario(scenario.id, tool.id)
                            if (r?.error) toast.error(r.error)
                          }
                          router.refresh()
                        }}
                      >
                        <Button
                          type="submit"
                          variant={linked ? "default" : "outline"}
                          size="sm"
                          formAction={async () => {
                            if (linked) {
                              await unlinkToolFromScenario(scenario.id, tool.id)
                            } else {
                              const r = await linkToolToScenario(scenario.id, tool.id)
                              if (r?.error) toast.error(r.error)
                            }
                            router.refresh()
                          }}
                        >
                          {linked ? "已关联" : "关联"}
                        </Button>
                      </form>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* File management */}
          <Separator />
          <div>
            <h3 className="font-semibold mb-3">关联文件</h3>

            {/* Upload form */}
            <form
              action={async (formData: FormData) => {
                const r = await uploadFile(scenario.id, formData)
                if (r?.error) toast.error(r.error)
                else toast.success("上传成功")
                router.refresh()
              }}
              className="flex items-center gap-3 mb-4"
            >
              <Input type="file" name="file" className="max-w-xs" />
              <Button type="submit" variant="outline" size="sm">
                上传到当前场景
              </Button>
            </form>

            {/* Current files */}
            {files && files.length > 0 ? (
              <div className="space-y-2">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 border rounded-md"
                  >
                    <div>
                      <span className="font-medium text-sm">{file.name}</span>
                      <span className="text-xs text-muted-foreground ml-3">
                        {(file.size_bytes / 1024).toFixed(1)} KB
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {file.publicUrl && (
                        <a href={file.publicUrl} target="_blank" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                          查看
                        </a>
                      )}
                      <form
                        action={async () => {
                          await deleteFileAction(file.id, scenario.id)
                          router.refresh()
                        }}
                      >
                        <Button type="submit" variant="ghost" size="sm">
                          删除
                        </Button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">暂无关联文件</p>
            )}
          </div>
        </>
      )}

      <div className="flex items-center gap-3 pt-4">
        <Button type="submit" disabled={saving}>
          {saving ? "保存中..." : isEdit ? "保存修改" : "创建场景"}
        </Button>
        <Button variant="outline" type="button" onClick={() => router.back()}>
          取消
        </Button>
      </div>
    </form>
  )
}
