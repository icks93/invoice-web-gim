import { Separator } from '@/components/ui/separator'
import type { Invoice } from '@/lib/types/invoice'

interface InvoiceSummaryProps {
  totalAmount: Invoice['totalAmount']
}

// 화면 표시 전용 원화 포맷터 (계산 로직이 아닌 숫자 표기 형식만 담당)
const currencyFormatter = new Intl.NumberFormat('ko-KR')

/**
 * 견적서 총 합계 금액을 강조해서 보여주는 요약 영역.
 * Separator로 품목 표와 시각적으로 구분한다.
 */
export function InvoiceSummary({ totalAmount }: InvoiceSummaryProps) {
  return (
    <div className="flex flex-col items-end gap-3">
      <Separator />
      <div className="flex w-full max-w-xs items-center justify-between sm:max-w-sm">
        <span className="text-muted-foreground text-sm">합계 금액</span>
        <span className="text-xl font-bold tracking-tight sm:text-2xl">
          {currencyFormatter.format(totalAmount)}원
        </span>
      </div>
    </div>
  )
}
