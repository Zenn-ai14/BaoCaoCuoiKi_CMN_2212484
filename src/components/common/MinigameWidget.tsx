'use client'

import { useState, useEffect, useCallback } from 'react'
import { Gift, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { generateVoucherForUser } from '@/lib/actions/voucher'
import confetti from 'canvas-confetti'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const EMOJIS = ['🍎','🍌','🍉','🍇','🍓','🍒','🍍','🥝','🥑','🥕','🌽','🥦','🍄','🍔','🍟','🍕','🌭','🌮','🌯','🥙','🥪','🥚','🍳','🥞','🧇','🥓','🥩','🍗','🍔','🍟','🍕','🌭','🌮','🌯','🥙','🥪','🍯','🍰','🎂','🍪','🍩','🍧','🍨','🍦','🥧','🍫','🍬','🍭','🍮','☕','🍵','🍹','🍷','🍺','🥂','🧊','🍼','🥛']

type Card = {
  id: number
  emoji: string
  isFlipped: boolean
  isMatched: boolean
}

type Difficulty = '4x4' | '6x6' | '8x8'

export function MinigameWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty>('4x4')
  const [cards, setCards] = useState<Card[]>([])
  const [flippedIndices, setFlippedIndices] = useState<number[]>([])
  const [matchedPairs, setMatchedPairs] = useState(0)
  const [isWon, setIsWon] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [voucherData, setVoucherData] = useState<{code: string, discount_percent: number} | null>(null)

  const getTotalPairs = (diff: Difficulty) => {
    switch (diff) {
      case '4x4': return 8 // 16 cards
      case '6x6': return 18 // 36 cards
      case '8x8': return 32 // 64 cards
    }
  }

  const getGridCols = (diff: Difficulty) => {
    switch (diff) {
      case '4x4': return 'grid-cols-4'
      case '6x6': return 'grid-cols-6'
      case '8x8': return 'grid-cols-8'
    }
  }

  const getCardSize = (diff: Difficulty) => {
    switch (diff) {
      case '4x4': return 'h-16 w-16 text-3xl'
      case '6x6': return 'h-10 w-10 text-xl'
      case '8x8': return 'h-8 w-8 text-base'
    }
  }

  const initGame = useCallback(() => {
    const totalPairs = getTotalPairs(difficulty)
    const selectedEmojis = EMOJIS.slice(0, totalPairs)
    const deck = [...selectedEmojis, ...selectedEmojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        emoji,
        isFlipped: false,
        isMatched: false,
      }))

    setCards(deck)
    setFlippedIndices([])
    setMatchedPairs(0)
    setIsWon(false)
    setVoucherData(null)
  }, [difficulty])

  useEffect(() => {
    // Only init if not already initialized
    if (cards.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      initGame()
    }
  }, [initGame, cards.length])

  const handleCardClick = (index: number) => {
    if (flippedIndices.length === 2 || cards[index].isFlipped || cards[index].isMatched || isWon) return

    const newCards = [...cards]
    newCards[index].isFlipped = true
    setCards(newCards)

    const newFlippedIndices = [...flippedIndices, index]
    setFlippedIndices(newFlippedIndices)

    if (newFlippedIndices.length === 2) {
      const [firstIndex, secondIndex] = newFlippedIndices
      if (cards[firstIndex].emoji === cards[secondIndex].emoji) {
        // Match
        setTimeout(() => {
          const matchedCards = [...cards]
          matchedCards[firstIndex].isMatched = true
          matchedCards[secondIndex].isMatched = true
          setCards(matchedCards)
          setFlippedIndices([])
          setMatchedPairs(prev => prev + 1)
        }, 500)
      } else {
        // No match
        setTimeout(() => {
          const resetCards = [...cards]
          resetCards[firstIndex].isFlipped = false
          resetCards[secondIndex].isFlipped = false
          setCards(resetCards)
          setFlippedIndices([])
        }, 1000)
      }
    }
  }

  // Check win condition
  const handleWin = useCallback(async () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    })

    setIsProcessing(true)
    const res = await generateVoucherForUser(difficulty)
    setIsProcessing(false)

    if (res.success && res.voucher) {
      setVoucherData(res.voucher)
      toast.success('Chúc mừng! Bạn đã nhận được mã giảm giá.')
    } else {
      toast.error(res.error || 'Có lỗi xảy ra.')
    }
  }, [difficulty])

  useEffect(() => {
    if (matchedPairs > 0 && matchedPairs === getTotalPairs(difficulty) && !isWon) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsWon(true)
      handleWin()
    }
  }, [matchedPairs, difficulty, isWon, handleWin])

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <div className="fixed bottom-6 right-6 z-50">
          <Button
            onClick={() => setIsOpen(true)}
            size="icon"
            className="h-14 w-14 rounded-full shadow-2xl bg-gradient-to-r from-rose-500 to-primary hover:scale-110 transition-transform duration-300 animate-bounce"
          >
            <Gift className="h-7 w-7 text-white" />
            <span className="sr-only">Chơi minigame nhận quà</span>
          </Button>
        </div>

        <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto z-[100]">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-2xl font-black text-center flex items-center justify-center gap-2">     
              <Trophy className="h-6 w-6 text-yellow-500" />
              Lật Bài Nhận Quà
            </SheetTitle>
            <p className="text-center text-sm text-muted-foreground">
              Tìm tất cả các cặp giống nhau để nhận voucher giảm giá!
            </p>
          </SheetHeader>

          {!isWon ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-muted/50 p-3 rounded-xl">
                <span className="text-sm font-semibold">Chọn độ khó:</span>
                <Select value={difficulty} onValueChange={(val) => val && setDifficulty(val as Difficulty)}>    
                  <SelectTrigger className="w-[120px] h-8">
                    <SelectValue placeholder="Độ khó" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4x4">Dễ (4x4)</SelectItem>
                    <SelectItem value="6x6">Vừa (6x6)</SelectItem>
                    <SelectItem value="8x8">Khó (8x8)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-between items-center px-2">
                <p className="font-medium text-sm">
                  Đã ghép: <span className="text-primary font-bold">{matchedPairs}</span> / {getTotalPairs(difficulty)}
                </p>
                <Button variant="outline" size="sm" onClick={initGame} className="h-8">
                  Chơi lại
                </Button>
              </div>

              <div className={cn("grid gap-2 justify-center max-w-full mx-auto", getGridCols(difficulty))}>     
                {cards.map((card, idx) => (
                  <button
                    key={card.id}
                    onClick={() => handleCardClick(idx)}
                    disabled={card.isFlipped || card.isMatched || isWon}
                    className={cn(
                      "flex items-center justify-center rounded-xl cursor-pointer transition-all duration-300 transform perspective-1000",
                      getCardSize(difficulty),
                      card.isFlipped || card.isMatched ? "bg-primary/10 rotate-y-180" : "bg-primary shadow-md hover:scale-105",
                      card.isMatched && "opacity-50"
                    )}
                  >
                    <span className={cn("transition-opacity duration-300", card.isFlipped || card.isMatched ? "opacity-100" : "opacity-0")}>
                      {card.emoji}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 space-y-6 text-center animate-in zoom-in duration-500">
              <div className="h-24 w-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
                <Trophy className="h-12 w-12" />
              </div>
              <h3 className="text-2xl font-bold text-green-600">Thắng rồi!</h3>

              {isProcessing ? (
                <p className="text-muted-foreground animate-pulse">Đang tạo mã giảm giá cho bạn...</p>  
              ) : voucherData ? (
                <div className="bg-muted p-6 rounded-2xl w-full border-2 border-dashed border-primary">
                  <p className="text-sm text-muted-foreground mb-2">Mã voucher giảm {voucherData.discount_percent}% của bạn:</p>
                  <div className="text-2xl font-black text-primary tracking-wider py-2 select-all">
                    {voucherData.code}
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">Voucher đã được tự động lưu vào tài khoản của bạn.</p>
                </div>
              ) : (
                <div className="bg-rose-50 text-rose-600 p-4 rounded-xl">
                  <p className="text-sm">Bạn cần đăng nhập để có thể nhận mã giảm giá!</p>  
                </div>
              )}

              <Button onClick={initGame} className="w-full mt-4 rounded-full" size="lg">
                Chơi lại
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
