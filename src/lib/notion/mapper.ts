import type { PageObjectResponse } from '@notionhq/client'

import type { Invoice, InvoiceItem } from '@/lib/types/invoice'
import { InvoiceMappingError } from './errors.ts'

/** title/rich_text 속성에서 표시용 평문 텍스트를 이어붙여 반환한다. */
function getPlainText(
  property: PageObjectResponse['properties'][string] | undefined
): string | undefined {
  if (!property) return undefined
  if (property.type === 'title') {
    return property.title.map(item => item.plain_text).join('') || undefined
  }
  if (property.type === 'rich_text') {
    return property.rich_text.map(item => item.plain_text).join('') || undefined
  }
  return undefined
}

/** number 속성 값을 반환한다(견적서 CSV상 총금액/단가/수량은 모두 Number 타입으로 확인됨). */
function getNumberValue(
  property: PageObjectResponse['properties'][string] | undefined
): number | undefined {
  if (property?.type === 'number') {
    return property.number ?? undefined
  }
  return undefined
}

/** date 속성의 시작일(ISO 문자열)을 반환한다. */
function getDateStart(
  property: PageObjectResponse['properties'][string] | undefined
): string | undefined {
  if (property?.type === 'date') {
    return property.date?.start ?? undefined
  }
  return undefined
}

/**
 * select 또는 status 속성의 선택된 옵션명을 반환한다.
 * 실제 Notion DB의 "상태" 속성은 Select가 아니라 Status 타입으로 확인됨(옵션: 대기/거절/승인).
 */
function getSelectOrStatusName(
  property: PageObjectResponse['properties'][string] | undefined
): string | undefined {
  if (property?.type === 'select') {
    return property.select?.name ?? undefined
  }
  if (property?.type === 'status') {
    return property.status?.name ?? undefined
  }
  return undefined
}

/**
 * Notion items DB 페이지 하나를 InvoiceItem으로 변환한다.
 * 필수 필드(항목명/수량/단가) 중 하나라도 없으면 undefined를 반환해 상위에서 누락 처리한다.
 */
function mapItemPage(page: PageObjectResponse): InvoiceItem | undefined {
  const name = getPlainText(page.properties['항목명'])
  const quantity = getNumberValue(page.properties['수량'])
  const unitPrice = getNumberValue(page.properties['단가'])
  if (name === undefined || quantity === undefined || unitPrice === undefined) {
    return undefined
  }
  return { name, quantity, unitPrice }
}

/**
 * Notion 견적서 페이지 + 품목 페이지 목록을 Invoice로 매핑한다.
 * 필수 필드가 누락되면 InvoiceMappingError를 던진다(src/lib/types/invoice.ts 매핑표 기준).
 */
export function mapNotionPageToInvoice(
  page: PageObjectResponse,
  itemPages: PageObjectResponse[]
): Invoice {
  const missingFields: string[] = []

  const clientName = getPlainText(page.properties['클라이언트명'])
  if (clientName === undefined) missingFields.push('클라이언트명')

  const validUntil = getDateStart(page.properties['유효기간'])
  if (validUntil === undefined) missingFields.push('유효기간')

  const totalAmount = getNumberValue(page.properties['총금액'])
  if (totalAmount === undefined) missingFields.push('총금액')

  const statusOption = getSelectOrStatusName(page.properties['상태'])
  if (statusOption === undefined) missingFields.push('상태')

  const items: InvoiceItem[] = []
  itemPages.forEach((itemPage, index) => {
    const item = mapItemPage(itemPage)
    if (item === undefined) {
      missingFields.push(`항목[${index}](항목명/수량/단가)`)
      return
    }
    items.push(item)
  })

  if (missingFields.length > 0) {
    throw new InvoiceMappingError(missingFields)
  }

  // 실제 Notion "상태"(Status 타입) 옵션은 대기/거절/승인 3가지로 확인됨(Task 006).
  // 클라이언트에게 공개해도 되는 상태는 "승인" 뿐이라고 판단해 그 외(대기/거절/미확인 옵션)는
  // 모두 안전하게 draft(비공개)로 처리한다(화이트리스트 방식, fail-safe).
  const status = statusOption === '승인' ? 'published' : 'draft'

  return {
    id: page.id,
    clientName: clientName as string,
    items,
    totalAmount: totalAmount as number,
    validUntil: validUntil as string,
    managerName: undefined,
    status,
  }
}
