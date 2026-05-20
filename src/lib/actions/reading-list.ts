"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type ReadingStatus = 'want_to_read' | 'reading' | 'read' | null;

export async function getReadingStatus(bookId: string): Promise<ReadingStatus> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from('reading_status')
    .select('status')
    .eq('user_id', user.id)
    .eq('book_id', bookId)
    .maybeSingle();

  if (error || !data) return null;

  return data.status as ReadingStatus;
}

export async function updateReadingStatus(bookId: string, status: ReadingStatus) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Bạn cần đăng nhập để sử dụng tính năng này." };

  if (status === null) {
    const { error } = await supabase
      .from('reading_status')
      .delete()
      .eq('user_id', user.id)
      .eq('book_id', bookId);
    
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase
      .from('reading_status')
      .upsert({
        user_id: user.id,
        book_id: bookId,
        status: status,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,book_id' });

    if (error) return { error: error.message };
  }

  revalidatePath(`/books/${bookId}`);
  revalidatePath('/profile');
  return { success: true };
}

export async function getUserReadingLists() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from('reading_status')
    .select(`
      status,
      books (*)
    `)
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error("Error fetching reading lists:", error);
    return [];
  }

  return data || [];
}
