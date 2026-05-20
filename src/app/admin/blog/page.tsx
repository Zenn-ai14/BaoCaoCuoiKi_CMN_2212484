import { getAllPostsForAdmin } from "@/lib/actions/blog"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2, Globe, Lock } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"

export default async function AdminBlogPage() {
  const posts = await getAllPostsForAdmin()

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Quản lý Blog</h1>
          <p className="text-muted-foreground font-medium">Viết bài review, tin tức và mẹo đọc sách</p>
        </div>
        <Button asChild className="rounded-xl font-bold shadow-lg shadow-primary/20">
          <Link href="/admin/blog/new">
            <Plus className="w-4 h-4 mr-2" /> Viết bài mới
          </Link>
        </Button>
      </div>

      <div className="bg-card border rounded-[2rem] overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b">
            <tr>
              <th className="text-left p-6 font-black uppercase tracking-wider text-[10px]">Trạng thái</th>
              <th className="text-left p-6 font-black uppercase tracking-wider text-[10px]">Tiêu đề bài viết</th>
              <th className="text-left p-6 font-black uppercase tracking-wider text-[10px]">Tác giả</th>
              <th className="text-left p-6 font-black uppercase tracking-wider text-[10px]">Ngày tạo</th>
              <th className="text-right p-6 font-black uppercase tracking-wider text-[10px]">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {posts.map((post) => (
              <tr key={post.id} className="hover:bg-muted/30 transition-colors">
                <td className="p-6">
                  {post.is_published ? (
                    <Badge className="bg-emerald-500 text-white border-none font-bold text-[10px] px-2.5 py-0.5 rounded-full flex items-center w-fit gap-1">
                      <Globe className="w-3 h-3" /> CÔNG KHAI
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground border-muted-foreground/20 font-bold text-[10px] px-2.5 py-0.5 rounded-full flex items-center w-fit gap-1">
                      <Lock className="w-3 h-3" /> NHÁP
                    </Badge>
                  )}
                </td>
                <td className="p-6 font-bold text-base max-w-md truncate">{post.title}</td>
                <td className="p-6 font-medium text-muted-foreground">{post.author?.full_name || 'Admin'}</td>
                <td className="p-6 font-medium text-muted-foreground text-xs">
                  {new Date(post.created_at).toLocaleDateString('vi-VN')}
                </td>
                <td className="p-6 text-right space-x-2">
                  <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10 hover:text-primary">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="rounded-full hover:bg-rose-50 hover:text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {posts.length === 0 && (
          <div className="p-20 text-center text-muted-foreground font-medium italic">
            Chưa có bài viết nào. Hãy bắt đầu viết bài review đầu tiên của bạn!
          </div>
        )}
      </div>
    </div>
  )
}
