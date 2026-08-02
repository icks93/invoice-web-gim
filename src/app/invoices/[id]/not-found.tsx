import Link from 'next/link'
import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'

// 견적서가 존재하지 않거나 draft(비공개) 상태일 때 노출되는 안내 화면.
// PRD 8번 보안 요구사항에 따라 존재 여부를 구체적으로 드러내지 않는 문구를 사용한다.
export default function InvoiceNotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Container size="md">
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              견적서를 찾을 수 없습니다
            </h1>
            <p className="text-muted-foreground max-w-md">
              존재하지 않거나 비공개 견적서입니다.
            </p>
            <Button asChild>
              <Link href="/">홈으로 돌아가기</Link>
            </Button>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  )
}
