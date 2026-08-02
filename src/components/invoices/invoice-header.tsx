import type { Invoice } from '@/lib/types/invoice'

interface InvoiceHeaderProps {
  invoice: Invoice
}

/**
 * 견적서 상단 영역: 고객사명과 담당자 정보를 표시한다.
 * managerName은 optional 필드이므로 값이 있을 때만 렌더링한다.
 */
export function InvoiceHeader({ invoice }: InvoiceHeaderProps) {
  return (
    <header className="space-y-2 border-b pb-6">
      <p className="text-muted-foreground text-sm">견적서</p>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        {invoice.clientName}
      </h1>
      {invoice.managerName && (
        <p className="text-muted-foreground text-sm">
          담당자 {invoice.managerName}
        </p>
      )}
    </header>
  )
}
