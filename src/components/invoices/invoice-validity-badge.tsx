import { CalendarClock, CalendarX2 } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { Invoice } from '@/lib/types/invoice'
import type { ValidityStatus } from '@/lib/invoices/validity'

interface InvoiceValidityBadgeProps {
  validUntil: Invoice['validUntil']
  status: ValidityStatus
}

/**
 * 견적서 유효기간 값과 상태(valid/expiring-soon/expired)를 함께 보여주는 뱃지.
 * 상태 계산은 src/lib/invoices/validity.ts의 getValidityStatus()가 담당하고,
 * 이 컴포넌트는 계산된 결과에 따라 아이콘/색상만 다르게 렌더링한다.
 */
export function InvoiceValidityBadge({
  validUntil,
  status,
}: InvoiceValidityBadgeProps) {
  if (status === 'expired') {
    return (
      <Badge className="border-transparent bg-red-600 text-white dark:bg-red-500">
        <CalendarX2 aria-hidden="true" />
        유효기간 {validUntil} 만료
      </Badge>
    )
  }

  if (status === 'expiring-soon') {
    return (
      <Badge className="border-transparent bg-amber-500 text-white dark:bg-amber-600">
        <CalendarClock aria-hidden="true" />
        유효기간 {validUntil}까지
      </Badge>
    )
  }

  return (
    <Badge variant="outline" className="text-muted-foreground">
      <CalendarClock aria-hidden="true" />
      유효기간 {validUntil}까지
    </Badge>
  )
}
