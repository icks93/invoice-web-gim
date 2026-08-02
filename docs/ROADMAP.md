# 견적서 웹 뷰어 개발 로드맵

Notion에 입력한 견적서를 클라이언트가 로그인 없이 링크로 확인하고 PDF로 저장할 수 있게 한다.

## 개요

**견적서 웹 뷰어**는 Notion을 계속 입력 도구로 사용하고 싶은 내부 담당자와, 로그인 없이 견적서를 확인·저장하고 싶은 외부 클라이언트를 위한 최소 파이프라인(Notion 입력 → 웹 조회 → PDF 저장) MVP 서비스입니다. 다음 기능을 제공합니다:

- **Notion API 연동**: Notion 데이터베이스에 입력된 견적서 데이터를 서버에서 조회 (별도 관리자 화면 없음)
- **견적서 웹 뷰어**: `/invoices/[id]` 읽기 전용 페이지에서 품목·수량·단가·합계·유효기간·담당자 정보 렌더링
- **PDF 다운로드**: 브라우저 `window.print()` 기반으로 견적서를 PDF 파일로 저장
- **UUID 기반 접근 제어**: 추측 불가능한 식별자로 URL 접근을 제한하고, 유효기간 만료 견적서를 안내/차단

## 개발 워크플로우

1. **작업 계획**
   - 기존 코드베이스를 학습하고 현재 상태를 파악
   - 새로운 작업을 포함하도록 `ROADMAP.md` 업데이트
   - 우선순위 작업은 마지막 완료된 작업 다음에 삽입

2. **작업 생성**
   - 기존 코드베이스를 학습하고 현재 상태를 파악
   - `/tasks` 디렉토리에 새 작업 파일 생성
   - 명명 형식: `XXX-description.md` (예: `001-app-structure.md`)
   - 고수준 명세서, 관련 파일, 수락 기준, 구현 단계 포함
   - **Notion 연동, PDF 생성, 접근 제어 등 API/비즈니스 로직 작업 시 "## 테스트 체크리스트" 섹션 필수 포함 (Playwright MCP 테스트 시나리오 작성)**
   - **테스트 체크리스트는 정상 케이스뿐 아니라 실패/예외 케이스(네트워크 오류, 잘못된 입력, 권한 없음 등)와 경계값 케이스(빈 값·최대치·만료 시점 등)를 모두 포함해야 함**
   - 예시를 위해 `/tasks` 디렉토리의 마지막 완료된 작업 참조. 이러한 예시들은 완료된 작업이므로 내용이 완료된 작업의 최종 상태를 반영함. 새 작업의 경우, 문서에는 빈 박스와 변경 사항 요약이 없어야 함. 초기 상태의 샘플로 `000-sample.md` 참조.

3. **작업 구현**
   - 작업 파일의 명세서를 따름
   - 기능과 기능성 구현
   - **API 연동 및 비즈니스 로직(Notion 연동, PDF 다운로드, 접근 제어 등) 구현 시, 정상/에러·예외/경계값(빈 값·최대치 등) 시나리오를 모두 포함한 테스트를 Playwright MCP로 꼼꼼히 수행 필수**
   - 각 단계 후 작업 파일 내 단계 진행 상황 업데이트
   - 구현 완료 → Playwright MCP 테스트 실행 → 실패 시 원인 파악 후 코드 수정 → 재테스트, **통과할 때까지 이 루프를 반복** (테스트를 실행하지 않았거나 실패한 상태로는 다음 단계로 넘어갈 수 없음)
   - 테스트 통과 확인 후 다음 단계로 진행
   - 각 단계 완료 후 중단하고 추가 지시를 기다림

4. **로드맵 업데이트**
   - 로드맵에서 완료된 작업을 ✅로 표시
   - **API 연동/비즈니스 로직 Task는 Playwright MCP 테스트 통과 근거(테스트 결과 요약 또는 "Playwright MCP 테스트 통과" 문구)가 해당 Task 파일에 기록되어 있어야 ✅로 표시 가능. 테스트가 실패했거나 실행되지 않은 상태로는 완료 처리 불가**

## 현재 상태 메모

