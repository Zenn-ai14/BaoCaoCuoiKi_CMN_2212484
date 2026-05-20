'use client'

import { Book } from '@/types'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCartStore } from '@/lib/store/cart'
import { toast } from 'sonner'
import Link from 'next/link'
import { ShoppingCart, Heart, Star } from 'lucide-react'
import { toggleWishlist } from '@/lib/actions/wishlist'
import { useTransition, useState } from 'react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

// Correcting the imports
import NextImage from 'next/image'

interface BookCardProps {
  book: Book
  isWishlistedInitial?: boolean
}

export function BookCard({ book, isWishlistedInitial = false }: BookCardProps) {
  const addItem = useCartStore((state) => state.addItem)
  const [isPending, startTransition] = useTransition()
  const [isWishlisted, setIsWishlisted] = useState(isWishlistedInitial)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem({
      id: book.id,
      title: book.title,
      price: book.price,
      cover_image_url: book.cover_image_url,
    })
    toast.success('Đã thêm vào giỏ hàng', {
      description: `${book.title} đã được thêm vào giỏ hàng của bạn.`,
    })
  }

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    startTransition(async () => {
      // Optimistic update
      const previousState = isWishlisted
      setIsWishlisted(!previousState)
      
      const result = await toggleWishlist(book.id)
      
      if (result.error) {
        toast.error(result.error)
        setIsWishlisted(previousState) // Revert on error
      } else {
        if (result.action === 'added') {
          toast.success('Đã thêm vào yêu thích')
        } else {
          toast.success('Đã xóa khỏi yêu thích')
        }
      }
    })
  }

  // Fallback image if cover_image_url is not provided
  const imageUrl = book.cover_image_url || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=800&auto=format&fit=crop'

  return (
    <Card className="flex flex-col h-full overflow-hidden border-border/40 rounded-2xl group bg-card relative hover-lift">
      {/* Wishlist Button */}
      <button 
        onClick={handleWishlist}
        disabled={isPending}
        className={cn(
          "absolute top-3 right-3 z-20 p-2.5 rounded-full backdrop-blur-md transition-all duration-300 shadow-lg",
          isWishlisted 
            ? "bg-rose-500 text-white scale-110" 
            : "bg-white/90 text-zinc-400 hover:text-rose-500 hover:bg-white opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0"
        )}
      >
        <Heart className={cn("h-4 w-4 transition-transform", isWishlisted && "fill-current")} />
      </button>

      <Link href={`/books/${book.id}`} className="block relative aspect-[3/4] overflow-hidden bg-muted/20">
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={`Bìa sách ${book.title}`}
          className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 border-0 group-hover:border-[8px] border-white/10 transition-all duration-500 z-20 pointer-events-none" />
        
        {/* Quick Add Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 z-30 hidden md:block">
          <Button 
            onClick={handleAddToCart} 
            size="sm"
            className="w-full glass border-none text-primary hover:bg-primary hover:text-primary-foreground font-black shadow-xl"
            disabled={book.stock_quantity <= 0}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            THÊM NHANH
          </Button>
        </div>
      </Link>
      <CardHeader className="p-4 flex-none space-y-2">
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest px-1.5 py-0 border-primary/20 text-primary bg-primary/5">
            Bestseller
          </Badge>
          <div className="flex items-center gap-1 text-amber-500">
            <Star className="h-3 w-3 fill-current" />
            <span className="text-[10px] font-bold">{book.average_rating || 5.0}</span>
          </div>
        </div>
        <Link href={`/books/${book.id}`}>
          <h3 className="font-heading text-xl leading-snug line-clamp-1 group-hover:text-primary transition-colors duration-300" title={book.title}>
            {book.title}
          </h3>
        </Link>
        <p className="text-xs font-medium text-muted-foreground line-clamp-1">
          tác giả <span className="text-foreground/70 italic font-semibold">{book.author}</span>
        </p>
      </CardHeader>
      <CardContent className="px-4 pb-5 pt-0 mt-auto">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <p className="font-black text-2xl text-primary tracking-tighter">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(book.price)}
            </p>
          </div>
          <div className="md:hidden">
            <Button 
              onClick={handleAddToCart} 
              size="icon-sm"
              variant="secondary"
              className="rounded-full shadow-md"
              disabled={book.stock_quantity <= 0}
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
  }