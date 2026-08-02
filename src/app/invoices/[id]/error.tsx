'use client'

import { useEffect } from 'react'

import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'

interface InvoiceErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

/**
 * 견적서 조회 중 발생한 예외(예: Notion 필수 필드 누락으로 인한 InvoiceMappingError)를 위한 에러 화면.
 * PRD 8번 원칙에 따라 error.message 등 내부 정보는 화면에 노출하지 않는다(서버 로그로만 확인).
 */
export default function InvoiceError({ error, reset }: InvoiceErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Container size="md">
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              일시적인 오류가 발생했습니다
            </h1>
            <p className="text-muted-foreground max-w-md">
              견적서를 불러오는 중 문제가 발생했습니다. 잠시 후 다시
              시도해주세요.
            </p>
            <Button type="button" onClick={reset}>
              다시 시도
            </Button>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  )
}
