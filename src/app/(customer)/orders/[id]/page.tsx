import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Package, Clock, MapPin, Truck, CheckCircle2, ChevronLeft } from 'lucide-react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'

const statusMap: Record<string, { label: string, color: string, icon: any, step: number }> = {
  pending: { label: 'Chờ xử lý', color: 'bg-amber-500', icon: Clock, step: 0 },
  processing: { label: 'Đang chuẩn bị', color: 'bg-blue-500', icon: Package, step: 1 },
  shipped: { label: 'Đang giao', color: 'bg-purple-500', icon: Truck, step: 2 },
  delivered: { label: 'Đã giao', color: 'bg-emerald-500', icon: CheckCircle2, step: 3 },
  cancelled: { label: 'Đã hủy', color: 'bg-rose-500', icon: CheckCircle2, step: -1 },
}

const steps = [
  { key: 'pending', label: 'Đặt hàng' },
  { key: 'processing', label: 'Chuẩn bị' },
  { key: 'shipped', label: 'Giao hàng' },
  { key: 'delivered', label: 'Thành công' },
]

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: order, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        id,
        quantity,
        price_at_time,
        books (
          id,
          title,
          cover_image_url
        )
      )
    `)
    .eq('id', id)
    .single()

  if (error || !order) {
    notFound()
  }

  const currentStatus = statusMap[order.status] || { label: order.status, color: 'bg-muted', icon: Package, step: 0 }
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(new Date(dateString))
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8">
        <Link href="/orders" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
          <ChevronLeft className="h-4 w-4" /> Quay lại danh sách đơn hàng
        </Link>
      </div>

      <div className="space-y-8">
        {/* Order Info Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-8">
          <div>
            <h1 className="text-3xl font-black tracking-tight">Chi tiết đơn hàng <span className="text-primary">#{id.split('-')[0].toUpperCase()}</span></h1>
            <p className="text-muted-foreground font-medium mt-1">Ngày đặt: {formatDate(order.created_at)}</p>
          </div>
          <Badge className={cn("px-4 py-2 rounded-full font-black text-white border-none shadow-lg", currentStatus.color)}>
            {currentStatus.label.toUpperCase()}
          </Badge>
        </div>

        {/* Status Timeline */}
        {order.status !== 'cancelled' && (
          <Card className="border-none shadow-xl shadow-primary/5 bg-gradient-to-br from-primary/5 to-transparent overflow-hidden">
            <CardHeader>
              <CardTitle className="text-xl font-black">Lộ trình vận chuyển</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 pb-10">
              <div className="relative">
                {/* Connector Line */}
                <div className="absolute top-1/2 left-0 w-full h-1 bg-muted -translate-y-1/2" />
                <div 
                  className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 transition-all duration-1000" 
                  style={{ width: `${(currentStatus.step / (steps.length - 1)) * 100}%` }}
                />

                {/* Steps */}
                <div className="relative flex justify-between">
                  {steps.map((step, index) => {
                    const isActive = index <= currentStatus.step
                    const isCurrent = index === currentStatus.step
                    const StepIcon = statusMap[step.key].icon

                    return (
                      <div key={step.key} className="flex flex-col items-center">
                        <div className={cn(
                          "h-10 w-10 rounded-full flex items-center justify-center z-10 transition-all duration-500",
                          isActive ? "bg-primary text-white scale-110 shadow-lg shadow-primary/30" : "bg-muted text-muted-foreground",
                          isCurrent && "ring-4 ring-primary/20 animate-pulse"
                        )}>
                          <StepIcon className="h-5 w-5" />
                        </div>
                        <span className={cn(
                          "absolute top-14 text-xs font-black uppercase tracking-tighter whitespace-nowrap",
                          isActive ? "text-primary" : "text-muted-foreground"
                        )}>
                          {step.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Order Items */}
        <Card className="rounded-[2rem] border shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="text-xl font-bold">Danh sách sản phẩm</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {order.order_items.map((item: any) => (
                <div key={item.id} className="p-6 flex items-center gap-6">
                  <div className="relative h-20 w-15 bg-muted rounded-xl overflow-hidden shrink-0 shadow-sm">
                    <Image 
                      src={item.books?.cover_image_url || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=800&auto=format&fit=crop'} 
                      alt={item.books?.title} 
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/books/${item.books?.id}`} className="font-black text-lg hover:text-primary transition-colors line-clamp-1 block">
                      {item.books?.title}
                    </Link>
                    <p className="text-sm font-bold text-muted-foreground mt-1">Số lượng: {item.quantity} x {formatPrice(item.price_at_time)}</p>
                  </div>
                  <div className="text-right font-black text-lg">
                    {formatPrice(item.price_at_time * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-6 bg-muted/20 flex justify-between items-center border-t">
              <span className="text-lg font-bold">Tổng cộng</span>
              <span className="text-2xl font-black text-primary">{formatPrice(order.total_amount)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Delivery Info */}
        <div className="grid md:grid-cols-2 gap-8">
          <Card className="rounded-3xl border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" /> Địa chỉ giao hàng
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="font-black text-lg">Khách hàng</p>
              <p className="text-muted-foreground font-medium">Chi tiết địa chỉ: {order.shipping_address || 'Chưa cập nhật'}</p>
            </CardContent>
          </Card>
          
          <Card className="rounded-3xl border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary" /> Phương thức vận chuyển
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-black text-lg">Giao hàng tiết kiệm</p>
              <p className="text-muted-foreground font-medium mt-1">Dự kiến nhận hàng trong 3-5 ngày làm việc.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
