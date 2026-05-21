'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { CartItem } from '@/types'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { validateVoucher } from './voucher'

export async function createOrder(cartItems: CartItem[], cartTotal: number, voucherCode?: string) {
  const supabase = await createClient()

  // 1. Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { error: 'Bạn cần đăng nhập để đặt hàng' }
  }

  // 2. Validate cart
  if (!cartItems || cartItems.length === 0) {
    return { error: 'Giỏ hàng của bạn đang trống' }
  }

  let finalAmount = cartTotal
  let discountAmount = 0
  let shippingFee = cartTotal > 500000 ? 0 : 30000
  let appliedVoucherId = null

  // 3. Process Voucher if any
  if (voucherCode) {
    const voucherResult = await validateVoucher(voucherCode, cartTotal)
    if (!voucherResult.success || !voucherResult.voucher) {
      return { error: voucherResult.error || 'Mã giảm giá không hợp lệ' }
    }

    const v = voucherResult.voucher
    appliedVoucherId = v.id

    if (v.is_freeship) {
      shippingFee = 0
    } else if (v.discount_percent) {
      discountAmount = (cartTotal * v.discount_percent) / 100
      if (v.max_discount_amount && discountAmount > v.max_discount_amount) {
        discountAmount = v.max_discount_amount
      }
    } else if (v.discount_amount) {
      discountAmount = v.discount_amount
    }

    // Ensure discount doesn't exceed cart total
    if (discountAmount > cartTotal) {
      discountAmount = cartTotal
    }
  }

  finalAmount = cartTotal + shippingFee - discountAmount

  // 4. Update Voucher usage
  if (appliedVoucherId) {
    const { error: updateError } = await supabase.rpc('increment_voucher_usage', {
      p_voucher_id: appliedVoucherId
    })
    
    if (updateError) {
      console.error('Lỗi cập nhật mã giảm giá:', updateError)
      return { error: 'Lỗi khi áp dụng mã giảm giá. Vui lòng thử lại.' }
    }
  }

  // Insert Order
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: user.id,
      total_amount: finalAmount,
      status: 'pending',
      voucher_id: appliedVoucherId,
      discount_amount: discountAmount
    })
    .select()
    .single()

  if (orderError) {
    console.error('Lỗi tạo đơn hàng:', orderError)
    // Attempt rollback of voucher usage (simplified)
    return { error: 'Không thể tạo đơn hàng. Vui lòng thử lại sau.' }
  }

  // Prepare Order Items
  const orderItemsData = cartItems.map(item => ({
    order_id: order.id,
    book_id: item.id,
    quantity: item.quantity,
    price_at_time: item.price
  }))

  // Insert Order Items
  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(orderItemsData)

  if (itemsError) {
    console.error('Lỗi tạo chi tiết đơn hàng:', itemsError)
    await supabase.from('orders').delete().eq('id', order.id)
    return { error: 'Không thể lưu chi tiết đơn hàng. Vui lòng thử lại.' }
  }

  // 5. Revalidate and redirect
  revalidatePath('/orders')
  redirect(`/orders?success=true&orderId=${order.id}`)
}
