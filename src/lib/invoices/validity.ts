/** 견적서 유효기간 상태: 여유 있음 / 만료 임박(7일 이내) / 만료됨. */
export type ValidityStatus = 'valid' | 'expiring-soon' | 'expired'

// 만료 임박 기준일. PRD에 구체적인 수치가 명시되어 있지 않아 채택한 기본값(7일)이며,
// 이 값은 4단계 Task 010(만료 시 접근 차단)에서도 동일하게 재사용된다.
const EXPIRING_SOON_THRESHOLD_DAYS = 7
const ONE_DAY_MS = 24 * 60 * 60 * 1000

/**
 * 날짜를 "1970-01-01 UTC 기준 며칠째인지"의 정수로 변환한다.
 * 시각을 버리고 달력상 날짜만 비교하기 위한 헬퍼로, Date.UTC를 사용해
 * 로컬 Date 객체를 직접 연산할 때 발생할 수 있는 DST(썸머타임) 오차를 피한다.
 */
function toDayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / ONE_DAY_MS
  )
}

/**
 * validUntil(ISO 날짜 문자열, 예: "2026-07-22")과 현재 시각을 비교해 유효기간 상태를 계산한다.
 * 시분초는 무시하고 날짜 단위로만 비교한다(Notion "유효기간" 속성이 날짜만 담고 있어 시각 비교는 의미가 없음).
 * 타임존은 서버 실행 환경(KST)의 로컬 날짜를 기준으로 한다.
 */
export function getValidityStatus(
  validUntil: string,
  now: Date = new Date()
): ValidityStatus {
  const validUntilDate = new Date(`${validUntil.slice(0, 10)}T00:00:00`)
  const diffDays = toDayNumber(validUntilDate) - toDayNumber(now)

  if (diffDays < 0) return 'expired'
  if (diffDays <= EXPIRING_SOON_THRESHOLD_DAYS) return 'expiring-soon'
  return 'valid'
}
