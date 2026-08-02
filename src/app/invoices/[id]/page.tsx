import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { Container } from '@/components/layout/container'

// Next.js 15부터 동적 세그먼트 params는 Promise로 전달되므로 await로 값을 꺼내야 한다.
interface InvoicePageProps {
  params: Promise<{ id: string }>
}

// 견적서 조회 페이지 골격. 실제 Notion 데이터 연동은 3단계(Task 006)에서 진행한다.
export default async function InvoicePage({ params }: InvoicePageProps) {
  const { id } = await params

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Container>
          <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              견적서 조회
            </h1>
            <p className="text-muted-foreground mt-4 max-w-md">
              요청하신 견적서 ID는{' '}
              <span className="text-foreground font-mono">{id}</span> 입니다.
            </p>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  )
}