- Next.js 15.5.3 App Router + Turbopack, React 19.1.0, TailwindCSS v4 + shadcn/ui(new-york) 스타터 기반으로 초기화됨. (2026-08-02: Next.js 16.2.12, React 19.2.8로 업그레이드 — ESLint flat config를 `eslint-config-next/core-web-vitals`+`/typescript` 네이티브 export 방식으로 전환, `next dev`/`next build`에서 `--turbopack` 플래그 제거(v16부터 기본값), 그 외 코드 변경 없음)
- `Header`/`Footer`/`MainNav`/`MobileNav`/`ThemeToggle` 등 공통 레이아웃 골격과 홈(`src/app/page.tsx`)이 견적서 뷰어 서비스에 맞게 정리되어 있음 (로그인/회원가입 페이지, 마케팅 랜딩 섹션은 Out of Scope로 이미 제거됨).
- `src/lib/env.ts`의 Zod 기반 환경변수 스키마에 `NOTION_API_KEY`, `NOTION_DATABASE_ID`가 **optional 필드로** 추가됨 (Notion 미연동 상태에서도 `env.parse` 성공 — 3단계에서 필수 전환 검토).
- `/invoices/[id]` 라우트(`page.tsx`/`loading.tsx`/`not-found.tsx`), `/invoices` 인덱스(홈으로 `redirect`), `src/lib/types/invoice.ts`, `src/lib/notion/`(`client.ts`/`mapper.ts` 스텁, `errors.ts`)가 1단계에서 생성 완료됨.
- **실제 Notion DB 스키마 확인 결과 반영(Task 002)**: PRD 6번의 가정 기반 데이터 모델을 사용자 제공 CSV 내보내기로 보정함.
  - `Invoice.id`는 Notion 페이지 **UUID**를 사용 (CSV의 "견적서 번호" 문자열은 미사용 — PRD 8번 "추측 불가능한 식별자" 요구사항 충족).
  - 실제 invoices DB에 **담당자 속성이 없어** `managerName?: string` optional로 확정 (PRD 예시의 필수 필드에서 변경).
  - `status`는 실제 Select 옵션 전체가 미확인 상태라 **임시 매핑**(`'대기' → draft`, 그 외 → `published`) — Task 006에서 실제 옵션 확인 후 재검증 필요.
- `@notionhq/client` 등 Notion SDK, PDF 관련 의존성은 `package.json`에 아직 설치되어 있지 않음 (Task 006에서 설치).
- **2단계 완료(Task 003~005)**: `src/lib/dummy/invoice.ts` 더미 데이터와 `src/components/invoices/` 하위 6개 UI 컴포넌트(Header/ItemsTable/Summary/StatusBadge/ValidityBadge/PdfDownloadButton)로 `/invoices/[id]` 페이지 UI를 완성하고, `globals.css`에 `@media print` 규칙을 채웠음. 여전히 더미 데이터 기반이며 API 호출·상태 계산·클릭 실동작은 3단계(Task 006/008/009)에서 대체됨.
- **3단계(Task 006~009-1) 완료**: `@notionhq/client` 설치, `src/lib/notion/client.ts`(`getNotionClient` 싱글턴 + `next.revalidate=60` 캐싱 + `retrieveInvoiceWithItems`)·`mapper.ts`(`mapNotionPageToInvoice`) 실구현, `page.tsx`가 `dummyInvoice` 대신 실제 Notion 데이터를 렌더링. `src/app/invoices/[id]/error.tsx` 신규 추가(매핑 실패 등 예외 처리, 기존엔 error boundary가 전혀 없었음). PDF 다운로드 버튼은 `window.print()`로 실동작 연결. `src/lib/invoices/validity.ts`의 `getValidityStatus()`로 유효/임박/만료 배너·뱃지 실동작.
  - **⚠️ `status` 매핑 정정(Task 006에서 실제 API로 확인)**: 실제 Notion "상태" 속성은 PRD/기존 문서가 가정한 **Select가 아니라 Status 타입**이며, 옵션은 **대기/거절/승인** 3가지. 위 "`'대기' → draft`, 그 외 → `published`" 임시 매핑은 부정확했던 것으로 확인되어 폐기하고, **"승인"만 `published`, 나머지(대기/거절/미확인 옵션)는 모두 `draft`**로 화이트리스트 방식(fail-safe) 재설계함. `src/lib/types/invoice.ts` 매핑표도 갱신 완료.
  - UUID 형식 검증(대시 유무 모두 허용) + 미존재/`draft` 견적서 차단을 모두 기존 `not-found.tsx`로 통일(Task 007).
  - Task 009-1 통합 테스트로 만료돼도 조회는 차단되지 않음(안내만)을 재확인 — **실제 차단은 4단계 Task 010 범위**.

## 🗺️ 개발 순서 개요

프로젝트는 아래 **5단계** 순서로 진행합니다. 각 단계는 이전 단계의 결과물을 전제로 하므로, 반드시 이 순서를 지켜야 합니다 (구조 우선 접근법: 골격 → 공통 모듈 → 핵심 기능 → 추가 기능 → 최적화/배포).

