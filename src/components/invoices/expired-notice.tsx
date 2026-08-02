import { AlertTriangle } from 'lucide-react'

import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { Container } from '@/components/layout/container'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Card } from '@/components/ui/card'
import { InvoiceHeader } from '@/components/invoices/invoice-header'
import { InvoiceStatusBadge } from '@/components/invoices/invoice-status-badge'
import { InvoiceValidityBadge } from '@/components/invoices/invoice-validity-badge'
import type { Invoice } from '@/lib/types/invoice'

interface ExpiredNoticeProps {
  invoice: Invoice
}

/**
 * 유효기간이 만료된 견적서 전용 차단 화면(ROADMAP 4단계 Task 010).
 * UUID 접근 제어(Task 007)의 not-found.tsx와는 의도적으로 다른 화면이다 —
 * 형식오류/미존재/draft는 "존재 여부 자체"를 숨겨야 하지만(PRD 8번),
 * 만료는 이미 실재가 확인된 정보이므로 숨길 필요가 없고 오히려
 * "만료됐으니 재발급을 요청하라"는 다음 행동 안내가 클라이언트에게 유익하다.
 * 품목/합계/PDF 다운로드는 만료된 금액 그대로 노출·인쇄되는 것을 막기 위해 렌더링하지 않는다.
 */
export function ExpiredNotice({ invoice }: ExpiredNoticeProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-8 sm:py-12">
        <Container size="md">
          <div className="flex flex-col gap-6 sm:gap-8">
            <Alert className="border-red-300 bg-red-50 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200 [&>svg]:text-red-600 dark:[&>svg]:text-red-400">
              <AlertTriangle aria-hidden="true" />
              <AlertTitle>견적서 유효기간이 만료되었습니다</AlertTitle>
              <AlertDescription>
                이 견적서는 더 이상 조회할 수 없습니다. 재발급이 필요하시면
                담당자에게 문의해주세요.
              </AlertDescription>
            </Alert>

            <Card className="gap-6 p-6 sm:gap-8 sm:p-8">
              <InvoiceHeader invoice={invoice} />

              <div className="flex flex-wrap items-center gap-2">
                <InvoiceStatusBadge status={invoice.status} />
                <InvoiceValidityBadge
                  validUntil={invoice.validUntil}
                  status="expired"
                />
              </div>

              <p className="text-muted-foreground text-sm">
                유효기간 만료로 품목·금액 정보와 PDF 다운로드는 더 이상 제공되지
                않습니다.
              </p>
            </Card>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  )
}
