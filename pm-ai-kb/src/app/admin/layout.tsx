import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { LogoutButton } from "@/components/logout-button"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Admin header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="font-bold text-lg">
              管理后台
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/admin/scenarios" className="text-muted-foreground hover:text-foreground">
                场景管理
              </Link>
              <Link href="/admin/tools" className="text-muted-foreground hover:text-foreground">
                工具管理
              </Link>
              <Link href="/admin/files" className="text-muted-foreground hover:text-foreground">
                文件管理
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" target="_blank" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              查看前台
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  )
}
