"use client"

import * as React from "react"
import { Check, ChevronDown, BookMarked } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ReadingStatus, updateReadingStatus } from "@/lib/actions/reading-list"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface ReadingStatusSelectProps {
  bookId: string
  initialStatus: ReadingStatus
}

const statuses: { value: ReadingStatus; label: string; color: string }[] = [
  { value: 'want_to_read', label: 'Muốn đọc', color: 'bg-blue-500' },
  { value: 'reading', label: 'Đang đọc', color: 'bg-amber-500' },
  { value: 'read', label: 'Đã đọc', color: 'bg-emerald-500' },
]

export function ReadingStatusSelect({ bookId, initialStatus }: ReadingStatusSelectProps) {
  const [status, setStatus] = React.useState<ReadingStatus>(initialStatus)
  const [isPending, setIsPending] = React.useState(false)

  const handleUpdate = async (newStatus: ReadingStatus) => {
    setIsPending(true)
    const result = await updateReadingStatus(bookId, newStatus === status ? null : newStatus)
    setIsPending(false)

    if (result.success) {
      setStatus(newStatus === status ? null : newStatus)
      toast.success(newStatus === status ? "Đã xóa khỏi kệ sách" : `Đã chuyển sang: ${statuses.find(s => s.value === newStatus)?.label}`)
    } else {
      toast.error(result.error)
    }
  }

  const currentStatus = statuses.find(s => s.value === status)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant={status ? "default" : "outline"} 
          className={cn(
            "flex-1 sm:flex-none font-bold rounded-full transition-all duration-300",
            status && currentStatus?.color,
            status && "text-white border-none shadow-lg"
          )}
          disabled={isPending}
        >
          <BookMarked className="w-4 h-4 mr-2" />
          {currentStatus ? currentStatus.label : "Thêm vào kệ sách"}
          <ChevronDown className="w-4 h-4 ml-2 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 rounded-2xl p-2 shadow-xl border-muted">
        {statuses.map((s) => (
          <DropdownMenuItem
            key={s.value}
            onClick={() => handleUpdate(s.value)}
            className="rounded-xl flex items-center justify-between cursor-pointer py-2.5 px-3 mb-1 last:mb-0"
          >
            <span className="font-bold text-sm">{s.label}</span>
            {status === s.value && <Check className="w-4 h-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
