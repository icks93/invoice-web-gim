import { test } from 'node:test'
import assert from 'node:assert/strict'

import { normalizeUuid } from './uuid.ts'

test('대시 포함 UUID는 그대로(소문자화) 정규화', () => {
  assert.equal(
    normalizeUuid('3A9ACAF0-E8F4-8092-AD2A-E26B324044A7'),
    '3a9acaf0-e8f4-8092-ad2a-e26b324044a7'
  )
})

test('대시 없는 32자 id는 대시를 삽입해 정규화', () => {
  assert.equal(
    normalizeUuid('3a9acaf0e8f48092ad2ae26b324044a7'),
    '3a9acaf0-e8f4-8092-ad2a-e26b324044a7'
  )
})

test('형식이 아닌 짧은 문자열은 null', () => {
  assert.equal(normalizeUuid('not-a-uuid'), null)
})

test('16진수가 아닌 문자가 섞이면 null', () => {
  assert.equal(normalizeUuid('zzzzzzzz-zzzz-zzzz-zzzz-zzzzzzzzzzzz'), null)
})

test('빈 문자열은 null', () => {
  assert.equal(normalizeUuid(''), null)
})