| 단계 | 이름                           | 핵심 작업                                           | 예상 소요 | 완료 기준(요약)                                     |
| ---- | ------------------------------ | --------------------------------------------------- | --------- | --------------------------------------------------- |
| 1    | 프로젝트 초기 설정 (골격 구축) | 라우팅·타입·Notion 연동 골격                        | 2~3일     | 모든 라우트가 에러 없이 렌더링 + 빌드/타입체크 통과 |
| 2    | 공통 모듈/컴포넌트 개발        | UI 컴포넌트, 더미 데이터 기반 페이지, 프린트 스타일 | 4~5일     | 더미 데이터로 전체 화면 UI 완성, 반응형 확인        |
| 3    | 핵심 기능 개발                 | Notion 실연동, 접근 제어, PDF 다운로드, 유효기간    | 1.5~2주   | P0 기능 전부 동작 + Playwright MCP 테스트 전부 통과 |
| 4    | 추가 기능 개발                 | 만료 시 접근 차단, 조회/다운로드 로그               | 3~4일     | P2 기능 동작 확인 및 테스트 통과                    |
| 5    | 최적화 및 배포                 | 성능 최적화, CI, 배포/모니터링                      | 3~5일     | 빌드/배포 성공, KPI 측정 체계 구축                  |

> 총 예상 기간: 약 3~4주 (MVP 기준 1인 개발 가정, 병렬 작업 시 단축 가능)

**📅 최종 업데이트**: 2026-08-02
**📊 진행 상황**: 전체 15/15 Tasks 완료(코드·문서 기준) — 실제 프로덕션 배포만 사용자 확인 후 진행 필요(`docs/deployment.md` 참고)

## 개발 단계

### 1단계: 프로젝트 초기 설정 (골격 구축) ✅

**이 단계에서 할 작업**

- 전체 라우트 구조와 빈 페이지 생성
- 데이터 타입·인터페이스 정의
- Notion 연동 골격(클라이언트/매퍼 함수 시그니처) 준비

**왜 이 순서로 해야 하는가**

- 이후의 모든 단계(UI 개발, 핵심 기능 구현)가 라우트와 타입 위에서 진행되므로, 골격이 먼저 확정돼야 이후 작업을 병렬로 진행할 수 있습니다.
- 타입을 가장 먼저 정의하면 컴포넌트·비즈니스 로직 구현 단계에서 타입 불일치로 인한 재작업을 줄일 수 있습니다.

**예상 소요 시간**: 2~3일

**완료 기준**

- ✅ `/invoices/[id]` 등 모든 라우트가 빈 화면이라도 에러 없이 렌더링됨 (`npm run build` 라우트 테이블에 정적 `/invoices`, 동적 `/invoices/[id]` 정상 생성)
- ✅ `Invoice`/`InvoiceItem` 타입이 실제 Notion DB 스키마와 일치 (PRD 6번 가정 모델을 실제 CSV 스키마로 보정 — PRD에 명시된 "실제 스키마 공유 시 매핑표 확정" 절차 이행)
- ✅ Notion 연동 골격 함수 시그니처가 존재함 (실제 구현은 3단계)

- **Task 001: 견적서 라우팅 구조 및 레이아웃 골격 설정** ✅ - 완료
  - ✅ `src/app/invoices/[id]/page.tsx`, `loading.tsx`, `not-found.tsx` 생성 (page는 Next.js 15의 async `params` 규칙에 맞춰 `await params` 사용, id 값만 노출하는 임시 안내 텍스트)
  - ✅ `/invoices/[id]` 최소 레이아웃 골격 연결 (기존 `Header`/`Footer`/`Container` 재사용)
  - ✅ `loading.tsx`에 기존 shadcn/ui `Skeleton` 컴포넌트를 재사용한 스켈레톤 적용
  - ✅ `not-found.tsx`에 "존재하지 않거나 비공개 견적서입니다" 안내 + 홈 링크 구현 (PRD 8번 보안 요구사항 반영 — 견적서 존재 여부를 노출하지 않음)
  - ✅ 홈(`/`) 페이지의 안내 문구와 실제 라우트 구조 정합성 확인
  - ✅ `/invoices` 인덱스 접근 시 처리 방침 확정: `redirect('/')` (관리자 대시보드가 없는 서비스 특성상 인덱스 노출이 무의미 — PRD에 직접 근거가 없는 판단이라는 점을 코드 주석에 명시)
  - ✅ 프린트 전용 레이아웃을 위해 `src/app/globals.css`에 빈 `@media print` 블록 자리 확보 (실제 규칙은 Task 005)
  - ✅ `npm run build` / typecheck / lint 통과 확인

