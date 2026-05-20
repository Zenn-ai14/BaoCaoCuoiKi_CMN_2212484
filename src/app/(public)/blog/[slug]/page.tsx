import { getPostBySlug } from "@/lib/actions/blog"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Calendar, User, ChevronLeft, Share2 } from "lucide-react"

const Facebook = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
)

const Twitter = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
)
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"

export const revalidate = 3600

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPostBySlug(slug)

  if (!post || (!post.is_published && !post.published_at)) {
    notFound()
  }

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'full',
    }).format(new Date(dateString))
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Post Hero */}
      <div className="relative h-[60vh] md:h-[70vh] w-full">
        <Image 
          src={post.image_url || 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?q=80&w=800&auto=format&fit=crop'} 
          alt={post.title} 
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0">
          <div className="container mx-auto px-4 pb-12">
            <Link 
              href="/blog" 
              className="inline-flex items-center gap-2 text-white/80 hover:text-white font-bold mb-8 transition-colors bg-black/20 backdrop-blur-md px-4 py-2 rounded-full"
            >
              <ChevronLeft className="h-4 w-4" /> Quay lại Blog
            </Link>
            
            <div className="max-w-4xl">
              <Badge className="bg-primary text-white border-none font-bold px-4 py-1 mb-6">REVIEW SÁCH</Badge>
              <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-8 drop-shadow-2xl">
                {post.title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-6 text-white/90 font-bold">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 rounded-full bg-primary/20 border border-white/20 flex items-center justify-center">
                    <User className="h-5 w-5" />
                  </div>
                  <span>{post.author?.full_name || 'Admin BookShop'}</span>
                </div>
                <div className="h-1.5 w-1.5 rounded-full bg-white/30 hidden md:block" />
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-5 w-5 text-primary" />
                  <span>{formatDate(post.published_at)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Post Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          <main className="lg:col-span-8">
            <div className="prose prose-xl prose-zinc dark:prose-invert max-w-none 
              prose-headings:font-black prose-headings:tracking-tight 
              prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:font-medium
              prose-img:rounded-[2rem] prose-img:shadow-2xl
              prose-blockquote:border-l-primary prose-blockquote:bg-primary/5 prose-blockquote:p-8 prose-blockquote:rounded-r-3xl prose-blockquote:italic prose-blockquote:font-bold prose-blockquote:text-zinc-900">
              <p className="text-2xl font-bold text-zinc-900 dark:text-white mb-12 italic border-l-4 border-primary pl-8 py-2">
                {post.excerpt}
              </p>
              
              {/* Content rendering - in real app, use a markdown library or rich text editor */}
              <div className="whitespace-pre-line text-lg">
                {post.content}
              </div>
            </div>

            <Separator className="my-16" />

            {/* Post Footer / Share */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="flex items-center gap-4">
                <span className="font-black text-sm uppercase tracking-widest text-muted-foreground">Chia sẻ:</span>
                <div className="flex gap-2">
                  <Button size="icon" variant="outline" className="rounded-full hover:bg-[#1877F2] hover:text-white transition-colors">
                    <Facebook className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="outline" className="rounded-full hover:bg-[#1DA1F2] hover:text-white transition-colors">
                    <Twitter className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="outline" className="rounded-full">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <Button asChild variant="ghost" className="font-bold text-primary hover:bg-primary/5 group">
                <Link href="/blog" className="flex items-center gap-2">
                  Khám phá các bài viết khác <ChevronLeft className="h-4 w-4 rotate-180 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </div>
          </main>

          {/* Sidebar / Related (Optional) */}
          <aside className="lg:col-span-4 space-y-12">
            <div className="bg-muted/30 rounded-[2rem] p-8 border border-border/50 sticky top-24">
              <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary" /> Đăng ký nhận tin
              </h3>
              <p className="text-muted-foreground font-medium mb-6 text-sm">
                Nhận những bài review sách và ưu đãi độc quyền hàng tuần vào hộp thư của bạn.
              </p>
              <div className="space-y-4">
                <input 
                  type="email" 
                  placeholder="Email của bạn..." 
                  className="w-full h-12 rounded-xl bg-background border-border/50 px-4 font-bold text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                />
                <Button className="w-full h-12 rounded-xl font-black shadow-lg shadow-primary/20">ĐĂNG KÝ NGAY</Button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
