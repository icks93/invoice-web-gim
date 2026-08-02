import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { Container } from '@/components/layout/container'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Container size="md">
          <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              견적서 웹 뷰어
            </h1>
            <p className="text-muted-foreground mt-4 max-w-md">
              전달받은 견적서 링크(예: /invoices/[id])를 통해 접속해 주세요.
            </p>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  )
}
