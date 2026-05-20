import { createClient } from '@/lib/supabase/server'
import { Book, Category } from '@/types'
import { BookCard } from '@/components/books/BookCard'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, FilterX, BookOpen, Star } from 'lucide-react'
import Link from 'next/link'
import { getWishlistIds } from '@/lib/actions/wishlist'

export const revalidate = 60 // Revalidate every minute

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; minPrice?: string; maxPrice?: string; rating?: string }>
}) {
  const { q, category, minPrice, maxPrice, rating } = await searchParams
  const supabase = await createClient()

  // Fetch wishlist IDs for the current user
  const wishlistIds = await getWishlistIds()

  // Fetch categories for sidebar
  const { data: categoriesData } = await supabase.from('categories').select('*').order('name')
  const categories: Category[] = categoriesData || []

  // Fetch books based on query
  let dbQuery = supabase
    .from('books')
    .select('*, categories!inner(slug)')

  if (q) {
    dbQuery = dbQuery.or(`title.ilike.%${q}%,author.ilike.%${q}%,search_title_unaccented.ilike.%${q}%,search_author_unaccented.ilike.%${q}%`)
  }
  
  if (category) {
    dbQuery = dbQuery.eq('categories.slug', category)
  }

  if (minPrice) {
    dbQuery = dbQuery.gte('price', Number(minPrice))
  }

  if (maxPrice) {
    dbQuery = dbQuery.lte('price', Number(maxPrice))
  }

  if (rating) {
    dbQuery = dbQuery.gte('average_rating', Number(rating))
  }

  const { data: booksData, error } = await dbQuery.order('created_at', { ascending: false })
  const books: Book[] = booksData || []

  const buildUrl = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (category) params.set('category', category)
    if (minPrice) params.set('minPrice', minPrice)
    if (maxPrice) params.set('maxPrice', maxPrice)
    if (rating) params.set('rating', rating)

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null) {
        params.delete(key)
      } else {
        params.set(key, value)
      }
    })

    const queryString = params.toString()
    return `/books${queryString ? `?${queryString}` : ''}`
  }

  const hasFilters = q || category || minPrice || maxPrice || rating

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 flex-shrink-0 space-y-8">
          <div>
            <h2 className="font-bold text-lg mb-4">Tìm kiếm</h2>
            <form action="/books" method="GET" className="flex gap-2">
              <Input 
                key={q || "search-input"}
                type="text" 
                name="q" 
                defaultValue={q || ""} 
                placeholder="Tên sách..." 
                className="w-full"
              />
              {category && <input type="hidden" name="category" value={category} />}
              {minPrice && <input type="hidden" name="minPrice" value={minPrice} />}
              {maxPrice && <input type="hidden" name="maxPrice" value={maxPrice} />}
              {rating && <input type="hidden" name="rating" value={rating} />}
              <Button type="submit" size="icon">
                <Search className="h-4 w-4" />
              </Button>
            </form>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">Bộ lọc</h2>
              {hasFilters && (
                <Button asChild variant="ghost" size="sm" className="h-8 px-2 text-xs text-muted-foreground">
                  <Link href="/books">
                    <FilterX className="h-3 w-3 mr-1" />
                    Xóa lọc
                  </Link>
                </Button>
              )}
            </div>

            {/* Danh mục */}
            <div className="mb-6">
              <h3 className="font-semibold text-sm text-muted-foreground mb-3 uppercase tracking-wider">Danh mục</h3>
              <ul className="space-y-1.5">
                <li>
                  <Link 
                    href={buildUrl({ category: null })}
                    className={`block px-3 py-2 rounded-md transition-colors text-sm ${!category ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}
                  >
                    Tất cả sách
                  </Link>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link 
                      href={buildUrl({ category: cat.slug })}
                      className={`block px-3 py-2 rounded-md transition-colors text-sm ${category === cat.slug ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Khoảng giá */}
            <div className="mb-6">
              <h3 className="font-semibold text-sm text-muted-foreground mb-3 uppercase tracking-wider">Khoảng giá</h3>
              <ul className="space-y-1.5">
                <li>
                  <Link 
                    href={buildUrl({ minPrice: null, maxPrice: null })}
                    className={`block px-3 py-2 rounded-md transition-colors text-sm ${!minPrice && !maxPrice ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}
                  >
                    Tất cả giá
                  </Link>
                </li>
                <li>
                  <Link 
                    href={buildUrl({ minPrice: null, maxPrice: '50000' })}
                    className={`block px-3 py-2 rounded-md transition-colors text-sm ${maxPrice === '50000' ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}
                  >
                    Dưới 50.000đ
                  </Link>
                </li>
                <li>
                  <Link 
                    href={buildUrl({ minPrice: '50000', maxPrice: '150000' })}
                    className={`block px-3 py-2 rounded-md transition-colors text-sm ${minPrice === '50000' && maxPrice === '150000' ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}
                  >
                    50.000đ - 150.000đ
                  </Link>
                </li>
                <li>
                  <Link 
                    href={buildUrl({ minPrice: '150000', maxPrice: '300000' })}
                    className={`block px-3 py-2 rounded-md transition-colors text-sm ${minPrice === '150000' && maxPrice === '300000' ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}
                  >
                    150.000đ - 300.000đ
                  </Link>
                </li>
                <li>
                  <Link 
                    href={buildUrl({ minPrice: '300000', maxPrice: null })}
                    className={`block px-3 py-2 rounded-md transition-colors text-sm ${minPrice === '300000' && !maxPrice ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}
                  >
                    Trên 300.000đ
                  </Link>
                </li>
              </ul>
            </div>

            {/* Đánh giá */}
            <div>
              <h3 className="font-semibold text-sm text-muted-foreground mb-3 uppercase tracking-wider">Đánh giá</h3>
              <ul className="space-y-1.5">
                <li>
                  <Link 
                    href={buildUrl({ rating: null })}
                    className={`block px-3 py-2 rounded-md transition-colors text-sm ${!rating ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}
                  >
                    Tất cả đánh giá
                  </Link>
                </li>
                {[5, 4, 3].map((star) => (
                  <li key={star}>
                    <Link 
                      href={buildUrl({ rating: star.toString() })}
                      className={`flex items-center px-3 py-2 rounded-md transition-colors text-sm ${rating === star.toString() ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}
                    >
                      <div className="flex mr-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-3 w-3 ${i < star ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/30'}`} 
                          />
                        ))}
                      </div>
                      {star < 5 && <span>trở lên</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-3xl font-bold">
              {q ? `Kết quả cho "${q}"` : category ? `Sách theo danh mục` : 'Tất cả sách'}
            </h1>
            <p className="text-muted-foreground">Hiển thị {books.length} kết quả</p>
          </div>

          {error ? (
             <div className="text-center py-12 text-red-500 bg-red-50 rounded-lg">
               <p>Đã xảy ra lỗi khi tải danh sách sách. Vui lòng thử lại sau.</p>
               <p className="text-sm mt-2">{error.message}</p>
             </div>
          ) : books.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
              {books.map((book) => (
                <BookCard 
                  key={book.id} 
                  book={book} 
                  isWishlistedInitial={wishlistIds.includes(book.id)} 
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-muted/30 rounded-lg border border-dashed flex flex-col items-center">
              <BookOpen className="h-16 w-16 text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-xl font-medium mb-2">Không tìm thấy sách nào</h3>
              <p className="text-muted-foreground mb-6 max-w-md">
                Rất tiếc, chúng tôi không tìm thấy quyển sách nào phù hợp với tiêu chí lọc của bạn.
              </p>
              <Button asChild>
                <Link href="/books">
                  Xóa tất cả bộ lọc
                </Link>
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}