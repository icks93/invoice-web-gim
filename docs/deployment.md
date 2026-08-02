# 배포 및 모니터링 (ROADMAP 5단계 Task 014)

## 1. 환경변수 등록 (Vercel)

`src/lib/env.ts`가 실제로 읽는 변수는 `NOTION_API_KEY`, `NOTION_DATABASE_ID` 두 개뿐이다(둘 다 Zod 스키마상 optional이지만, `src/lib/notion/client.ts`의 `getNotionClient()`가 `NOTION_API_KEY` 누락 시 런타임에 명시적 에러를 던지므로 배포 환경에는 필수로 등록해야 한다).

> ℹ️ `.env.local`에는 `ADMIN_PASSWORD`, `SESSION_SECRET`, `NEXT_PUBLIC_BASE_URL`도 적혀 있지만, 코드베이스 전체를 검색한 결과(`grep`) 현재 어떤 코드도 이 값을 읽지 않는다 — v2.0(관리자 인증) 대비 placeholder일 뿐 이번 MVP 배포에는 등록할 필요가 없다. `NEXT_PUBLIC_APP_URL`은 `env.ts`에 선언은 되어 있으나 실제로 사용하는 코드는 없어 선택 사항이다.

### 등록 절차

1. [Vercel Dashboard](https://vercel.com/dashboard) → 프로젝트 선택 → **Settings → Environment Variables**
2. 아래 값을 추가한다.

   | Key                   | Value                                              | 필수 여부         |
   | --------------------- | -------------------------------------------------- | ----------------- |
   | `NOTION_API_KEY`      | Notion Integration Secret(`ntn_...`)               | 필수              |
   | `NOTION_DATABASE_ID`  | 견적서(invoices) 데이터베이스 ID (32자, 대시 없음) | 필수              |
   | `NEXT_PUBLIC_APP_URL` | 배포 도메인(예: `https://your-project.vercel.app`) | 선택(현재 미사용) |

3. **Environment** 체크박스에서 적용 범위를 선택한다.
   - **Production**: `main` 브랜치 배포에 적용
   - **Preview**: PR 미리보기 배포에도 동일 값을 적용할지 선택(별도 테스트용 Notion 워크스페이스가 없다면 Production과 동일한 값을 써도 무방하지만, 이 경우 Preview 배포가 실제 운영 데이터를 조회하게 되는 점을 인지할 것)
   - **Development**: 로컬은 `.env.local`을 계속 사용(커밋 금지, `.gitignore`에 이미 포함됨)
4. 저장 후 재배포해야 값이 반영된다(Vercel은 환경변수 변경 시 자동 재배포하지 않음).

### 보안 참고

- `NOTION_API_KEY`는 서버 전용 값이다. `src/lib/notion/client.ts`에서만 사용되고 `NEXT_PUBLIC_` 접두사가 없어 클라이언트 번들에 노출되지 않는다(PRD 8번 요구사항, Task 006에서 이미 구현·검증됨).
- Notion Integration은 **필요한 데이터베이스에만 연결(Share)** 되어 있어야 한다 — 워크스페이스 전체 접근 권한을 주지 않는다.

## 2. 에러 모니터링

신규 유료 서비스(Sentry 등) 도입 없이 **Vercel 배포에 기본 포함된 Runtime Logs**를 1차 모니터링 수단으로 채택한다.

- **확인 경로**: Vercel Dashboard → 프로젝트 → **Logs** 탭 (또는 특정 배포 → Functions → 개별 함수 로그)
- `/invoices/[id]` 라우트에서 발생하는 에러(예: `InvoiceMappingError`, Notion API 오류)는 `error.tsx`가 `console.error(error)`로 기록하므로(Task 006), 서버 로그에 그대로 남는다.
- 무료 티어 기준 로그 보존 기간이 짧다는 제약이 있다. 트래픽이 늘거나 장기 보관·알림(Slack 연동 등)이 필요해지면 Sentry 등으로 확장하는 것을 오픈 이슈로 남긴다(이번 MVP 범위에서는 과잉 구현으로 판단해 도입하지 않음).

## 3. KPI 측정 방법

Task 011에서 도입한 `@vercel/analytics`가 자동 수집하는 pageview와, `PdfDownloadButton`이 클릭 시 보내는 커스텀 이벤트(`pdf_download`)를 기반으로 한다. 확인 경로: Vercel Dashboard → 프로젝트 → **Analytics** 탭.

| KPI (PRD 9번)           | 계산 방법                                               | 비고                                                                                                                                                                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PDF 다운로드 전환율     | `pdf_download` 이벤트 수 ÷ `/invoices/[id]` pageview 수 | Analytics 탭에서 두 값을 각각 확인해 수동 계산(별도 대시보드 구축은 이번 범위 밖)                                                                                                                                                                                                                               |
| 견적서 링크 조회 성공률 | (미확정, 오픈 이슈)                                     | Vercel Analytics는 성공 렌더링만 pageview로 잡고 `not-found`/`error` 화면도 같은 라우트로 잡혀 구분되지 않는다. 정확히 집계하려면 `not-found.tsx`/`error.tsx`/`expired-notice.tsx`에도 각각 별도 커스텀 이벤트를 추가해야 하는데, 이번 Task 014 범위에서는 신규 계측 코드를 추가하지 않고 오픈 이슈로만 남긴다. |

> 담당자의 견적서 공유 소요 시간 단축 여부(PRD 9번 세 번째 KPI)는 정성적 피드백으로 확인한다는 PRD 원안을 그대로 따른다(자동 계측 대상 아님).

## 4. 실제 배포

이 문서 작성 시점에는 이 저장소에 Vercel 프로젝트가 아직 연결되어 있지 않다(`.vercel/` 없음, `vercel` CLI 로그인 상태 미확인). 실제 배포(Vercel 계정 로그인, 프로젝트 생성/연결, `git push`)는 사용자 계정과 GitHub 원격 저장소에 직접 영향을 주는 작업이라 **이번 Task에서는 자동으로 수행하지 않았다** — 아래 절차를 참고해 직접 진행하거나, 진행을 요청하면 이어서 도와줄 수 있다.

1. https://vercel.com/new 에서 GitHub 저장소(`gymcoding/claude-nextjs-starters`) 임포트
2. 위 1번 절차대로 환경변수 등록
3. `main` 브랜치에 push되면 Production 배포가 자동 실행됨(Vercel의 Git 연동 기본 동작)
4. 배포 완료 후 프로덕션 URL에서 실제 published 견적서 UUID로 조회·PDF 다운로드가 정상 동작하는지 확인
