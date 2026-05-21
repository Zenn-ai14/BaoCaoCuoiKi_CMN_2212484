import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { deleteVoucher } from '@/lib/actions/voucher'
import { DeleteButton } from '@/components/admin/DeleteButton'
import { Badge } from '@/components/ui/badge'

export const revalidate = 0

export default async function AdminVouchersPage() {
  const supabase = await createClient()

  const { data: vouchersData, error } = await supabase
    .from('vouchers')
    .select('*')
    .order('created_at', { ascending: false })

  const vouchers = vouchersData || []

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Quản lý Mã Giảm Giá</h1>
        <Link href="/admin/vouchers/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Tạo mã mới
          </Button>
        </Link>
      </div>

      {error ? (
        <div className="text-red-500 bg-red-50 p-4 rounded-lg">Lỗi tải danh sách mã giảm giá.</div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Danh sách mã ({vouchers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground bg-muted/50 border-b">
                  <tr>
                    <th className="px-4 py-3 font-medium">Mã</th>
                    <th className="px-4 py-3 font-medium">Loại</th>
                    <th className="px-4 py-3 font-medium">Giá trị</th>
                    <th className="px-4 py-3 font-medium">Đơn tối thiểu</th>
                    <th className="px-4 py-3 font-medium">Lượt dùng</th>
                    <th className="px-4 py-3 font-medium">Hạn sử dụng</th>
                    <th className="px-4 py-3 font-medium">Trạng thái</th>
                    <th className="px-4 py-3 font-medium text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {vouchers.map((voucher) => (
                    <tr key={voucher.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-3 font-bold">{voucher.code}</td>
                      <td className="px-4 py-3">
                        {voucher.is_freeship ? (
                          <Badge variant="secondary">Freeship</Badge>
                        ) : voucher.discount_percent ? (
                          <Badge>Giảm phần trăm</Badge>
                        ) : (
                          <Badge variant="outline">Giảm số tiền</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-primary">
                        {voucher.is_freeship
                          ? 'Miễn phí vận chuyển'
                          : voucher.discount_percent
                          ? (
                            <span>
                              {voucher.discount_percent}% 
                              {voucher.max_discount_amount ? <span className="text-xs text-muted-foreground block font-normal">(Tối đa: {formatPrice(voucher.max_discount_amount)})</span> : ''}
                            </span>
                          )
                          : voucher.discount_amount
                          ? formatPrice(voucher.discount_amount)
                          : '0'}
                      </td>
                      <td className="px-4 py-3">{formatPrice(voucher.min_order_value || 0)}</td>
                      <td className="px-4 py-3">
                        {voucher.user_id ? 'Dành riêng' : `${voucher.used_count || 0} / ${voucher.max_uses || 1}`}
                      </td>
                      <td className="px-4 py-3">
                        {voucher.expires_at ? new Date(voucher.expires_at).toLocaleDateString('vi-VN') : 'Không giới hạn'}
                      </td>
                      <td className="px-4 py-3">
                        {voucher.user_id && voucher.is_used ? (
                          <Badge variant="destructive">Đã dùng</Badge>
                        ) : !voucher.user_id && voucher.max_uses && (voucher.used_count || 0) >= voucher.max_uses ? (
                          <Badge variant="destructive">Hết lượt</Badge>
                        ) : voucher.expires_at && new Date(voucher.expires_at) < new Date() ? (
                          <Badge variant="destructive">Hết hạn</Badge>
                        ) : (
                          <Badge variant="default" className="bg-green-500">Hoạt động</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <DeleteButton action={deleteVoucher.bind(null, voucher.id)} />
                      </td>
                    </tr>
                  ))}
                  {vouchers.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                        Chưa có mã giảm giá nào.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
