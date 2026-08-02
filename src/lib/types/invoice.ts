/**
 * Notion 속성 ↔ 앱 필드 매핑표 (실제 Notion 데이터베이스 CSV 내보내기 기준으로 확정)
 *
 * | Notion 속성 (invoices DB)  | 타입      | 앱 필드                          | 비고 |
 * |----------------------------|-----------|-----------------------------------|------|
 * | (페이지 고유 ID)           | UUID      | id                                 | PRD 8번 "추측 불가능한 식별자" 요구사항 충족을 위해 "견적서 번호"(inv-001) 대신 페이지 UUID 사용 |
 * | 클라이언트명               | Text      | clientName                        |      |
 * | 항목 (relation → items)    | Relation  | items: InvoiceItem[]              | items DB에서 항목명/수량/단가 조회 |
 * | 총금액                     | Number    | totalAmount                       | Notion 상 통화 포맷(₩)은 표시용, API 원본은 숫자 |
 * | 유효기간                   | Date      | validUntil (ISO string)           |      |
 * | 상태                       | Status(Select 아님) | status: 'draft' \| 'published' | 실제 옵션은 대기/거절/승인 3가지(Task 006에서 API로 확인). "승인"만 published, 나머지(대기/거절/미확인 옵션)는 모두 draft로 매핑(화이트리스트, fail-safe) |
 * | (속성 없음)                | -         | managerName?: string              | 실제 Notion invoices DB에 담당자 속성이 없어 optional. 속성이 추가되면 필수 전환 검토 |
 *
 * items DB: 항목명 → name, 수량 → quantity, 단가 → unitPrice
 * (금액은 quantity * unitPrice로 앱에서 계산 가능하므로 별도 필드로 두지 않음)
 *
 * "견적서 번호"(inv-001), "발행일" 속성은 PRD 6번 데이터 모델 범위 밖이라 이번 타입에 포함하지 않음.
 */
export interface InvoiceItem {
  name: string
  quantity: number
  unitPrice: number
}

export interface Invoice {
  id: string
  clientName: string
  items: InvoiceItem[]
  totalAmount: number
  validUntil: string
  managerName?: string
  status: 'draft' | 'published'
}
