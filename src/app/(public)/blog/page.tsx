import { getPublishedPosts } from "@/lib/actions/blog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, User, ArrowRight, BookOpen } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export const revalidate = 3600 // Revalidate every hour

export default async function BlogPage() {
  const posts = await getPublishedPosts()

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'medium',
    }).format(new Date(dateString))
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      {/* Blog Header */}
      <div className="bg-background border-b pt-16 pb-12 mb-12">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-primary/10 text-primary border-none font-bold uppercase tracking-widest px-4 py-1">Blog BookShop</Badge>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6">Góc Review & Mẹo Đọc Sách</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg font-medium leading-relaxed">
            Khám phá những bài viết thú vị về thế giới sách, review các tác phẩm kinh điển và những bí quyết đọc sách hiệu quả.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4">
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="group">
                <Card className="h-full rounded-[2.5rem] overflow-hidden border shadow-sm group-hover:shadow-2xl group-hover:shadow-primary/10 transition-all duration-500 border-border/50 bg-background flex flex-col">
                  <div className="relative h-64 overflow-hidden">
                    <Image 
                      src={post.image_url || 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?q=80&w=800&auto=format&fit=crop'} 
                      alt={post.title} 
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-8">
                      <span className="text-white font-bold flex items-center gap-2">
                        Đọc bài viết <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                  
                  <CardHeader className="p-8 pb-4">
                    <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">
                      <span className="flex items-center gap-1.5"><Calendar className="h-3 w-3" /> {formatDate(post.published_at)}</span>
                      <span className="flex items-center gap-1.5"><User className="h-3 w-3" /> {post.author?.full_name || 'Admin'}</span>
                    </div>
                    <CardTitle className="text-2xl font-black leading-tight group-hover:text-primary transition-colors line-clamp-2">
                      {post.title}
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent className="p-8 pt-0 flex-1 flex flex-col justify-between">
                    <p className="text-muted-foreground line-clamp-3 mb-6 font-medium leading-relaxed">
                      {post.excerpt || 'Bài viết thú vị đang chờ bạn khám phá...'}
                    </p>
                    <div className="pt-6 border-t border-border/50 flex items-center justify-between">
                      <span className="text-primary font-black text-sm uppercase tracking-tighter">Xem chi tiết</span>
                      <div className="h-10 w-10 rounded-full bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-background rounded-[3rem] border border-dashed flex flex-col items-center">
            <BookOpen className="h-16 w-16 text-muted-foreground mb-4 opacity-20" />
            <h3 className="text-2xl font-black mb-2">Blog hiện đang trống</h3>
            <p className="text-muted-foreground">Hãy quay lại sau để cập nhật những bài viết mới nhất nhé!</p>
          </div>
        )}
      </div>
    </div>
  )
}
