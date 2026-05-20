"use client"

import { Button } from "@/components/ui/button"
import { BookOpenText } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface ReadSampleButtonProps {
  sampleUrl: string
  title: string
}

export default function ReadSampleButton({ sampleUrl, title }: ReadSampleButtonProps) {
  if (!sampleUrl) return null

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex-1 sm:flex-none">
          <BookOpenText className="w-4 h-4 mr-2" />
          Đọc thử
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl w-[95vw] h-[85vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-4 border-b flex-shrink-0">
          <DialogTitle>Đọc thử: {title}</DialogTitle>
        </DialogHeader>
        <div className="flex-1 bg-muted/50 p-0 relative">
          <iframe 
            src={sampleUrl} 
            className="w-full h-full border-0"
            title={`Bản đọc thử ${title}`}
            allow="fullscreen"
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
