import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { Container } from '@/components/layout/container'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

/**
 * 견적서 데이터를 불러오는 동안 보여줄 스켈레톤 골격.
 * Task 003 실제 페이지(InvoiceHeader/InvoiceItemsTable/InvoiceSummary/PdfDownloadButton)
 * 레이아웃 구조와 비슷한 형태로 맞춰 레이아웃 전환 시 깜빡임을 최소화한다.
 */
export default function InvoiceLoading() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-8 sm:py-12">
        <Container size="md">
          <div className="flex flex-col gap-6 sm:gap-8">
            {/* 유효기간 임박 배너 자리 */}
            <Skeleton className="h-16 w-full rounded-lg" />

            <Card className="gap-6 p-6 sm:gap-8 sm:p-8">
              {/* InvoiceHeader 자리 */}
              <div className="space-y-2 border-b pb-6">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-24" />
              </div>

              {/* 상태/유효기간 뱃지 자리 */}
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-36 rounded-full" />
              </div>

              {/* InvoiceItemsTable 자리 */}
              <div className="space-y-3 rounded-lg border p-4">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
              </div>

              {/* InvoiceSummary 자리 */}
              <div className="flex justify-end">
                <Skeleton className="h-8 w-40" />
              </div>
            </Card>

            {/* PdfDownloadButton 자리 */}
            <div className="flex justify-end">
              <Skeleton className="h-9 w-36" />
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  )
}
