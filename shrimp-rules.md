# AI 에이전트 개발 규칙 — 견적서 웹 뷰어

이 문서는 AI 코딩 에이전트가 이 저장소에서 작업할 때 반드시 따라야 할 **프로젝트 전용** 규칙만 담는다. Next.js/React 일반 지식은 포함하지 않는다.

## 프로젝트 개요

- **제품**: Notion에 입력한 견적서를 클라이언트가 로그인 없이 웹 링크(`/invoices/[id]`)로 확인하고 PDF로 다운로드하는 MVP.
- **필수 참조 문서**: 새 기능 작업 전 반드시 `docs/PRD.md`(요구사항/데이터 모델/아키텍처)와 `docs/ROADMAP.md`(현재 단계·Task 목록·작업 순서)를 읽고 그 내용과 일치하게 구현한다.
- **범용 개발 가이드**(`docs/guides/*.md`)는 스타터킷 공용 참고 자료이며 이 프로젝트 고유 규칙이 아니다. 폼/스타일/컴포넌트 패턴 질문에는 참고하되, 이 문서와 충돌하면 이 문서와 PRD/ROADMAP을 우선한다.

## 현재 골격 상태 (작업 시작 전 반드시 확인)

- `src/app/`에는 `layout.tsx`, `page.tsx`만 존재한다. `src/app/invoices/[id]/page.tsx`, `loading.tsx`, `not-found.tsx`는 **아직 생성되지 않았다** — ROADMAP 1단계 Task 001에서 최초 생성해야 한다.
- `src/lib/`에는 `utils.ts`, `env.ts`만 존재한다. `src/lib/types/`, `src/lib/notion/`, `src/lib/dummy/`는 **아직 존재하지 않는다** — ROADMAP 순서에 따라 신설한다.
- `package.json`에 `@notionhq/client`, PDF 생성 관련 패키지가 **설치되어 있지 않다**. Notion 연동 작업(ROADMAP 3단계 Task 006) 전까지는 설치하지 말고, 설치 시 `npm install`로 추가한 뒤 즉시 사용 코드를 작성한다(미사용 의존성 추가 금지).
- 로그인/회원가입 페이지(`src/app/login`, `src/app/signup`), 마케팅 섹션(`hero`, `features`, `cta`), 기본 스타터킷 아이콘(`public/*.svg`)은 Out of Scope 정리로 **의도적으로 삭제**된 상태다. 이 파일들을 되살리거나 유사한 로그인/회원가입/마케팅 UI를 새로 만들지 않는다.

## 여러 파일을 동시에 수정해야 하는 경우

- **데이터 모델 변경**: `Invoice`/`InvoiceItem` 타입(향후 `src/lib/types/invoice.ts`)을 바꾸면 `docs/PRD.md`의 "6. 데이터 모델" 표와 타입 예시 코드도 함께 갱신한다.
- **Notion 속성 매핑 변경**: `src/lib/notion/mapper.ts`(생성 후)의 매핑 로직을 바꾸면 `docs/PRD.md` 6번 표의 "Notion 속성 ↔ 앱 내부 필드" 대응 관계도 함께 갱신한다.
- **Task 완료 처리**: `docs/ROADMAP.md`에서 Task를 ✅로 표시하려면, Notion 연동/PDF 생성/접근 제어 등 API·비즈니스 로직 Task는 해당 Task를 다룬 파일이나 커밋/PR 설명에 Playwright MCP 테스트 통과 근거(정상+에러/예외+경계값 케이스)가 있어야 한다. 테스트 없이 완료 표시하지 않는다.
- **환경변수 추가**: Notion 등 서버 전용 키를 추가할 때는 `.env`(로컬 값)와 `src/lib/env.ts`의 `envSchema`(Zod 스키마)를 **함께** 수정한다. `NEXT_PUBLIC_` 접두사가 없는 값은 클라이언트 컴포넌트에서 절대 import하지 않는다.

## 라우팅·데이터 접근 규칙