- **Task 002: 데이터 모델·타입 정의 및 Notion 연동 골격 설계** ✅ - 완료
  - ✅ `src/lib/types/invoice.ts`에 `InvoiceItem`, `Invoice` 인터페이스 정의 (`clientName`, `items`, `totalAmount`, `validUntil`, `managerName?`, `status`)
  - ✅ 사용자 제공 Notion DB CSV 내보내기로 PRD 6번의 가정 기반 데이터 모델을 **실제 스키마 기준으로 보정**하고, 차이점은 사용자 확인 후 확정
  - ✅ `Invoice.id`는 Notion 페이지 **UUID**로 확정 (CSV의 "견적서 번호" 문자열 미사용 — PRD 8번 "추측 불가능한 식별자" 요구사항과 일치)
  - ✅ `managerName`은 실제 invoices DB에 해당 속성이 없어 **optional(`managerName?: string`)로 변경** (PRD 예시의 필수 필드에서 하향 조정, 속성 추가 시 필수 전환 검토)
  - ✅ `status`는 실제 Select 옵션 전체가 미확인 상태라 **임시 매핑**(`'대기' → draft`, 그 외 → `published`)으로 구현하고, Task 006에서 실제 옵션 확인 후 재검증이 필요하다는 주석을 코드에 남김
  - ✅ Notion 속성 ↔ 앱 내부 필드 매핑표를 `src/lib/types/invoice.ts`의 JSDoc으로 문서화
  - ✅ `src/lib/notion/client.ts`, `src/lib/notion/mapper.ts`를 미구현 스텁(함수 시그니처)으로 생성 (`@notionhq/client` 미설치 상태, 실제 API 호출은 3단계)
  - ✅ `src/lib/env.ts`의 Zod 스키마에 `NOTION_API_KEY`, `NOTION_DATABASE_ID`를 **optional 필드**로 추가 (서버 전용, 클라이언트 번들 미노출 / 환경변수 없이도 `env.parse` 성공 확인)
  - ✅ 매핑 실패(필수 필드 누락) 시 사용할 `InvoiceMappingError`를 `src/lib/notion/errors.ts`에 정의
  - ✅ typecheck / lint / `npm run build` 통과 확인
  - ℹ️ 이 단계는 타입·스텁 정의만 포함하고 실제 API 호출 로직이 없어 Playwright MCP E2E 테스트 대상이 아님 (Notion 실연동 테스트는 Task 006에서 수행)

### 2단계: 공통 모듈/컴포넌트 개발 ✅

**이 단계에서 할 작업**

- 더미 데이터를 활용한 견적서 UI 컴포넌트 라이브러리 구현
- 웹뷰어 페이지 전체 UI 및 반응형 레이아웃 완성
- PDF 프린트 스타일 마감

**왜 이 순서로 해야 하는가**

- 실제 데이터 연동(3단계) 전에 UI를 더미 데이터로 먼저 완성하면 UI 개발과 이후 API 개발이 서로의 진행을 막지 않고, UI 변경이 비즈니스 로직에 영향을 주지 않습니다.
- 디자인·레이아웃 이슈를 데이터 연동 전에 미리 발견해 手戻り(재작업)를 줄입니다.

**예상 소요 시간**: 4~5일

**완료 기준**

- ✅ 모든 화면이 더미 데이터로 최종 디자인과 동일하게 렌더링됨
- ✅ 모바일/태블릿/데스크톱 반응형이 확인됨
- ✅ 인쇄(프린트) 시 레이아웃이 깨지지 않음

- **Task 003: 견적서 UI 컴포넌트 라이브러리 구현** ✅ - 완료
  - ✅ `src/lib/dummy/invoice.ts`에 `Invoice` 타입을 만족하는 더미 견적서 데이터 작성 (published/draft 2건, 담당자 유무 케이스 포함)
  - ✅ 견적서 헤더(고객사명, 담당자), 품목 테이블(수량/단가/소계), 합계 요약 컴포넌트 구현 (`src/components/invoices/`)
  - ✅ 상태(`draft`/`published`) 뱃지, 유효기간 표시 컴포넌트 구현 (shadcn/ui `Badge`, `Table`, `Separator` 활용)
  - ✅ PDF 다운로드 버튼 UI (클릭 동작은 placeholder, `status` prop으로 로딩 UI만 전환, 실제 동작은 3단계 Task 008)
  - ✅ 모든 컴포넌트 props는 `src/lib/types/invoice.ts`의 `Invoice`/`InvoiceItem` 타입을 재정의 없이 그대로 사용
  - ✅ typecheck / lint 통과 확인

