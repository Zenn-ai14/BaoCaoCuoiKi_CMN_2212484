'use server'

import { createClient, createAdminClient } from '../supabase/server'
import { revalidatePath } from 'next/cache'

export async function generateVoucherForUser(difficulty: string) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return { success: false, error: 'Vui lòng đăng nhập để nhận mã giảm giá!' }
    }

    // Determine discount based on difficulty
    let discount = 5; // default 5%
    if (difficulty === '4x4') discount = 10;
    else if (difficulty === '6x6') discount = 15;
    else if (difficulty === '8x8') discount = 20;

    // Generate unique code WIN-XXXXXXXX
    const code = `WIN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`

    const { error: insertError } = await supabase.rpc('create_minigame_voucher', {
      p_user_id: user.id,
      p_code: code,
      p_discount_percent: discount
    })

    if (insertError) {
      console.error('Error inserting voucher:', insertError)
      return { success: false, error: 'Đã xảy ra lỗi khi tạo mã giảm giá. Vui lòng thử lại.' }
    }

    revalidatePath('/')

    return { success: true, voucher: { code, discount_percent: discount } }
  } catch (error) {
    console.error('Error in generateVoucherForUser:', error)
    return { success: false, error: 'Lỗi hệ thống.' }
  }
}

export async function getUserVouchers() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data } = await supabase
    .from('vouchers')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_used', false)
    .order('created_at', { ascending: false })

  return data || []
}

// Admin Functions

export async function getAdminVouchers() {
  const supabase = await createClient()
  const { data: userData, error: userError } = await supabase.auth.getUser()
  
  if (userError || !userData?.user) return []

  const { data } = await supabase
    .from('vouchers')
    .select('*')
    .order('created_at', { ascending: false })

  return data || []
}

export async function createAdminVoucher(formData: FormData) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) return { success: false, error: 'Unauthorized' }

    const code = formData.get('code') as string
    const type = formData.get('type') as string
    const value = parseFloat(formData.get('value') as string)
    const minOrderValue = parseFloat(formData.get('minOrderValue') as string) || 0
    const maxUses = parseInt(formData.get('maxUses') as string) || 1
    const expiresAt = formData.get('expiresAt') as string || null
    const maxDiscountAmount = parseFloat(formData.get('maxDiscountAmount') as string)

    if (!code) return { success: false, error: 'Mã giảm giá là bắt buộc' }

    let payload: any = {
      code,
      min_order_value: minOrderValue,
      max_uses: maxUses,
      expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
      user_id: null // Global voucher
    }

    if (type === 'percent') {
      if (value <= 0 || value > 100) return { success: false, error: 'Phần trăm giảm giá phải từ 1-100' }
      payload.discount_percent = value
      if (!isNaN(maxDiscountAmount) && maxDiscountAmount > 0) {
        payload.max_discount_amount = maxDiscountAmount
      }
    } else if (type === 'amount') {
      payload.discount_amount = value
    } else if (type === 'freeship') {
      payload.is_freeship = true
    } else {
      return { success: false, error: 'Loại mã giảm giá không hợp lệ' }
    }

    const { error } = await supabase
      .from('vouchers')
      .insert(payload)

    if (error) {
      if (error.code === '23505') return { success: false, error: 'Mã giảm giá đã tồn tại' }
      console.error('Create voucher error:', error)
      return { success: false, error: 'Lỗi khi tạo mã giảm giá' }
    }

    revalidatePath('/admin/vouchers')
    return { success: true }
  } catch (error) {
    console.error('Error in createAdminVoucher:', error)
    return { success: false, error: 'Lỗi hệ thống' }
  }
}

export async function deleteVoucher(id: string) {
  try {
    const supabase = await createClient()
    
    const { error } = await supabase
      .from('vouchers')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Delete voucher error:', error)
      return { success: false, error: 'Lỗi khi xóa mã giảm giá' }
    }

    revalidatePath('/admin/vouchers')
    return { success: true }
  } catch (error) {
    console.error('Error in deleteVoucher:', error)
    return { success: false, error: 'Lỗi hệ thống' }
  }
}

// Checkout functionality
export async function validateVoucher(code: string, cartTotal: number) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { success: false, error: 'Vui lòng đăng nhập để sử dụng mã giảm giá' }

    const { data: voucher, error } = await supabase
      .from('vouchers')
      .select('*')
      .ilike('code', code.trim())
      .single()

    if (error || !voucher) {
      return { success: false, error: 'Mã giảm giá không tồn tại' }
    }

    // Check if voucher belongs to another user
    if (voucher.user_id && voucher.user_id !== user.id) {
       return { success: false, error: 'Mã giảm giá không hợp lệ' }
    }

    // Check if voucher is used up (for global, check used_count < max_uses, for user check is_used)
    if (voucher.user_id && voucher.is_used) {
       return { success: false, error: 'Mã giảm giá đã được sử dụng' }
    }
    
    if (!voucher.user_id && voucher.max_uses && voucher.used_count !== null && voucher.used_count >= voucher.max_uses) {
        return { success: false, error: 'Mã giảm giá đã hết lượt sử dụng' }
    }

    // Check expiration
    if (voucher.expires_at && new Date(voucher.expires_at) < new Date()) {
       return { success: false, error: 'Mã giảm giá đã hết hạn' }
    }

    // Check min order value
    if (voucher.min_order_value && cartTotal < voucher.min_order_value) {
      return { success: false, error: `Đơn hàng tối thiểu ${voucher.min_order_value.toLocaleString('vi-VN')}đ để sử dụng mã này` }
    }

    return { success: true, voucher }
  } catch (error) {
    console.error('Error validating voucher:', error)
    return { success: false, error: 'Lỗi hệ thống' }
  }
}