import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, ShoppingCart, User, BookOpen } from 'lucide-react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import NextImage from 'next/image'
import ReviewForm from './ReviewForm'
import AddToCartButton from './AddToCartButton'
import WishlistButton from './WishlistButton'
import ReadSampleButton from './ReadSampleButton'
import { ReadingStatusSelect } from './ReadingStatusSelect'
import { getWishlistIds } from '@/lib/actions/wishlist'
import { getReadingStatus } from '@/lib/actions/reading-list'
import { BookCard } from '@/components/books/BookCard'
import { Book } from '@/types'

export default async function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch wishlist IDs to check if current book is wishlisted
  const wishlistIds = await getWishlistIds()
  const isWishlisted = wishlistIds.includes(id)

  // Lấy trạng thái đọc sách
  const readingStatus = await getReadingStatus(id)

  // Lấy chi tiết sách
  const { data: book, error } = await supabase
    .from('books')
    .select('*, categories(name)')
    .eq('id', id)
    .single()

  if (error || !book) {
    notFound()
  }

  // Lấy danh sách đánh giá
  const { data: reviews } = await supabase
    .from('reviews')
    .select('*, users(full_name, avatar_url)')
    .eq('book_id', id)
    .order('created_at', { ascending: false })

  // Lấy sách cùng thể loại
  const { data: similarBooksData } = await supabase
    .from('books')
    .select('*')
    .eq('category_id', book.category_id)
    .neq('id', id)
    .limit(4)
    
  const similarBooks: Book[] = similarBooksData || []

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'medium',
    }).format(new Date(dateString))
  }

  // Lấy User hiện tại để kiểm tra đã đăng nhập chưa
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="container mx-auto p-4 md:p-12 max-w-6xl">
      <div className="mb-10">
        <Link href="/" className="text-sm text-muted-foreground hover:text-primary font-bold flex items-center gap-2 group transition-colors">
          <span className="group-hover:-translate-x-1 transition-transform">&larr;</span> Quay lại trang chủ
        </Link>
      </div>

      {/* Chi tiết sách */}
      <div className="grid lg:grid-cols-12 gap-12 mb-20 items-start">
        <div className="lg:col-span-5">
          <div className="relative group">
            <div className="absolute inset-0 bg-primary/10 blur-[100px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="bg-muted rounded-[2.5rem] overflow-hidden aspect-[3/4] w-full relative shadow-deep group-hover:scale-[1.02] transition-transform duration-500 border border-white/20">
              {book.cover_image_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={book.cover_image_url} alt={book.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground gap-4">
                  <BookOpen className="h-16 w-16 opacity-20" />
                  <span className="font-bold">Không có ảnh bìa</span>
                </div>
              )}
              <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-[2.5rem]" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-8 flex flex-col">
          <div className="space-y-4">
            {book.categories && (
              <Badge variant="outline" className="px-4 py-1 rounded-full border-primary/20 text-primary bg-primary/5 font-black tracking-widest text-[10px] uppercase">
                {(book as any).categories.name}
              </Badge>
            )}
            <h1 className="text-4xl md:text-6xl font-heading leading-tight tracking-tight">{book.title}</h1>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <User className="h-5 w-5" />
              </div>
              <p className="text-xl text-muted-foreground italic">
                Tác phẩm của{' '}
                <Link href={`/authors/${encodeURIComponent(book.author)}`} className="text-foreground font-heading hover:text-primary transition-colors not-italic border-b-2 border-primary/20">
                  {book.author}
                </Link>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 p-4 glass rounded-3xl w-fit">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-5 w-5 ${star <= Math.round(book.average_rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-zinc-200'}`}
                />
              ))}
            </div>
            <div className="h-4 w-[1px] bg-border" />
            <span className="text-sm font-black tracking-tight">
              {book.average_rating || 5.0} <span className="text-muted-foreground font-bold">/ 5.0</span>
            </span>
            <div className="h-4 w-[1px] bg-border" />
            <span className="text-sm text-muted-foreground font-bold">
              {reviews?.length || 0} đánh giá
            </span>
          </div>

          <div className="text-5xl font-black text-primary tracking-tighter">
            {formatPrice(book.price)}
          </div>

          <div className="prose prose-lg max-w-none text-muted-foreground leading-relaxed">
            <p className="first-letter:text-5xl first-letter:font-heading first-letter:mr-3 first-letter:float-left first-letter:text-primary">
              {book.description || 'Chưa có mô tả cho cuốn sách này.'}
            </p>
          </div>

          <div className="flex items-center gap-4 py-6 border-y border-border/50">
            <div className="flex items-center gap-2">
              <div className={`h-2.5 w-2.5 rounded-full animate-pulse ${book.stock_quantity > 0 ? "bg-emerald-500" : "bg-rose-500"}`} />
              <span className="text-sm font-bold uppercase tracking-wider">
                Tình trạng: <span className={book.stock_quantity > 0 ? "text-emerald-600" : "text-rose-600"}>
                  {book.stock_quantity > 0 ? `Còn hàng (${book.stock_quantity})` : 'Hết hàng'}
                </span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-2">
            <AddToCartButton book={book as any} />
            <div className="flex gap-4 w-full sm:w-auto">
              <WishlistButton bookId={book.id} isWishlistedInitial={isWishlisted} />
              <ReadingStatusSelect bookId={book.id} initialStatus={readingStatus} />
            </div>
            {book.sample_url && <ReadSampleButton sampleUrl={book.sample_url} title={book.title} />}
          </div>
        </div>
      </div>

      {/* Sách cùng thể loại */}
      {similarBooks.length > 0 && (
        <div className="mt-24 mb-24 space-y-12">
          <div className="space-y-3">
            <Badge variant="outline" className="px-4 py-1 rounded-full border-primary/20 text-primary bg-primary/5 font-black tracking-widest text-[10px] uppercase">
              Có thể bạn cũng thích
            </Badge>
            <h2 className="text-4xl font-heading tracking-tight">Sách cùng thể loại</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {similarBooks.map((similarBook) => (
              <BookCard 
                key={similarBook.id} 
                book={similarBook} 
                isWishlistedInitial={wishlistIds.includes(similarBook.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Khu vực đánh giá */}
      <div className="mt-24 space-y-12">
        <h2 className="text-4xl font-heading tracking-tight border-b pb-8">Đánh giá từ độc giả</h2>

        <div className="grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <Card className="rounded-[2rem] shadow-soft border-border/50">
              <CardContent className="pt-8">
                <h3 className="font-heading text-2xl mb-6">Gửi đánh giá</h3>
                {user ? (
                  <ReviewForm bookId={book.id} />
                ) : (
                  <div className="text-center py-10 bg-muted/20 rounded-[1.5rem] border border-dashed">
                    <p className="text-muted-foreground mb-6 font-medium px-4">Đăng nhập để chia sẻ cảm nhận của bạn về cuốn sách này.</p>
                    <Button asChild className="rounded-full px-8 shadow-deep">
                      <Link href={`/login?next=/books/${book.id}`}>
                        Đăng nhập ngay
                      </Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-8 space-y-8">
            {reviews && reviews.length > 0 ? (
              reviews.map((review) => (
                <div key={review.id} className="bg-card p-8 rounded-[2rem] border-border/40 shadow-soft hover:shadow-deep transition-shadow duration-300 relative group">
                  <div className="flex flex-col sm:flex-row justify-between items-start mb-6 gap-4">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                        {review.users?.avatar_url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={review.users.avatar_url} alt="" className="w-full h-full rounded-2xl object-cover" />
                        ) : (
                          <User className="h-7 w-7" />
                        )}
                      </div>
                      <div>
                        <div className="font-heading text-xl">{review.users?.full_name || 'Khách độc giả'}</div>
                        <div className="text-xs text-muted-foreground font-bold uppercase tracking-widest">{formatDate(review.created_at)}</div>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${star <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-200'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="relative">
                    <span className="absolute -top-4 -left-2 text-6xl font-serif text-primary/10 pointer-events-none group-hover:text-primary/20 transition-colors">“</span>
                    <p className="text-muted-foreground text-base leading-relaxed pl-4 whitespace-pre-line italic">
                      {review.comment || "Người dùng này không để lại bình luận."}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 glass rounded-[2.5rem] border border-dashed flex flex-col items-center">
                <div className="bg-muted/50 p-6 rounded-full mb-6">
                  <Star className="h-10 w-10 text-muted-foreground opacity-20" />
                </div>
                <h3 className="text-xl font-heading mb-2">Chưa có đánh giá nào</h3>
                <p className="text-muted-foreground max-w-sm">Hãy là người đầu tiên chia sẻ cảm nhận về cuốn sách tuyệt vời này!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
