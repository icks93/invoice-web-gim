import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { PageObjectResponse } from '@notionhq/client'

import { mapNotionPageToInvoice } from './mapper.ts'
import { InvoiceMappingError } from './errors.ts'

// 실제 Notion API 응답에서 확인한 속성 타입 그대로 구성한 fixture(Task 006에서 검증).
// PageObjectResponse의 모든 필드를 채우지 않고 매퍼가 실제로 읽는 필드만 채운 뒤 캐스팅한다.
function buildInvoicePage(
  overrides: Record<string, unknown> = {}
): PageObjectResponse {
  return {
    id: 'invoice-page-id',
    properties: {
      클라이언트명: {
        type: 'rich_text',
        rich_text: [{ plain_text: 'abc' }],
      },
      유효기간: {
        type: 'date',
        date: { start: '2026-07-22', end: null, time_zone: null },
      },
      총금액: { type: 'number', number: 2000000 },
      상태: { type: 'status', status: { name: '승인' } },
      ...overrides,
    },
  } as unknown as PageObjectResponse
}

function buildItemPage(
  name: string,
  quantity: number,
  unitPrice: number
): PageObjectResponse {
  return {
    id: `item-${name}`,
    properties: {
      항목명: { type: 'title', title: [{ plain_text: name }] },
      수량: { type: 'number', number: quantity },
      단가: { type: 'number', number: unitPrice },
    },
  } as unknown as PageObjectResponse
}

test('정상 페이지 + 품목 -> Invoice로 매핑, 승인 상태는 published', () => {
  const page = buildInvoicePage()
  const items = [buildItemPage('web 디자인', 1, 3000000)]

  const invoice = mapNotionPageToInvoice(page, items)

  assert.equal(invoice.id, 'invoice-page-id')
  assert.equal(invoice.clientName, 'abc')
  assert.equal(invoice.validUntil, '2026-07-22')
  assert.equal(invoice.totalAmount, 2000000)
  assert.equal(invoice.status, 'published')
  assert.deepEqual(invoice.items, [
    { name: 'web 디자인', quantity: 1, unitPrice: 3000000 },
  ])
})

test('상태가 대기/거절이면 draft로 매핑(화이트리스트, fail-safe)', () => {
  const draft = mapNotionPageToInvoice(
    buildInvoicePage({ 상태: { type: 'status', status: { name: '대기' } } }),
    []
  )
  assert.equal(draft.status, 'draft')

  const rejected = mapNotionPageToInvoice(
    buildInvoicePage({ 상태: { type: 'status', status: { name: '거절' } } }),
    []
  )
  assert.equal(rejected.status, 'draft')
})

test('필수 필드(클라이언트명) 누락 시 InvoiceMappingError', () => {
  const page = buildInvoicePage({
    클라이언트명: { type: 'rich_text', rich_text: [] },
  })

  assert.throws(
    () => mapNotionPageToInvoice(page, []),
    (error: unknown) => {
      assert.ok(error instanceof InvoiceMappingError)
      assert.ok(error.missingFields.includes('클라이언트명'))
      return true
    }
  )
})

test('품목 페이지의 필수 필드(단가) 누락 시 InvoiceMappingError', () => {
  const page = buildInvoicePage()
  const badItem = {
    id: 'item-broken',
    properties: {
      항목명: { type: 'title', title: [{ plain_text: '누락품목' }] },
      수량: { type: 'number', number: 1 },
      단가: { type: 'number', number: null },
    },
  } as unknown as PageObjectResponse

  assert.throws(
    () => mapNotionPageToInvoice(page, [badItem]),
    (error: unknown) => {
      assert.ok(error instanceof InvoiceMappingError)
      return true
    }
  )
})
