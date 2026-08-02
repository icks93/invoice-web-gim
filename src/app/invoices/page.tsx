import { redirect } from 'next/navigation'

// 이 서비스는 담당자용 관리자 대시보드가 없어(Out of Scope) 견적서 목록을 웹에서 열람할 수단이 없다.
// 따라서 /invoices 인덱스 접근은 의미가 없으므로 홈으로 안내한다.
// (주의: PRD에 이 방침이 직접 명시되어 있지는 않으며, 서비스 특성에 근거한 판단이다.)
export default function InvoicesIndexPage() {
  redirect('/')
}
