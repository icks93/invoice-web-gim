# 성능 최적화 및 캐싱 전략 (ROADMAP 5단계 Task 012)

## 이미지/폰트 최적화 — 확인 결과: 신규 작업 없음

- **이미지**: 코드베이스 전체에 `<img>` 태그가 없다(grep 확인). 최적화할 대상 자체가 없으므로 `next/image` 도입 등 신규 작업을 하지 않았다.
- **폰트**: `src/app/layout.tsx`가 이미 `next/font/google`(Geist, Geist Mono)로 자체 호스팅·서브셋 최적화를 적용하고 있다. 추가 작업 없음.
- **번들**: `next.config.ts`에 `optimizePackageImports: ['lucide-react']`가 이미 설정되어 아이콘 임포트가 트리셰이킹된다.

새로운 성능 문제가 실측에서 발견되지 않아, 이 항목들은 확인·문서화만 하고 코드 변경은 하지 않았다(과잉 최적화 방지).

## 캐싱 전략 조정

`src/lib/notion/client.ts`의 Notion API 응답 캐시를 `next.revalidate: 60`(초) → **300초(5분)** 로 조정했다.

- **근거**: 견적서는 담당자가 Notion에서 발행한 뒤 상태(승인/거절 등)가 자주 바뀌는 자료가 아니다. 60초 캐시는 이 운영 패턴에 비해 과도하게 짧아 Notion API 호출량만 늘린다.
- **트레이드오프**: 담당자가 Notion에서 상태를 바꾼 뒤 클라이언트 화면에 반영되기까지 **최대 5분**의 지연이 생길 수 있다. 이 지연은 rate limit 리스크(PRD 10번) 완화라는 이득과 맞바꾼 것으로, 향후 담당자 피드백에 따라 재조정 가능하다.
- 코드 변경 후 `npm run typecheck`/`lint`/`build` 통과, Playwright MCP로 정상 렌더링 회귀 없음을 확인했다.

## Core Web Vitals 측정

측정 방법: `npm run build && npm run start`(프로덕션 빌드)로 로컬 서버를 띄우고, Playwright MCP로 `PerformanceObserver`(largest-contentful-paint, layout-shift)와 Navigation Timing API를 직접 수집했다. Lighthouse(`npx lighthouse`)는 최초 실행 시 수백 MB 다운로드가 필요해, 이번 측정에서는 브라우저 네이티브 Performance API로 대체했다(동일한 지표를 더 가볍게 얻을 수 있음).

> ⚠️ 아래 수치는 **로컬 loopback(localhost) 환경** 기준이며 실제 네트워크 지연은 포함하지 않는다. 참고용 하한선으로 보는 것이 적절하다.

| 페이지                               | TTFB | FCP  | LCP   | CLS | Load |
| ------------------------------------ | ---- | ---- | ----- | --- | ---- |
| `/` (홈)                             | 4ms  | 64ms | 84ms  | 0   | 48ms |
| `/invoices/[id]` (견적서, published) | 21ms | 80ms | 116ms | 0   | 61ms |

- 세 지표 모두 Core Web Vitals "Good" 기준(LCP < 2.5s, CLS < 0.1)을 로컬 환경에서 크게 하회한다.
- CLS가 0인 것은 레이아웃이 스켈레톤(`loading.tsx`)과 실제 콘텐츠 간 크기 차이 없이 구성되어 있고, 웹폰트가 `next/font`로 FOUT/FOIT 없이 로드되기 때문으로 보인다.

### Notion API 콜드 캐시 응답 시간(참고)

이번 대화의 3단계 검증 과정에서 실측된 값(캐시 미스 시 실제 Notion API 왕복 포함 서버 응답 시간): 약 250ms~1초 내외(예: 250ms, 349ms, 466ms, 551ms, 983ms — 네트워크 상태에 따라 편차 있음). 캐시 적중 시(revalidate 300초 이내 재방문)에는 이 왕복이 생략되어 위 표의 로컬 렌더링 시간에 가까워진다.

## 결론

- 이미지/폰트/번들 최적화는 이미 충분한 상태로 확인되어 추가 작업 없음.
- 캐싱 값 조정(60→300초)으로 Notion API 호출량을 약 5배 절감.
- 로컬 환경 기준 Core Web Vitals는 모두 "Good" 범위. 실제 배포 후에는 Vercel Analytics(Task 011에서 도입)의 Speed Insights로 실사용자 지표를 추가로 관찰하는 것을 권장한다(이번 범위에는 포함하지 않음).
