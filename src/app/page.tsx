import { createClient } from '@/lib/supabase/server'
import { Book } from '@/types'
import { BookCard } from '@/components/books/BookCard'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowRight, BookOpen, Zap, ShoppingCart } from 'lucide-react'
import { HeroCarousel } from '@/components/common/HeroCarousel'
import { getLatestBooks } from '@/lib/actions/book'
import { getWishlistIds } from '@/lib/actions/wishlist'
import { CountdownTimer } from '@/components/common/CountdownTimer'

export const revalidate = 3600 // Revalidate the page every hour

export default async function Home() {
  const supabase = await createClient()

  // Fetch wishlist IDs for the current user
  const wishlistIds = await getWishlistIds()

  // Fetch latest books for Carousel (limit 5)
  const carouselBooks = await getLatestBooks()

  // Fetch active flash sale campaign
  const now = new Date().toISOString()
  const { data: activeCampaign } = await supabase
    .from('campaigns')
    .select('*, campaign_books(book_id)')
    .eq('is_active', true)
    .lte('start_at', now)
    .gte('end_at', now)
    .single()

  let flashSaleBooks: Book[] = []
  if (activeCampaign) {
    const bookIds = activeCampaign.campaign_books.map((cb: any) => cb.book_id)
    const { data: flashBooks } = await supabase
      .from('books')
      .select('*')
      .in('id', bookIds)
    flashSaleBooks = flashBooks || []
  }

  // Fetch latest books
  const { data: latestBooks, error } = await supabase
    .from('books')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(8)

  const books: Book[] = latestBooks || []

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="py-8 md:py-12 container mx-auto px-4">
        {carouselBooks.length > 0 && <HeroCarousel books={carouselBooks} />}
      </section>

      {/* Flash Sale Section */}
      {activeCampaign && flashSaleBooks.length > 0 && (
        <section className="py-16 md:py-24 bg-rose-50/50 dark:bg-rose-950/10 border-y border-rose-100 dark:border-rose-900/20 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-8">
              <div className="flex items-center gap-5">
                <div className="bg-rose-500 p-4 rounded-[2rem] shadow-2xl shadow-rose-500/30 animate-pulse">
                  <Zap className="h-8 w-8 text-white fill-white" />
                </div>
                <div>
                  <h2 className="text-4xl md:text-5xl font-heading tracking-tight text-rose-600">Flash Sale</h2>
                  <p className="text-muted-foreground font-bold italic opacity-70">{activeCampaign.title}</p>
                </div>
              </div>

              <div className="flex items-center gap-5 glass p-5 rounded-[2.5rem] border-rose-200/50 shadow-deep">
                <span className="text-xs font-black uppercase tracking-widest text-rose-500">Kết thúc sau</span>
                <div className="h-8 w-[1px] bg-rose-200 mx-1" />
                <CountdownTimer endDate={activeCampaign.end_at} />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
              {flashSaleBooks.map((book) => (
                <div key={book.id} className="relative group">
                  <div className="absolute -top-3 -right-3 z-30 bg-rose-600 text-white font-black px-4 py-2 rounded-2xl text-sm shadow-2xl rotate-12 group-hover:rotate-0 transition-transform duration-500 border-2 border-white">
                    -{activeCampaign.discount_percent}%
                  </div>
                  <BookCard 
                    book={{
                      ...book,
                      price: book.price * (1 - activeCampaign.discount_percent / 100)
                    }} 
                    isWishlistedInitial={wishlistIds.includes(book.id)}
                  />
                  <div className="mt-3 text-center">
                    <span className="text-sm line-through text-muted-foreground font-bold opacity-50">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(book.price)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Books Section */}
      <section className="py-20 md:py-32 container mx-auto px-4">
        <div className="flex items-end justify-between mb-16">
          <div className="space-y-3">
            <Badge variant="outline" className="px-4 py-1 rounded-full border-primary/20 text-primary bg-primary/5 font-black tracking-widest text-[10px] uppercase">
              Bộ sưu tập mới
            </Badge>
            <h2 className="text-4xl md:text-6xl font-heading tracking-tight">Sách mới nổi bật</h2>
            <p className="text-muted-foreground text-lg max-w-xl">Khám phá những tri thức mới nhất vừa được cập nhật tại thư viện của chúng tôi.</p>
          </div>
          <Button asChild variant="ghost" className="hidden md:flex rounded-full px-8 hover:bg-primary/5 hover:text-primary transition-all font-bold">
            <Link href="/books">
              Xem tất cả <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {error ? (
          <div className="text-center py-12 text-red-500">
            <p>Đã xảy ra lỗi khi tải danh sách sách.</p>
          </div>
        ) : books.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {books.map((book) => (
              <BookCard 
                key={book.id} 
                book={book} 
                isWishlistedInitial={wishlistIds.includes(book.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 glass rounded-[3rem] border border-dashed flex flex-col items-center">
            <div className="bg-muted/50 p-6 rounded-full mb-6">
              <BookOpen className="h-12 w-12 text-muted-foreground opacity-30" />
            </div>
            <h3 className="text-2xl font-heading mb-2">Chưa có sách nào</h3>
            <p className="text-muted-foreground max-w-sm">Danh mục sách hiện đang trống. Hãy quay lại sau để cập nhật những đầu sách mới nhất!</p>
          </div>
        )}
        
        <div className="mt-12 text-center md:hidden">
          <Button asChild variant="outline" className="w-full rounded-full py-6 font-bold">
            <Link href="/books">
              Xem tất cả sách
            </Link>
          </Button>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-24 bg-primary/5 border-y border-primary/10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_50%,rgba(var(--primary),0.03),transparent_70%)]" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                icon: <BookOpen className="h-6 w-6" />,
                title: "Hàng ngàn tựa sách",
                desc: "Đa dạng thể loại từ văn học, kinh tế, đến kỹ năng sống và thiếu nhi được tuyển chọn kỹ lưỡng."
              },
              {
                icon: <ShoppingCart className="h-6 w-6" />,
                title: "Mua sắm dễ dàng",
                desc: "Giao diện thân thiện, thêm vào giỏ hàng và thanh toán tiện lợi, bảo mật tuyệt đối thông tin."
              },
              {
                icon: <Zap className="h-6 w-6" />,
                title: "Giao hàng thần tốc",
                desc: "Hỗ trợ giao hàng nhanh đến mọi miền đất nước với quy trình đóng gói cẩn thận, chuyên nghiệp."
              }
            ].map((feature, i) => (
              <div key={i} className="flex flex-col items-center text-center group">
                <div className="h-16 w-16 rounded-[2rem] bg-background shadow-soft flex items-center justify-center text-primary mb-8 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 group-hover:shadow-deep group-hover:text-primary-foreground group-hover:bg-primary">
                  {feature.icon}
                </div>
                <h3 className="font-heading text-2xl mb-4">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed px-4">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}