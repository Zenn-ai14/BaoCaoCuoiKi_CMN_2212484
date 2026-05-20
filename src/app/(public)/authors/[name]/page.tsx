import { createClient } from '@/lib/supabase/server'
import { BookCard } from '@/components/books/BookCard'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getWishlistIds } from '@/lib/actions/wishlist'
import { User, BookOpen } from 'lucide-react'

export default async function AuthorProfilePage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const decodedName = decodeURIComponent(name)
  const supabase = await createClient()

  // Thử lấy thông tin tác giả từ bảng author_profiles (nếu có)
  const { data: authorProfile } = await supabase
    .from('author_profiles')
    .select('*')
    .or(`name.eq."${decodedName}",slug.eq."${name}"`)
    .maybeSingle()

  // Lấy danh sách sách của tác giả này
  const authorNameQuery = authorProfile ? authorProfile.name : decodedName
  const { data: booksData } = await supabase
    .from('books')
    .select('*, categories!inner(slug)')
    .eq('author', authorNameQuery)
    .order('created_at', { ascending: false })

  const books = booksData || []
  
  if (books.length === 0 && !authorProfile) {
    notFound() // Không có sách và không có profile thì 404
  }

  // Fetch wishlist IDs
  const wishlistIds = await getWishlistIds()

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-5xl">
      <div className="mb-8">
        <Link href="/books" className="text-sm text-muted-foreground hover:text-foreground font-bold">
          &larr; Khám phá thêm sách
        </Link>
      </div>

      <div className="bg-card border rounded-2xl p-8 mb-12 flex flex-col md:flex-row gap-8 items-center md:items-start shadow-sm">
        <div className="h-32 w-32 md:h-48 md:w-48 bg-muted rounded-full flex-shrink-0 overflow-hidden border-4 border-background shadow-lg">
          {authorProfile?.image_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={authorProfile.image_url} alt={authorNameQuery} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
              <User className="h-16 w-16 md:h-24 md:w-24" />
            </div>
          )}
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl md:text-5xl font-black mb-4">{authorNameQuery}</h1>
          <div className="prose prose-sm md:prose-base text-muted-foreground max-w-none">
            {authorProfile?.biography ? (
              <p>{authorProfile.biography}</p>
            ) : (
              <p>
                Đây là trang tổng hợp các tác phẩm của tác giả <strong>{authorNameQuery}</strong>.
                Hiện tại chưa có thông tin tiểu sử chi tiết cho tác giả này.
              </p>
            )}
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-6 border-b pb-4">
          Các tác phẩm ({books.length})
        </h2>
        
        {books.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book) => (
              <BookCard 
                key={book.id} 
                book={book as any} 
                isWishlistedInitial={wishlistIds.includes(book.id)} 
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-muted/30 rounded-lg border border-dashed flex flex-col items-center">
            <BookOpen className="h-16 w-16 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-xl font-medium mb-2">Chưa có tác phẩm</h3>
            <p className="text-muted-foreground">
              Tác giả này hiện chưa có tác phẩm nào được xuất bản trên hệ thống.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
