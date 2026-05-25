import { createClient } from "@/lib/supabase/server"
import type { Database } from "@/lib/database.types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { saveTool, deleteToolAction } from "./actions"

export const dynamic = "force-dynamic"

export default async function AdminToolsPage() {
  const supabase = await createClient()
  const { data: toolData } = await supabase.from("tools").select("*").order("name")
  const tools = toolData as Database["public"]["Tables"]["tools"]["Row"][] | null

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">工具管理</h1>
        <Dialog>
          <DialogTrigger>
            <Button>添加工具</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>添加 AI 工具</DialogTitle>
            </DialogHeader>
            <form action={saveTool} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">工具名称</Label>
                <Input id="name" name="name" required placeholder="例如：Claude" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="url">官网链接</Label>
                <Input id="url" name="url" required placeholder="https://..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">描述</Label>
                <Textarea id="description" name="description" rows={2} placeholder="一句话描述这个工具能帮 PM 做什么..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags">标签（逗号分隔）</Label>
                <Input id="tags" name="tags" placeholder="写文档, 数据分析, 原型设计" />
              </div>
              <Button type="submit" className="w-full">保存</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {tools && tools.length > 0 ? (
        <div className="space-y-2">
          {tools.map((tool) => (
            <Card key={tool.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium">{tool.name}</div>
                  <div className="text-sm text-muted-foreground mt-0.5">
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {tool.url}
                    </a>
                  </div>
                  {tool.description && (
                    <p className="text-sm text-muted-foreground mt-1">{tool.description}</p>
                  )}
                  {tool.tags && tool.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {tool.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Dialog>
                    <DialogTrigger>
                      <Button variant="outline" size="sm">编辑</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>编辑工具</DialogTitle>
                      </DialogHeader>
                      <form action={saveTool} className="space-y-4">
                        <input type="hidden" name="id" value={tool.id} />
                        <div className="space-y-2">
                          <Label htmlFor={`name-${tool.id}`}>工具名称</Label>
                          <Input
                            id={`name-${tool.id}`}
                            name="name"
                            required
                            defaultValue={tool.name}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`url-${tool.id}`}>官网链接</Label>
                          <Input
                            id={`url-${tool.id}`}
                            name="url"
                            required
                            defaultValue={tool.url}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`description-${tool.id}`}>描述</Label>
                          <Textarea
                            id={`description-${tool.id}`}
                            name="description"
                            rows={2}
                            defaultValue={tool.description ?? ""}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`tags-${tool.id}`}>标签</Label>
                          <Input
                            id={`tags-${tool.id}`}
                            name="tags"
                            defaultValue={tool.tags?.join(", ") ?? ""}
                          />
                        </div>
                        <Button type="submit" className="w-full">保存修改</Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                  <form action={deleteToolAction.bind(null, tool.id)}>
                    <Button variant="ghost" size="sm" type="submit">删除</Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          暂无工具，点击右上角添加
        </div>
      )}
    </div>
  )
}
