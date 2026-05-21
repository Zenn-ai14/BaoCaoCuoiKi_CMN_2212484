'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { createAdminVoucher } from '@/lib/actions/voucher'

export default function NewVoucherPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [type, setType] = useState('percent')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    formData.set('type', type)

    const result = await createAdminVoucher(formData)

    if (result.success) {
      toast.success('Đã tạo mã giảm giá thành công')
      router.push('/admin/vouchers')
      router.refresh()
    } else {
      toast.error(result.error || 'Đã có lỗi xảy ra')
      setLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8 flex items-center gap-4">
        <Link href="/admin/vouchers">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Tạo Mã Giảm Giá Mới</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin mã giảm giá (Dành cho tất cả mọi người)</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="code">Mã (Code)</Label>
              <Input id="code" name="code" placeholder="Vd: SUMMER2026, FREESHIP..." required />
            </div>

            <div className="space-y-2">
              <Label>Loại mã giảm giá</Label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="type_radio" value="percent" checked={type === 'percent'} onChange={() => setType('percent')} />
                  Giảm phần trăm (%)
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="type_radio" value="amount" checked={type === 'amount'} onChange={() => setType('amount')} />
                  Giảm số tiền cố định
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="type_radio" value="freeship" checked={type === 'freeship'} onChange={() => setType('freeship')} />
                  Freeship
                </label>
              </div>
            </div>

            {type !== 'freeship' && (
              <div className="space-y-2">
                <Label htmlFor="value">{type === 'percent' ? 'Phần trăm giảm (1-100)' : 'Số tiền giảm (VNĐ)'}</Label>
                <Input 
                  id="value" 
                  name="value" 
                  type="number" 
                  min={type === 'percent' ? 1 : 1000} 
                  max={type === 'percent' ? 100 : undefined} 
                  required={type !== 'freeship'} 
                />
              </div>
            )}

            {type === 'percent' && (
              <div className="space-y-2">
                <Label htmlFor="maxDiscountAmount">Giảm tối đa (VNĐ) - Tùy chọn</Label>
                <Input 
                  id="maxDiscountAmount" 
                  name="maxDiscountAmount" 
                  type="number" 
                  min="0" 
                  placeholder="Để trống nếu không giới hạn"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="minOrderValue">Giá trị đơn hàng tối thiểu (VNĐ)</Label>
              <Input id="minOrderValue" name="minOrderValue" type="number" min="0" defaultValue="0" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxUses">Số lượt sử dụng tối đa</Label>
              <Input id="maxUses" name="maxUses" type="number" min="1" defaultValue="100" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expiresAt">Hạn sử dụng (Không bắt buộc)</Label>
              <Input id="expiresAt" name="expiresAt" type="datetime-local" />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Đang tạo...' : 'Tạo mã giảm giá'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