- **Task 004: 견적서 웹뷰어 페이지 UI 및 반응형 레이아웃 완성 (더미 데이터)** ✅ - 완료
  - ✅ `/invoices/[id]/page.tsx`에 Task 003 컴포넌트를 조합해 더미 데이터로 전체 페이지 UI 완성 (id는 표시용으로만 사용, API 호출 없음)
  - ✅ `loading.tsx`에 스켈레톤 UI를 실제 레이아웃 구조에 맞춰 정교화 (shadcn/ui `Skeleton`)
  - ✅ 모바일/태블릿/데스크톱 반응형 레이아웃 구현 및 뷰포트 확인 (Playwright로 데스크톱/모바일 렌더링 검증, PRD 8번 접근성/반응형, P1)
  - ✅ 유효기간 만료 임박/만료 상태에 대한 안내 배너 UI 목업 (실제 날짜 계산 로직은 3단계 Task 009)
  - ✅ `not-found.tsx`의 "존재하지 않거나 비공개 견적서" 안내 UI 확인 (기존 구현이 요구사항과 일치해 유지)
  - ✅ `npm run build` 통과 확인 (`/invoices/[id]` 라우트 정상 생성)

- **Task 005: PDF 프린트 스타일 및 다운로드 버튼 UI 마감** ✅ - 완료
  - ✅ `@media print` CSS로 헤더/푸터/네비게이션/버튼/토스트 등 비인쇄 요소 숨김 처리, `@page` 여백 및 표 `page-break-inside: avoid` 규칙 작성
  - ✅ 인쇄 시 흑백 강제(배경/텍스트 색상 고정)·폰트 크기 등 출력 레이아웃 다듬기
  - ✅ PDF 다운로드 버튼에 `status` prop 기반 로딩 스피너 상태 UI 목업 추가 (클릭 로직·완료 토스트 호출은 Task 008로 TODO 이전)
  - ℹ️ 실제 브라우저 인쇄 미리보기 검증은 Playwright의 media emulation 제약으로 CSS 코드 리뷰로만 확인됨 — 필요 시 실브라우저 Ctrl+P 재확인 권장

### 3단계: 핵심 기능 개발 ✅

**이 단계에서 할 작업**

- Notion API 실연동 및 데이터 매핑
- UUID 기반 접근 제어
- PDF 다운로드 실동작
- 유효기간 표시 로직
- 핵심 기능 통합 테스트

**왜 이 순서로 해야 하는가**

- PRD의 P0(필수) 기능이 이 단계에 집중되어 있어, MVP의 실제 가치(Notion 입력 → 웹 조회 → PDF 저장)가 여기서 완성됩니다.
- 1~2단계에서 골격과 UI가 이미 준비돼 있으므로, 이 단계는 온전히 외부 연동·비즈니스 로직 구현에 집중할 수 있습니다.

**예상 소요 시간**: 1.5~2주

**완료 기준**

- ✅ Notion 데이터베이스의 실제 견적서가 웹에서 정상 조회됨
- ✅ 추측 불가능한 UUID가 아니면 접근 불가, draft 상태는 비공개 처리됨
- ✅ PDF 다운로드(인쇄) 버튼이 실제로 동작함
- ✅ 관련 Task의 Playwright MCP 테스트(정상/에러/경계값 케이스)가 모두 통과함

- **Task 006: Notion API 연동 및 실데이터 조회 구현** ✅ - 완료
  - ✅ `@notionhq/client`(v5.23.3) 설치 및 `src/lib/notion/client.ts`에서 서버 전용 클라이언트(`getNotionClient` 싱글턴) 초기화
  - ✅ `src/lib/notion/mapper.ts`에서 Notion 데이터베이스 속성 → `Invoice`/`InvoiceItem` 매핑 함수(`mapNotionPageToInvoice`) 구현, 필수 필드 누락 시 `InvoiceMappingError` 검증 에러 처리 (PRD 10번 리스크 대응)
  - ✅ `/invoices/[id]/page.tsx`의 더미 데이터를 Notion API 실제 호출(`retrieveInvoiceWithItems`)로 교체 (Server Component 내부에서 호출, 클라이언트에 API 키 미노출)
  - ✅ Notion SDK의 `fetch` 옵션을 오버라이드해 `next: { revalidate: 60 }` 캐싱 적용, Notion API rate limit 리스크 완화
  - ✅ `src/app/invoices/[id]/error.tsx` 신규 추가 — 매핑 실패 등 예외 발생 시 내부 정보 노출 없이 안내하는 라우트 세그먼트 error boundary(기존엔 프로젝트 전체에 error.tsx가 전혀 없었음)
  - ⚠️ **중요 정정**: 실제 Notion API로 스키마를 직접 조회한 결과 "상태" 속성은 PRD/1단계 문서가 가정한 **Select가 아니라 Status 타입**이며 옵션은 **대기/거절/승인** 3가지로 확인됨 (`'대기' → draft`, 그 외 → `published` 임시 매핑은 부정확했음). "승인"만 `published`, 나머지는 모두 `draft`로 매핑하는 화이트리스트 방식으로 재설계(`getSelectOrStatusName`), `src/lib/types/invoice.ts` 매핑표도 갱신
  - ✅ Playwright MCP로 실제 Notion 페이지 ID 접속 → 클라이언트명/품목 3건/합계/유효기간 정상 렌더링 E2E 테스트 (사용자 승인 하에 테스트 견적서 상태를 승인↔대기로 전환하며 검증 후 원복)
  - ✅ Playwright MCP로 존재하지 않는 UUID(`object_not_found`) 및 필수 필드 누락 데이터(임시 테스트 분기로 검증 후 제거) 접근 시 에러 처리(`error.tsx`) 테스트
  - ✅ `npm run typecheck`/`lint`/`build` 통과 확인

