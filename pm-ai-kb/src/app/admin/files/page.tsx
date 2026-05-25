import { createClient } from "@/lib/supabase/server"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { uploadFileStandalone, deleteFileStandalone } from "./actions"
import type { Database } from "@/lib/database.types"

type FileRow = Database["public"]["Tables"]["files"]["Row"] & { scenarios?: { title: string } | null, publicUrl?: string }

export const dynamic = "force-dynamic"

export default async function AdminFilesPage() {
  const supabase = await createClient()
  const { data: fileData } = await supabase
    .from("files")
    .select("*, scenarios(title)")
    .order("created_at", { ascending: false })

  const files = fileData as FileRow[] | null

  // Get public URLs
  const filesWithUrls = files
    ? await Promise.all(
        files.map(async (f) => {
          const { data } = supabase.storage.from("resources").getPublicUrl(f.storage_path)
          return { ...f, publicUrl: data.publicUrl }
        })
      )
    : []

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">文件管理</h1>
        <form
          action={async (formData) => {
            "use server"
            const r = await uploadFileStandalone(formData)
            // Error handling: redirect to refresh
          }}
          className="flex items-center gap-3"
        >
          <Input type="file" name="file" className="max-w-xs" />
          <Button type="submit" variant="outline" size="sm">
            上传文件
          </Button>
        </form>
      </div>

      {filesWithUrls && filesWithUrls.length > 0 ? (
        <div className="space-y-2">
          {filesWithUrls.map((file) => (
            <Card key={file.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="font-medium">{file.name}</span>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">
                      {(file.size_bytes / 1024).toFixed(1)} KB
                    </span>
                    {file.scenarios && (
                      <span className="text-xs text-muted-foreground">
                        · 关联：{file.scenarios?.title ?? "无"}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a href={file.publicUrl} target="_blank" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                    查看
                  </a>
                  <form action={deleteFileStandalone.bind(null, file.id)}>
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
          暂无文件
        </div>
      )}
    </div>
  )
}
