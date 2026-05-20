"use client"

import * as React from "react"
import { BookCard } from "@/components/books/BookCard"
import { getUserReadingLists } from "@/lib/actions/reading-list"
import { BookOpen, Bookmark, CheckCircle, Clock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function ReadingListTab() {
  const [data, setData] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function loadData() {
      const lists = await getUserReadingLists()
      setData(lists)
      setLoading(false)
    }
    loadData()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary mb-4"></div>
        <p className="text-muted-foreground">Đang tải kệ sách...</p>
      </div>
    )
  }

  const wantToRead = data.filter(item => item.status === 'want_to_read')
  const reading = data.filter(item => item.status === 'reading')
  const read = data.filter(item => item.status === 'read')

  if (data.length === 0) {
    return (
      <div className="text-center py-20 bg-muted/30 rounded-[2.5rem] border border-dashed flex flex-col items-center">
        <Bookmark className="h-16 w-16 text-muted-foreground mb-4 opacity-20" />
        <h3 className="text-xl font-bold mb-2">Kệ sách đang trống</h3>
        <p className="text-muted-foreground max-w-xs mx-auto">
          Bạn chưa thêm cuốn sách nào vào kệ. Hãy khám phá và lưu lại những cuốn sách hay nhé!
        </p>
      </div>
    )
  }

  const ListGrid = ({ items }: { items: any[] }) => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
      {items.map((item) => (
        <BookCard 
          key={item.books.id} 
          book={item.books} 
          isWishlistedInitial={false} // This will be handled by the BookCard internally if we update it, or we can just pass false
        />
      ))}
    </div>
  )

  return (
    <Tabs defaultValue="all" className="w-full">
      <TabsList className="bg-muted/50 p-1 rounded-2xl mb-8 w-full md:w-auto overflow-x-auto justify-start h-auto">
        <TabsTrigger value="all" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm">
          Tất cả ({data.length})
        </TabsTrigger>
        <TabsTrigger value="want_to_read" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-500" /> Muốn đọc ({wantToRead.length})
        </TabsTrigger>
        <TabsTrigger value="reading" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-500" /> Đang đọc ({reading.length})
        </TabsTrigger>
        <TabsTrigger value="read" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-500" /> Đã đọc ({read.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="all" className="mt-0">
        <ListGrid items={data} />
      </TabsContent>
      <TabsContent value="want_to_read" className="mt-0">
        <ListGrid items={wantToRead} />
      </TabsContent>
      <TabsContent value="reading" className="mt-0">
        <ListGrid items={reading} />
      </TabsContent>
      <TabsContent value="read" className="mt-0">
        <ListGrid items={read} />
      </TabsContent>
    </Tabs>
  )
}
