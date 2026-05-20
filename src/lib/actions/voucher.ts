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

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.warn('Missing SUPABASE_SERVICE_ROLE_KEY in .env.local')
      return { success: false, error: 'Chưa cấu hình SUPABASE_SERVICE_ROLE_KEY trên server. Vui lòng thêm vào file .env.local!' }
    }

    const adminClient = createAdminClient()

    const { error: insertError } = await adminClient
      .from('vouchers')
      .insert({
        user_id: user.id,
        code,
        discount_percent: discount,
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