- 견적서 조회 페이지는 `/invoices/[id]` 구조를 따른다. `id`는 UUID 등 추측 불가능한 값으로 취급하고, 형식이 올바르지 않거나 존재하지 않으면 `notFound()`를 호출한다(PRD 8번 보안 요구사항).
- `status`가 `draft`인 견적서는 클라이언트에게 노출하지 않는다(`published`만 조회 가능하게 서버 컴포넌트 단에서 필터링).
- Notion API 호출은 반드시 Server Component 또는 서버 전용 모듈(`src/lib/notion/`)에서만 수행한다. API 키가 클라이언트 번들에 포함되는 코드를 작성하지 않는다.
- Notion 조회 결과는 `fetch`의 `next: { revalidate: 60 }` 방식으로 캐싱한다(PRD 7번, rate limit 완화 목적). 다른 캐싱 전략으로 임의 변경하지 않는다.

## Out of Scope — 구현 금지 목록

다음은 PRD 5번에서 MVP 범위 밖으로 명시된 항목이다. 사용자가 명시적으로 범위 확장을 요청하지 않는 한 구현하지 않는다:

- 온라인 결제/계약금 연동
- 견적서 승인/거절/코멘트 등 협업 워크플로우
- 다국어 지원
- 이메일/카카오톡 등 자동 알림 발송
- 담당자용 관리자 대시보드(담당자는 계속 Notion에서만 작업)
- 멀티테넌시(다중 회사/워크스페이스) 지원

## PDF 다운로드 구현 방침

- 1단계 구현은 브라우저 `window.print()` + 프린트 전용 CSS(`@media print`)로 한다. Puppeteer/Playwright 기반 서버 사이드 PDF 생성이나 `@react-pdf/renderer` 같은 별도 렌더링 파이프라인은 PRD 7번에서 "품질 이슈 확인 후 2단계에서 전환 검토"로 명시된 옵션이므로, 사용자 지시 없이 임의로 먼저 도입하지 않는다.

## 테스트·검증 규칙

- Notion 연동, PDF 다운로드, 접근 제어(UUID 검증, draft 비공개), 유효기간 로직 등 **API/비즈니스 로직**을 구현하거나 수정할 때는 Playwright MCP로 다음을 모두 테스트한다: 정상 케이스, 실패/예외 케이스(네트워크 오류, 잘못된 입력, 권한 없음 등), 경계값 케이스(빈 값, 최대치, 만료 시점 등). 테스트가 실패하면 원인을 파악해 코드를 수정하고 통과할 때까지 재실행한다.
- 순수 UI/레이아웃 변경(더미 데이터 기반 컴포넌트 등)은 Playwright MCP 테스트를 필수로 요구하지 않지만, 반응형 레이아웃이 걸린 Task(ROADMAP 2단계)는 모바일/태블릿/데스크톱 뷰포트 확인을 수행한다.
- 작업 완료 전 `npm run check-all`(typecheck + lint + format:check)과 `npm run build`를 실행해 통과를 확인한다.

## AI 의사결정 기준 (모호한 상황 처리)

- 새 파일을 어디에 둘지 애매하면: 견적서 뷰어 전용 로직 → `src/app/invoices/` 하위, 여러 화면에서 재사용 → `src/components/`의 기존 카테고리(`layout/`, `navigation/`, `ui/`, `providers/`), Notion 연동 로직 → `src/lib/notion/`, 타입 정의 → `src/lib/types/`.
- Task 순서가 불명확하면 `docs/ROADMAP.md`의 5단계 순서(골격 → 공통 모듈 → 핵심 기능 → 추가 기능 → 최적화/배포)를 따르고, 이전 단계 완료 기준을 만족하지 못한 상태에서 다음 단계 작업을 시작하지 않는다.
- PRD와 코드 현황이 충돌하면(예: PRD의 Notion 속성 스키마가 가정 기반이라고 명시된 부분) 코드를 임의로 확정하지 말고 사용자에게 실제 Notion 데이터베이스 스키마를 확인 요청한다.
