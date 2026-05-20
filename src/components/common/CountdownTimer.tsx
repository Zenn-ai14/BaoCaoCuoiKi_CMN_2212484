"use client"

import { useEffect, useState } from "react"

interface CountdownTimerProps {
  endDate: string
}

export function CountdownTimer({ endDate }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{
    hours: number
    minutes: number
    seconds: number
  } | null>(null)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(endDate) - +new Date()
      
      if (difference > 0) {
        setTimeLeft({
          hours: Math.floor(difference / (1000 * 60 * 60)),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        })
      } else {
        setTimeLeft(null)
      }
    }

    const timer = setInterval(calculateTimeLeft, 1000)
    calculateTimeLeft()

    return () => clearInterval(timer)
  }, [endDate])

  if (!timeLeft) return <div className="text-red-500 font-black">KẾT THÚC</div>

  const format = (num: number) => num.toString().padStart(2, '0')

  return (
    <div className="flex gap-2">
      <div className="bg-primary text-primary-foreground px-3 py-1.5 rounded-lg font-black text-xl shadow-lg shadow-primary/20 animate-pulse">
        {format(timeLeft.hours)}
      </div>
      <div className="text-primary font-black text-xl flex items-center">:</div>
      <div className="bg-primary text-primary-foreground px-3 py-1.5 rounded-lg font-black text-xl shadow-lg shadow-primary/20 animate-pulse">
        {format(timeLeft.minutes)}
      </div>
      <div className="text-primary font-black text-xl flex items-center">:</div>
      <div className="bg-primary text-primary-foreground px-3 py-1.5 rounded-lg font-black text-xl shadow-lg shadow-primary/20 animate-pulse">
        {format(timeLeft.seconds)}
      </div>
    </div>
  )
}
