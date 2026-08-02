import type { Invoice } from '@/lib/types/invoice'
import { InvoiceMappingError } from '@/lib/notion/errors'

// Notion 페이지 → Invoice 매핑 함수 골격. 실제 매핑 로직과 InvoiceMappingError 사용은 Task 006에서 구현한다.
export function mapNotionPageToInvoice(page: unknown): Invoice {
  void page
  void InvoiceMappingError
  throw new Error('Not implemented: Task 006에서 구현')
}