- **Task 007: UUID 기반 접근 제어 구현** ✅ - 완료
  - ✅ 견적서 식별자를 UUID 형식(대시 유무 모두 허용, `normalizeUuid`로 정규화)으로 검증하는 라우트 파라미터 검증 로직 추가, 형식 불일치 시 Notion 호출 없이 즉시 `notFound()`
  - ✅ 존재하지 않는 ID(`object_not_found`), 형식이 올바르지 않은 ID 접근 시 `notFound()` 처리
  - ✅ `status`가 `draft`인 견적서(승인 아닌 모든 상태)는 클라이언트에게 비공개 처리 (published만 노출), 세 가지 차단 케이스 모두 기존 `not-found.tsx`로 통일해 신규 에러 페이지 없이 재사용
  - ✅ Playwright MCP로 (a) 정상(승인) UUID, (b) 형식 오류 id, (c) 존재하지 않는 UUID, (d) draft(대기) 상태 견적서 접근 시나리오 각각 테스트 — 네 경우 모두 동일한 문구만 노출되어 상태를 구분할 수 없음을 확인
  - ✅ `npm run typecheck`/`lint`/`build` 통과 확인

- **Task 008: PDF 다운로드 기능(window.print) 실동작 구현** ✅ - 완료
  - ✅ PDF 다운로드 버튼 클릭 시 `window.print()` 트리거로 실제 동작 연결 (`window.print()`는 동기 호출이라 지연이 없어 기존 `status`(idle/loading) prop과 `Spinner` UI는 제거해 단순화)
  - ✅ Task 005의 프린트 CSS를 Playwright `emulateMedia('print')` 스크린샷으로 처음 실제 검증 — 헤더/푸터/nav/버튼/토스트 숨김, 카드 장식 제거, 표 레이아웃 정상 확인되어 별도 보정 불필요
  - ✅ Playwright MCP로 다운로드 버튼 클릭 → `window.print` 호출(스텁으로 검증, OS 인쇄 대화상자는 자동화 특성상 스텁 처리) 테스트
  - ✅ Playwright MCP로 연속 클릭 시(취소 후 재클릭 상황 대응) 매번 정상적으로 재호출됨을 테스트
  - ✅ `npm run typecheck`/`lint` 통과 확인

- **Task 009: 견적서 유효기간 표시 로직 구현 (P1)** ✅ - 완료
  - ✅ `src/lib/invoices/validity.ts`에 `getValidityStatus(validUntil, now?)` 순수 함수 신규 작성 — `validUntil`과 현재 시각을 비교해 `valid`/`expiring-soon`(7일 이내, 상수화)/`expired` 3상태 계산
  - ✅ Task 004에서 목업한 고정 배너를 `validityStatus`에 따른 조건부 렌더링(expired=빨강 배너, expiring-soon=기존 amber 배너, valid=배너 미노출)으로 교체, `InvoiceValidityBadge`에도 상태별 색상/아이콘 반영
  - ✅ 타임존 처리 방침 확정: 서버 실행 환경(KST) 로컬 날짜 기준, `Date.UTC` 기반 day-number 비교로 DST/시각 오차 없이 날짜 단위로만 비교(시분초 무시)
  - ✅ Playwright MCP로 실제 Notion 데이터(사용자 승인 하에 테스트 견적서를 승인 상태로 임시 전환 후 원복)로 만료 배너·뱃지 렌더링 종단 검증 + 경계값 5케이스(8일 전/정확히 7일/당일/자정 직후 하루 지남/많이 지남) 단위 테스트로 valid/expiring-soon/expired 전체 분기 확인
  - ✅ `npm run typecheck`/`lint`/`build` 통과 확인

