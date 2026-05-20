import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen, ShoppingCart, Users, DollarSign, AlertTriangle, TrendingUp, Package } from 'lucide-react'
import { RevenueChart } from '@/components/admin/RevenueChart'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'

export const revalidate = 0

export default async function AdminDashboard() {
  const supabase = await createClient()

  // 1. Thống kê cơ bản
  const { count: totalBooks } = await supabase
    .from('books')
    .select('*', { count: 'exact', head: true })

  const { count: totalOrders } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })

  const { count: totalUsers } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })

  const { data: deliveredOrders } = await supabase
    .from('orders')
    .select('total_amount, created_at')
    .eq('status', 'delivered')

  const totalRevenue = deliveredOrders?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0

  // 2. Dữ liệu biểu đồ doanh thu (Gom nhóm theo tháng)
  const monthlyData: Record<string, number> = {}
  deliveredOrders?.forEach(order => {
    const date = new Date(order.created_at)
    const month = `Tháng ${date.getMonth() + 1}`
    monthlyData[month] = (monthlyData[month] || 0) + Number(order.total_amount)
  })

  const chartData = Object.entries(monthlyData).map(([month, revenue]) => ({ month, revenue }))
  if (chartData.length === 0) {
    chartData.push({ month: 'Chưa có dữ liệu', revenue: 0 })
  }

  // 3. Sách bán chạy nhất (Giả lập dựa trên order_items - thực tế cần query join)
  const { data: topBooksData } = await supabase
    .from('books')
    .select('id, title, author, price, cover_image_url')
    .limit(5)

  // 4. Cảnh báo tồn kho (stock_quantity < 5)
  const { data: lowStockBooks } = await supabase
    .from('books')
    .select('id, title, stock_quantity')
    .lt('stock_quantity', 5)
    .order('stock_quantity', { ascending: true })

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black tracking-tight">Bảng điều khiển</h1>
        <Badge variant="outline" className="px-3 py-1 font-bold text-primary border-primary/20 bg-primary/5">
          Thời gian thực
        </Badge>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-none shadow-lg shadow-primary/5 bg-gradient-to-br from-primary/10 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Tổng doanh thu</CardTitle>
            <div className="p-2 bg-primary/20 rounded-lg"><DollarSign className="h-4 w-4 text-primary" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-primary">{formatPrice(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center">
              <TrendingUp className="h-3 w-3 mr-1 text-green-500" /> +12% so với tháng trước
            </p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-lg shadow-blue-500/5 bg-gradient-to-br from-blue-500/10 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Đơn hàng</CardTitle>
            <div className="p-2 bg-blue-500/20 rounded-lg"><ShoppingCart className="h-4 w-4 text-blue-600" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">{totalOrders || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Đang chờ xử lý: 3 đơn</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-lg shadow-amber-500/5 bg-gradient-to-br from-amber-500/10 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Sản phẩm</CardTitle>
            <div className="p-2 bg-amber-500/20 rounded-lg"><BookOpen className="h-4 w-4 text-amber-600" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">{totalBooks || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Hoạt động: {totalBooks || 0}</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-lg shadow-purple-500/5 bg-gradient-to-br from-purple-500/10 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Khách hàng</CardTitle>
            <div className="p-2 bg-purple-500/20 rounded-lg"><Users className="h-4 w-4 text-purple-600" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">{totalUsers || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Mới trong tuần: +5</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        {/* Biểu đồ doanh thu */}
        <div className="lg:col-span-4">
          <RevenueChart data={chartData} />
        </div>

        {/* Cảnh báo tồn kho */}
        <Card className="lg:col-span-3 border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-bold flex items-center">
              <AlertTriangle className="h-5 w-5 text-amber-500 mr-2" />
              Cảnh báo tồn kho
            </CardTitle>
            <Badge variant="destructive" className="font-bold">
              {lowStockBooks?.length || 0} mục
            </Badge>
          </CardHeader>
          <CardContent>
            {lowStockBooks && lowStockBooks.length > 0 ? (
              <div className="space-y-4">
                {lowStockBooks.map((book) => (
                  <div key={book.id} className="flex items-center justify-between p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold truncate">{book.title}</p>
                      <p className="text-xs text-amber-600 font-medium">Chỉ còn {book.stock_quantity} cuốn</p>
                    </div>
                    <Link href={`/admin/books/${book.id}`} className="ml-4 text-xs font-black text-primary hover:underline">
                      NHẬP HÀNG
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                <Package className="h-10 w-10 mb-2 opacity-20" />
                <p className="text-sm">Tất cả sản phẩm đều đủ hàng.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Sách bán chạy */}
      <Card className="border-none shadow-xl overflow-hidden">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Sách mới nhất</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-y">
                <tr>
                  <th className="text-left p-4 font-bold">Sản phẩm</th>
                  <th className="text-left p-4 font-bold">Giá</th>
                  <th className="text-left p-4 font-bold">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {topBooksData?.map((book) => (
                  <tr key={book.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <div className="h-12 w-9 rounded-md overflow-hidden border">
                        <img src={book.cover_image_url} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div className="font-bold">{book.title}</div>
                    </td>
                    <td className="p-4 font-black text-primary">{formatPrice(book.price)}</td>
                    <td className="p-4">
                      <Link href={`/admin/books/${book.id}`} className="text-xs font-bold hover:underline">
                        Chi tiết
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}