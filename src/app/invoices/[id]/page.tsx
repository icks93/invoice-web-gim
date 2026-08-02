import { AlertTriangle } from 'lucide-react'
import { notFound } from 'next/navigation'

import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { Container } from '@/components/layout/container'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Card } from '@/components/ui/card'
import { InvoiceHeader } from '@/components/invoices/invoice-header'
import { InvoiceItemsTable } from '@/components/invoices/invoice-items-table'
import { InvoiceSummary } from '@/components/invoices/invoice-summary'
import { InvoiceStatusBadge } from '@/components/invoices/invoice-status-badge'
import { InvoiceValidityBadge } from '@/components/invoices/invoice-validity-badge'
import { PdfDownloadButton } from '@/components/invoices/pdf-download-button'
import { ExpiredNotice } from '@/components/invoices/expired-notice'
import {
  retrieveInvoiceWithItems,
  isNotionObjectNotFound,
} from '@/lib/notion/client'
import { mapNotionPageToInvoice } from '@/lib/notion/mapper'
import { getValidityStatus } from '@/lib/invoices/validity'
import { normalizeUuid } from '@/lib/invoices/uuid'

// Next.js 15부터 동적 세그먼트 params는 Promise로 전달되므로 await로 값을 꺼내야 한다.
interface InvoicePageProps {
  params: Promise<{ id: string }>
}

/**
 * 견적서 웹뷰어 페이지.
 * id가 UUID 형식이 아니거나, Notion에 존재하지 않거나, draft(비공개) 상태이면
 * 모두 동일하게 notFound()로 처리해 견적서 존재 여부를 노출하지 않는다(PRD 8번).
 */
export default async function InvoicePage({ params }: InvoicePageProps) {
  const { id } = await params

  const pageId = normalizeUuid(id)
  if (!pageId) {
    notFound()
  }

  let invoice
  try {
    const { page, itemPages } = await retrieveInvoiceWithItems(pageId)
    invoice = mapNotionPageToInvoice(page, itemPages)
  } catch (error) {
    if (isNotionObjectNotFound(error)) {
      notFound()
    }
    throw error
  }

  if (invoice.status === 'draft') {
    notFound()
  }

  const validityStatus = getValidityStatus(invoice.validUntil)

  // 만료된 견적서는 별도 화면(ExpiredNotice)으로 차단한다(Task 010, not-found.tsx와 다른 성격).
  if (validityStatus === 'expired') {
    return <ExpiredNotice invoice={invoice} />
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-8 sm:py-12">
        <Container size="md">
          <div className="flex flex-col gap-6 sm:gap-8">
            {/* 유효기간 임박 안내 배너: valid 상태에서는 노출하지 않는다 */}
            {validityStatus === 'expiring-soon' && (
              <Alert className="border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200 [&>svg]:text-amber-600 dark:[&>svg]:text-amber-400">
                <AlertTriangle aria-hidden="true" />
                <AlertTitle>견적서 유효기간이 얼마 남지 않았습니다</AlertTitle>
                <AlertDescription>
                  아래 유효기간을 확인하시고 필요한 경우 담당자에게
                  문의해주세요.
                </AlertDescription>
              </Alert>
            )}

            <Card className="gap-6 p-6 sm:gap-8 sm:p-8">
              <InvoiceHeader invoice={invoice} />

              <div className="flex flex-wrap items-center gap-2">
                <InvoiceStatusBadge status={invoice.status} />
                <InvoiceValidityBadge
                  validUntil={invoice.validUntil}
                  status={validityStatus}
                />
              </div>

              <InvoiceItemsTable items={invoice.items} />

              <InvoiceSummary totalAmount={invoice.totalAmount} />
            </Card>

            <div className="flex justify-end print:hidden">
              <PdfDownloadButton invoiceId={invoice.id} />
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  )
}
