"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { createPost } from "@/lib/actions/blog"
import { toast } from "sonner"
import { ChevronLeft, Save } from "lucide-react"
import Link from "next/link"

export default function NewBlogPostPage() {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")

  // Auto-generate slug from title
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value
    setTitle(newTitle)
    // Simple slugify function
    const newSlug = newTitle
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
    setSlug(newSlug)
  }

  const handleSubmit = async (formData: FormData) => {
    setIsPending(true)
    const result = await createPost(formData)
    setIsPending(false)

    if (result.error) {
      toast.error("Lỗi khi tạo bài viết", { description: result.error })
    } else {
      toast.success("Thành công", { description: "Bài viết đã được tạo!" })
      router.push("/admin/blog")
    }
  }

  return (
    <div className="p-8 space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon" className="rounded-full">
          <Link href="/admin/blog">
            <ChevronLeft className="w-5 h-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-black tracking-tight">Viết bài mới</h1>
          <p className="text-muted-foreground font-medium">Tạo một bài viết blog hoặc review sách mới</p>
        </div>
      </div>

      <Card className="border-none shadow-xl rounded-[2rem] overflow-hidden">
        <CardContent className="p-8">
          <form action={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="font-bold">Tiêu đề bài viết <span className="text-rose-500">*</span></Label>
                  <Input 
                    id="title" 
                    name="title" 
                    required 
                    value={title}
                    onChange={handleTitleChange}
                    className="h-12 rounded-xl bg-muted/50 border-transparent focus:bg-background" 
                    placeholder="VD: Review sách Đắc Nhân Tâm..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug" className="font-bold">Đường dẫn (URL) <span className="text-rose-500">*</span></Label>
                  <Input 
                    id="slug" 
                    name="slug" 
                    required 
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="h-12 rounded-xl bg-muted/50 border-transparent focus:bg-background" 
                    placeholder="vd: review-sach-dac-nhan-tam"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="image_url" className="font-bold">Link ảnh bìa</Label>
                <Input 
                  id="image_url" 
                  name="image_url" 
                  className="h-12 rounded-xl bg-muted/50 border-transparent focus:bg-background" 
                  placeholder="https://..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt" className="font-bold">Đoạn trích dẫn (Mô tả ngắn)</Label>
                <Textarea 
                  id="excerpt" 
                  name="excerpt" 
                  className="min-h-[100px] rounded-xl bg-muted/50 border-transparent focus:bg-background resize-y" 
                  placeholder="Tóm tắt nội dung bài viết trong vài dòng..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content" className="font-bold">Nội dung bài viết <span className="text-rose-500">*</span></Label>
                <Textarea 
                  id="content" 
                  name="content" 
                  required
                  className="min-h-[300px] rounded-xl bg-muted/50 border-transparent focus:bg-background font-mono text-sm leading-relaxed" 
                  placeholder="Viết nội dung bài viết tại đây..."
                />
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl border bg-muted/20">
                <div className="space-y-0.5">
                  <Label htmlFor="is_published" className="text-base font-bold">Xuất bản ngay</Label>
                  <p className="text-sm text-muted-foreground font-medium">Bật để hiển thị bài viết này trên trang Blog công khai</p>
                </div>
                <div className="flex items-center space-x-2">
                   <Switch id="is_published_switch" name="is_published" value="true" />
                </div>
              </div>
            </div>

            <div className="pt-6 flex justify-end">
              <Button type="submit" disabled={isPending} className="h-12 px-8 rounded-xl font-bold shadow-lg shadow-primary/20">
                <Save className="w-4 h-4 mr-2" />
                {isPending ? "Đang lưu..." : "Lưu bài viết"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