- **Task 009-1: 핵심 기능 통합 테스트** ✅ - 완료
  - ✅ Playwright MCP로 전체 사용자 플로우를 한 세션에서 종단 검증: published 견적서 접속 → 클라이언트명/품목 3건/합계 정상 렌더링 → PDF 다운로드 버튼 클릭 → `window.print` 호출
  - ✅ Notion API 연동(006)·접근 제어(007)·유효기간(009) 간 상호작용 검증: 실제 유효기간이 지난 published 견적서에서 만료 배너·뱃지가 노출되면서도 조회 자체는 차단되지 않음을 확인(안내만 하는 3단계와 실제 차단하는 4단계 Task 010의 경계가 코드에 정확히 반영됨)
  - ✅ 신규 코드 변경 없이 에러/엣지케이스(draft 견적서, 형식 오류 id, 존재하지 않는 UUID) 회귀 재검증 — 셋 다 기존 로직 그대로 정상 통과
  - ℹ️ **참고(Task 012 캐싱 튜닝 시 확인)**: dev 서버 재시작 직후 Notion 데이터 변경분이 `next.revalidate=60` 메모리 캐시 때문에 잠깐 반영 안 되는 현상 발견(디스크 캐시 삭제만으로는 해소 안 되고 서버 재시작 필요) — 코드 버그 아님, dev 환경 캐싱 특성
  - ✅ `npm run typecheck`/`lint` 통과 확인

### 4단계: 추가 기능 개발 ✅

**이 단계에서 할 작업**

- 유효기간 만료 시 접근 차단
- 조회/다운로드 로그 기록

**왜 이 순서로 해야 하는가**

- PRD상 P2(낮은 우선순위) 기능으로, P0/P1 핵심 기능이 먼저 안정화된 뒤에 추가해야 핵심 플로우에 영향을 주지 않습니다.
- 만료 차단은 3단계 Task 009의 "안내" 로직 위에서 확장되는 기능이라 3단계 완료가 선행되어야 합니다.

**예상 소요 시간**: 3~4일

**완료 기준**

- ✅ 만료된 견적서 접근 시 조회가 실제로 차단됨
- ✅ 조회/다운로드 이벤트가 기록되고 담당자가 확인 가능함

- **Task 010: 견적서 만료 시 접근 차단 구현 (P2)** ✅ - 완료
  - ✅ `src/components/invoices/expired-notice.tsx` 신규 생성 — `validUntil` 경과 시 견적서 조회 자체를 차단하는 전용 화면(품목/합계/PDF 다운로드 버튼 미노출, 재발급 요청 안내). Task 007의 `not-found.tsx`와 의도적으로 다른 화면(만료는 PRD 8번 "존재 비노출" 원칙 대상이 아님)
  - ✅ `page.tsx`에서 `validityStatus === 'expired'`일 때 `<ExpiredNotice />`로 조기 반환하도록 연결, `expiring-soon` 배너 로직은 그대로 유지
  - ✅ Playwright MCP로 만료된 published 견적서 접근 시 실제 `<button>` 요소 목록까지 확인해 품목/PDF 버튼이 렌더링되지 않음을 검증, draft/미존재 케이스 회귀 없음 확인
  - ✅ `npm run typecheck`/`lint`/`test` 통과 확인

- **Task 011: 조회/다운로드 로그 기록 기능 (P2)** ✅ - 완료
  - ✅ 저장소 방식으로 **Vercel Web Analytics**(`@vercel/analytics`) 채택 — 신규 DB/KV 없이 배포 대상(Vercel)의 내장 기능 재사용, 자체 대시보드 제작 없이 Vercel 프로젝트 Analytics 탭에서 확인 가능, 쿠키/PII 미수집이라 개인정보 최소 수집 원칙에 부합
  - ✅ `src/app/layout.tsx`에 `<Analytics />` 추가로 페이지뷰 자동 계측, `pdf-download-button.tsx`에 `invoiceId` prop 추가 후 클릭 시 `track('pdf_download', { invoiceId })` 호출
  - ✅ Playwright MCP로 페이지 방문 시 pageview 이벤트, PDF 버튼 클릭 시 `pdf_download` 이벤트가 각각 콘솔에 큐잉되는지 확인(dev 모드에서는 실제 전송 없이 debug 로그만 남음을 확인)
  - ✅ `npm run typecheck`/`lint`/`test`/`build` 통과 확인

### 5단계: 최적화 및 배포

**이 단계에서 할 작업**

- 성능 최적화 및 캐싱 전략 고도화
- 테스트 코드 정비 및 CI 파이프라인 구축
- 배포 및 모니터링 구성

