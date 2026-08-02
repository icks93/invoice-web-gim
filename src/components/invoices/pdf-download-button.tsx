'use client'

import { Download } from 'lucide-react'
import { track } from '@vercel/analytics'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface PdfDownloadButtonProps {
  invoiceId: string
  className?: string
}

/**
 * PDF 다운로드 버튼.
 * 클릭 시 브라우저 인쇄 대화상자(window.print())를 열어 사용자가 "PDF로 저장"을
 * 선택할 수 있게 한다(PRD 7번 MVP 권장안). 인쇄 CSS는 globals.css @media print 참고.
 * window.print()는 대화상자가 닫힐 때까지 동기적으로 실행을 막으므로,
 * 별도의 로딩 상태(useState)나 완료 토스트 없이 클릭 즉시 호출한다.
 * 다운로드 이벤트는 Vercel Analytics 커스텀 이벤트로 기록한다(Task 011, 조회/다운로드 로그).
 */
export function PdfDownloadButton({
  invoiceId,
  className,
}: PdfDownloadButtonProps) {
  return (
    <Button
      type="button"
      onClick={() => {
        track('pdf_download', { invoiceId })
        window.print()
      }}
      className={cn(className)}
    >
      <Download aria-hidden="true" />
      PDF 다운로드
    </Button>
  )
}
