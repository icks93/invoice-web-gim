import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { Container } from '@/components/layout/container'
import { Skeleton } from '@/components/ui/skeleton'

// 견적서 데이터를 불러오는 동안 보여줄 최소 스켈레톤 골격.
// 실제 견적서 UI 구성은 2·3단계(Task 003, 006)에서 확정한다.
export default function InvoiceLoading() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Container>
          <div className="flex flex-col gap-4 py-12">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-64 w-full" />
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  )
}
