// 대시 유무 모두 허용하는 UUID 형식(Notion 페이지 id 형식과 일치, ROADMAP 3단계 Task 007)
const UUID_PATTERN =
  /^([0-9a-f]{8})-?([0-9a-f]{4})-?([0-9a-f]{4})-?([0-9a-f]{4})-?([0-9a-f]{12})$/i

/** 대시 없는 32자 id도 표준 UUID(8-4-4-4-12) 형태로 정규화한다. 형식이 아니면 null을 반환한다. */
export function normalizeUuid(id: string): string | null {
  const match = id.match(UUID_PATTERN)
  if (!match) return null
  return match.slice(1, 6).join('-').toLowerCase()
}