**왜 이 순서로 해야 하는가**

- 기능이 모두 완성된 뒤에 측정 가능한 성능 개선과 배포 준비를 하는 것이 효율적입니다 (기능 변경 없이 순수 최적화·운영 준비에 집중).
- 앞 단계에서 작성된 Playwright MCP 테스트들을 이 단계에서 자동화 파이프라인으로 통합합니다.

**예상 소요 시간**: 3~5일

**완료 기준**

- ✅ `npm run build` 통과 (`npm run check-all`은 저장소 전역 CRLF/LF 사전 이슈로 typecheck/lint만 확인, Task 013 참고)
- ✅ CI에서 PR마다 자동 검증이 동작함(typecheck/lint/build/test)
- ⏳ 프로덕션 배포는 아직 미수행(사용자 확인 필요, 아래 Task 014 참고) — KPI 측정 체계(계산식·확인 경로)는 문서화 완료

- **Task 012: 성능 최적화 및 캐싱 전략 고도화** ✅ - 완료
  - ✅ 이미지/폰트 최적화 현황 확인: `<img>` 태그 없음, `next/font/google` 이미 사용 중 — 신규 작업 없이 `docs/performance.md`에 문서화(과잉 최적화 방지)
  - ✅ Notion API 캐싱(`next.revalidate`) 60초 → 300초로 조정 — 견적서가 발행 후 자주 바뀌지 않는 운영 패턴 고려, API 호출량 약 1/5 절감(최대 5분 반영 지연 트레이드오프는 코드 주석·문서에 명시)
  - ✅ 프로덕션 빌드 기준 Core Web Vitals 측정(브라우저 네이티브 PerformanceObserver 사용, Lighthouse 대체) — 홈/견적서 상세 모두 LCP 84~116ms, CLS 0으로 Good 기준 크게 하회, `docs/performance.md`에 기록
  - ✅ `npm run typecheck`/`lint`/`test`/`build` 통과 확인

- **Task 013: 테스트 코드 정비 및 CI 파이프라인 구축** ✅ - 완료
  - ✅ `src/lib/invoices/uuid.ts` 신규(normalizeUuid 분리) + Node.js 24 내장 test runner로 단위 테스트 3종(`validity.test.ts`/`uuid.test.ts`/`mapper.test.ts`, 총 14케이스) 작성 — 신규 테스트 프레임워크 의존성 없음
  - ✅ `.github/workflows/ci.yml` 신규 — typecheck/lint/build/test 자동 실행(단, `format:check`는 저장소 전역 CRLF/LF 사전 이슈로 이번 범위 밖이라 의도적으로 제외, 사유를 workflow 파일에 명시)
  - ✅ `docs/testing-checklist.md` 신규 — 라이브 Notion 의존 E2E 시나리오는 공유 테스트 레코드 경합·시크릿 노출 리스크로 CI에 넣지 않고 재현 가능한 수동 회귀 체크리스트로 문서화
  - ✅ `npm run typecheck`/`lint`/`test`/`build` 통과 확인

- **Task 014: 배포 및 모니터링 구성** ✅ - 문서화 완료(실배포는 별도 진행 필요)
  - ✅ `docs/deployment.md` 신규 — Vercel 환경변수 등록 절차 문서화. `env.ts`/`client.ts`를 직접 확인해 실제 필수 변수는 `NOTION_API_KEY`/`NOTION_DATABASE_ID` 뿐임을 검증(`.env.local`의 `ADMIN_PASSWORD`/`SESSION_SECRET`/`NEXT_PUBLIC_BASE_URL`은 grep으로 미사용 확인, v2.0 placeholder로 명시)
  - ✅ 에러 모니터링: 신규 서비스 도입 없이 Vercel Runtime Logs를 1차 수단으로 채택(Sentry 등 확장은 오픈 이슈로 명시)
  - ✅ KPI 측정 방법 문서화: PDF 다운로드 전환율 계산식(`pdf_download` 이벤트 ÷ pageview) 정리. 조회 성공률은 not-found/error/expired 페이지가 pageview와 구분되지 않는 한계를 발견해 신규 계측 코드 추가 없이 오픈 이슈로 명시(과잉 구현 방지)
  - ⏳ **실제 배포(Vercel 로그인/프로젝트 연결/`git push`)는 사용자 계정과 공유 저장소에 직접 영향을 주는 작업이라 의도적으로 수행하지 않음** — `docs/deployment.md` 4번 섹션에 절차 정리, 사용자 요청 시 이어서 진행 가능
  - ✅ `npm run typecheck`/`lint`/`test`/`build` 통과 확인
