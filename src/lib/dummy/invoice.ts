import type { Invoice } from '@/lib/types/invoice'

/**
 * 견적서 웹뷰어 UI 개발(2단계, Task 003~005)용 더미 데이터.
 * 실제 Notion API 연동은 3단계(Task 006)에서 대체되므로,
 * 이 파일은 UI 컴포넌트/페이지 마크업 검증 용도로만 사용한다.
 */
export const dummyInvoice: Invoice = {
  id: 'a1b2c3d4-e5f6-4789-a012-b3c4d5e6f7a8',
  clientName: '(주)에이스산업',
  items: [
    { name: '브랜드 아이덴티티 디자인', quantity: 1, unitPrice: 3000000 },
    { name: '반응형 웹사이트 제작', quantity: 1, unitPrice: 5500000 },
    { name: '유지보수 (3개월)', quantity: 3, unitPrice: 300000 },
  ],
  totalAmount: 9400000,
  validUntil: '2026-08-31',
  managerName: '김담당',
  status: 'published',
}

/** 담당자 정보가 없는 케이스 및 draft 상태 확인용 두 번째 더미 데이터 */
export const dummyInvoiceDraft: Invoice = {
  id: 'f9e8d7c6-b5a4-4321-9876-1a2b3c4d5e6f',
  clientName: '스타트업 비전랩',
  items: [
    { name: '랜딩 페이지 제작', quantity: 1, unitPrice: 1800000 },
    { name: 'SEO 최적화 컨설팅', quantity: 2, unitPrice: 450000 },
  ],
  totalAmount: 2700000,
  validUntil: '2026-08-05',
  status: 'draft',
}
