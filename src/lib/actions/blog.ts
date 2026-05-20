"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getPublishedPosts() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('posts')
    .select('*, author:users(full_name)')
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  if (error) {
    console.error("Error fetching posts:", error);
    return [];
  }

  return data;
}

export async function getPostBySlug(slug: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('posts')
    .select('*, author:users(full_name)')
    .eq('slug', slug)
    .single();

  if (error) {
    console.error("Error fetching post:", error);
    return null;
  }

  return data;
}

export async function getAllPostsForAdmin() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('posts')
    .select('*, author:users(full_name)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching posts for admin:", error);
    return [];
  }

  return data;
}

export async function createPost(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const title = formData.get('title') as string;
  const slug = formData.get('slug') as string;
  const content = formData.get('content') as string;
  const excerpt = formData.get('excerpt') as string;
  const image_url = formData.get('image_url') as string;
  const is_published = formData.get('is_published') === 'true';

  const { data, error } = await supabase
    .from('posts')
    .insert({
      title,
      slug,
      content,
      excerpt,
      image_url,
      is_published,
      author_id: user.id,
      published_at: is_published ? new Date().toISOString() : null
    })
    .select()
    .single();

  if (error) return { error: error.message };

  revalidatePath('/blog');
  revalidatePath('/admin/blog');
  return { success: true, data };
}

export async function updatePost(id: string, formData: FormData) {
  const supabase = await createClient();
  
  const title = formData.get('title') as string;
  const slug = formData.get('slug') as string;
  const content = formData.get('content') as string;
  const excerpt = formData.get('excerpt') as string;
  const image_url = formData.get('image_url') as string;
  const is_published = formData.get('is_published') === 'true';

  const { data: oldPost } = await supabase.from('posts').select('is_published').eq('id', id).single();

  const updateData: any = {
    title,
    slug,
    content,
    excerpt,
    image_url,
    is_published,
  };

  if (is_published && !oldPost?.is_published) {
    updateData.published_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from('posts')
    .update(updateData)
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/blog');
  revalidatePath(`/blog/${slug}`);
  revalidatePath('/admin/blog');
  return { success: true };
}

export async function deletePost(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('posts').delete().eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/blog');
  revalidatePath('/admin/blog');
  return { success: true };
}
