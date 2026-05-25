import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"

export function SiteHeader() {
  return (
    <header className="border-b bg-white sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg hover:opacity-80">
          PM AI 工具知识库
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/scenarios" className="text-sm text-muted-foreground hover:text-foreground">
            全部场景
          </Link>
          <Link
            href="/"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            下载资源
          </Link>
        </nav>
      </div>
    </header>
  )
}
