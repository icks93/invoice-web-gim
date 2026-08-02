import { test } from 'node:test'
import assert from 'node:assert/strict'

import { getValidityStatus } from './validity.ts'

// 2026-08-02(일) 10:00 KST를 기준 시각으로 고정해 경계값을 검증한다.
// (Task 009-1 통합 테스트에서 Playwright MCP로 수기 검증한 값과 동일)
const NOW = new Date(2026, 7, 2, 10, 0, 0)

test('8일 뒤 만료 -> valid', () => {
  assert.equal(getValidityStatus('2026-08-10', NOW), 'valid')
})

test('정확히 7일 뒤 만료 -> expiring-soon(경계값)', () => {
  assert.equal(getValidityStatus('2026-08-09', NOW), 'expiring-soon')
})

test('오늘이 만료일 -> expiring-soon', () => {
  assert.equal(
    getValidityStatus('2026-08-02', new Date(2026, 7, 2, 23, 59, 0)),
    'expiring-soon'
  )
})

test('자정 직후 하루 지남 -> expired', () => {
  assert.equal(
    getValidityStatus('2026-08-01', new Date(2026, 7, 2, 0, 0, 1)),
    'expired'
  )
})

test('많이 지남 -> expired', () => {
  assert.equal(getValidityStatus('2026-07-20', NOW), 'expired')
})
