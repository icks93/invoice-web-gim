import { CheckCircle2, FileEdit } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { Invoice } from '@/lib/types/invoice'

interface InvoiceStatusBadgeProps {
  status: Invoice['status']
}

/**
 * 견적서 공개 상태(draft/published)를 뱃지로 표시하는 순수 마크업 컴포넌트.
 * status 값에 따라 아이콘과 색상만 다르게 렌더링하며 별도 상태를 갖지 않는다.
 */
export function InvoiceStatusBadge({ status }: InvoiceStatusBadgeProps) {
  if (status === 'published') {
    return (
      <Badge className="border-transparent bg-emerald-600 text-white dark:bg-emerald-500">
        <CheckCircle2 aria-hidden="true" />
        공개됨
      </Badge>
    )
  }

  return (
    <Badge variant="outline" className="text-muted-foreground">
      <FileEdit aria-hidden="true" />
      임시저장
    </Badge>
  )
}
