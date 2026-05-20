"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import Autoplay from "embla-carousel-autoplay";
import { ArrowRight, ShoppingCart } from "lucide-react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Book } from "@/types";

interface HeroCarouselProps {
  books: Book[];
}

export function HeroCarousel({ books }: HeroCarouselProps) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);

  // Khởi tạo plugin ngay trong component để đảm bảo nó được React handle đúng
  const plugin = React.useMemo(
    () => Autoplay({ delay: 3000, stopOnInteraction: false }),
    []
  );

  React.useEffect(() => {
    if (!api) {
      return;
    }

    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  if (!books || books.length === 0) {
    return null;
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  return (
    <div className="relative w-full overflow-hidden bg-transparent text-foreground rounded-[2.5rem] border border-border/40 shadow-soft">
      <Carousel
        setApi={setApi}
        plugins={[plugin]}
        className="w-full"
        opts={{
          loop: true,
        }}
      >
        <CarouselContent className="bg-transparent">
          {books.map((book, index) => (
            <CarouselItem key={book.id} className="bg-transparent">
              <div className="relative flex flex-col md:flex-row items-center h-[550px] md:h-[650px] w-full bg-transparent">
                {/* Text Section (45%) */}
                <div className="absolute md:relative z-10 flex flex-col justify-center w-full md:w-[45%] h-full p-10 md:p-16 lg:p-24 bg-background/70 md:bg-transparent backdrop-blur-xl md:backdrop-blur-none">
                  <AnimatePresence mode="wait">
                    {current === index && (
                      <motion.div
                        key={book.id}
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 30 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="flex flex-col gap-6"
                      >
                        <div className="flex gap-2">
                          {index === 0 && (
                            <Badge className="bg-primary/10 text-primary hover:bg-primary/20 font-black border-none px-4 py-1.5 rounded-full tracking-widest text-[10px]">
                              XU THẾ MỚI
                            </Badge>
                          )}
                          {index === 1 && (
                            <Badge className="bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 font-black border-none px-4 py-1.5 rounded-full tracking-widest text-[10px]">
                              ƯU ĐÃI ĐẶC BIỆT
                            </Badge>
                          )}
                        </div>
                        
                        <h2 className="text-4xl md:text-6xl font-heading leading-[1.1] tracking-tight text-balance">
                          {book.title}
                        </h2>
                        
                        <p className="text-muted-foreground font-bold text-lg italic">
                          Tác phẩm của <span className="text-primary not-italic">{book.author}</span>
                        </p>
                        
                        <p className="text-foreground/70 line-clamp-3 max-w-lg font-medium leading-relaxed">
                          {book.description || "Một tác phẩm tuyệt vời mang đậm dấu ấn nghệ thuật, hứa hẹn sẽ mang đến cho bạn những góc nhìn mới lạ và sâu sắc về cuộc sống."}
                        </p>
                        
                        <div className="text-4xl font-black text-primary tracking-tighter">
                          {formatPrice(book.price)}
                        </div>

                        <div className="flex flex-wrap gap-4 mt-4">
                          <Button asChild size="lg" className="rounded-full px-10 font-black shadow-deep hover-lift">
                            <Link href={`/books/${book.id}`}>
                              KHÁM PHÁ NGAY
                              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                          </Button>
                          <Button size="lg" variant="ghost" className="rounded-full px-8 font-bold border border-primary/10">
                            <ShoppingCart className="mr-2 h-5 w-5" />
                            THÊM VÀO GIỎ
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Image Section (55%) */}
                <div className="absolute top-0 left-0 md:relative w-full md:w-[55%] h-full overflow-hidden bg-primary/5">
                  <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-transparent z-10 hidden md:block" />
                  <AnimatePresence mode="wait">
                    {current === index && (
                      <motion.div
                        key={`img-${book.id}`}
                        initial={{ scale: 1.15, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 1.1, opacity: 0 }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="w-full h-full"
                      >
                        <Image
                          src={book.cover_image_url || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=800&auto=format&fit=crop'}
                          alt={book.title}
                          fill
                          className="object-cover object-center md:object-contain md:p-16 lg:p-24 drop-shadow-2xl"
                          priority={index === 0}
                          sizes="(max-width: 768px) 100vw, 55vw"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="hidden md:block">
          <CarouselPrevious className="left-4 bg-background/80 border-border text-foreground hover:bg-primary hover:text-primary-foreground" />
          <CarouselNext className="right-4 bg-background/80 border-border text-foreground hover:bg-primary hover:text-primary-foreground" />
        </div>
      </Carousel>
      
      {/* Carousel Dots Indicators */}
      <div className="absolute bottom-6 left-0 right-0 z-20 flex justify-center gap-2">
        {books.map((_, index) => (
          <button
            key={index}
            onClick={() => api?.scrollTo(index)}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              current === index 
                ? "bg-primary w-8" 
                : "bg-primary/20 hover:bg-primary/40"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
