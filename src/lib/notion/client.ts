import {
  Client,
  APIResponseError,
  APIErrorCode,
  isFullPage,
  type PageObjectResponse,
} from '@notionhq/client'

import { env } from '@/lib/env'

/** Notion invoices DB의 품목 relation 속성명(CSV 스키마 확인 완료, src/lib/types/invoice.ts 매핑표 참고). */
const ITEMS_RELATION_PROPERTY = '항목'

let cachedClient: Client | null = null

// 견적서는 발행 후 상태(승인/거절 등)가 자주 바뀌는 자료가 아니라는 운영 패턴을 고려해
// 60초에서 300초(5분)로 완화했다(Task 012). 담당자가 Notion에서 상태를 바꾼 뒤
// 클라이언트에게 반영되기까지 최대 5분의 지연이 생길 수 있다는 트레이드오프를 감수한
// 대신, Notion API 호출량을 1/5로 줄여 rate limit 리스크(PRD 10번)를 더 완화한다.
const NOTION_CACHE_REVALIDATE_SECONDS = 300

/**
 * Notion API 호출에 Next.js 캐시 옵션을 주입하는 fetch 래퍼.
 * revalidate 값만큼 응답을 캐싱해 Notion API rate limit 리스크(PRD 10번)를 완화한다.
 */
async function cachedFetch(
  url: string,
  init?: {
    method?: string
    headers?: Record<string, string>
    body?: string | FormData
  }
): Promise<Response> {
  return fetch(url, {
    ...init,
    next: { revalidate: NOTION_CACHE_REVALIDATE_SECONDS },
  })
}

/**
 * Notion 서버 전용 클라이언트를 싱글턴으로 초기화해 반환한다.
 * NOTION_API_KEY는 env.ts에서 optional로 관리되므로, 누락 시 여기서 명시적으로 실패시킨다.
 */
export function getNotionClient(): Client {
  if (cachedClient) return cachedClient
  if (!env.NOTION_API_KEY) {
    throw new Error(
      'NOTION_API_KEY가 설정되지 않았습니다. .env.local에 Notion Integration Secret을 등록하세요.'
    )
  }
  cachedClient = new Client({ auth: env.NOTION_API_KEY, fetch: cachedFetch })
  return cachedClient
}

/** Notion API 에러가 "존재하지 않는 페이지"(삭제됨/권한 없음 포함)인지 판별한다. */
export function isNotionObjectNotFound(error: unknown): boolean {
  return (
    error instanceof APIResponseError &&
    error.code === APIErrorCode.ObjectNotFound
  )
}

export interface NotionInvoiceData {
  page: PageObjectResponse
  itemPages: PageObjectResponse[]
}

/**
 * 견적서 페이지와 관련 품목(항목 relation) 페이지들을 함께 조회한다.
 * relation 속성은 관련 페이지 id만 담고 있어 품목 상세(항목명/수량/단가)는 별도 조회가 필요하다.
 */
export async function retrieveInvoiceWithItems(
  pageId: string
): Promise<NotionInvoiceData> {
  const notion = getNotionClient()

  const page = await notion.pages.retrieve({ page_id: pageId })
  if (!isFullPage(page)) {
    throw new Error('Notion 페이지 응답이 예상과 다릅니다(부분 응답).')
  }

  const relationProperty = page.properties[ITEMS_RELATION_PROPERTY]
  const itemIds =
    relationProperty?.type === 'relation'
      ? relationProperty.relation.map(relation => relation.id)
      : []

  const itemPages = await Promise.all(
    itemIds.map(async id => {
      const itemPage = await notion.pages.retrieve({ page_id: id })
      if (!isFullPage(itemPage)) {
        throw new Error('Notion 품목 페이지 응답이 예상과 다릅니다(부분 응답).')
      }
      return itemPage
    })
  )

  return { page, itemPages }
}
