# 견적서 웹 뷰어 (MVP)

내부 담당자가 Notion 데이터베이스에 입력한 견적서 내용을, 클라이언트가 별도 로그인 없이 웹 링크로 확인하고 PDF로 다운로드할 수 있는 MVP 서비스입니다.

## 🎯 프로젝트 개요

**목적**: 담당자가 Notion에서 작성한 견적서를 클라이언트에게 스크린샷/수동 PDF 변환 없이, 링크 하나로 전달하고 확인·저장까지 끝낼 수 있게 합니다.

**범위**: "Notion 입력 → 웹 조회 → PDF 저장"으로 이어지는 최소 파이프라인 (MVP).

**사용자**:

- 내부 담당자 — Notion에 견적서를 입력하고 공유 링크를 전달
- 외부 클라이언트 — 로그인 없이 링크로 견적서를 확인하고 PDF로 저장

## 📱 주요 페이지

1. **`/invoices/[id]`** — 견적서 웹 뷰어 (읽기 전용, Server Component)
2. **`/invoices/[id]/loading`** — 로딩 UI

## ⚡ 핵심 기능

- Notion API 연동: Notion 데이터베이스에서 견적서 데이터 조회
- 견적서 웹 뷰어: 품목, 수량, 단가, 합계, 유효기간, 담당자 정보 표시
- PDF 다운로드: 웹에 렌더링된 견적서를 PDF로 저장 (`window.print()` 기반)
- 추측 불가능한 URL(UUID)을 통한 접근 제어
- 반응형 레이아웃 (모바일 대응)

> 상세 요구사항은 [`docs/PRD.md`](./docs/PRD.md)를 참고하세요.

## 🛠️ 기술 스택

- **Framework**: Next.js 16.2.12 (App Router + Turbopack)
- **Runtime**: React 19.1.0 + TypeScript 5
- **Styling**: TailwindCSS v4 + shadcn/ui (new-york style)
- **Forms**: React Hook Form + Zod
- **UI Components**: Radix UI + Lucide Icons
- **Development**: ESLint + Prettier + Husky + lint-staged

## 🚀 시작하기

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 빌드
npm run build

# 통합 검사 (타입체크 + 린트 + 포맷)
npm run check-all
```

개발 서버 실행 후 [http://localhost:3000](http://localhost:3000)에서 확인할 수 있습니다.

## 📋 개발 상태

- ✅ 기본 프로젝트 구조 설정 및 스타터킷 초기화
- 🔄 Notion API 연동 및 `/invoices/[id]` 견적서 뷰어 구현 (1단계)
- ⏳ PDF 다운로드 기능 (2단계)
- ⏳ 접근 제어 및 유효기간 고도화 (3단계)

## 📖 문서

- [PRD 문서](./docs/PRD.md) - 상세 요구사항
- [개발 가이드](./CLAUDE.md) - 개발 지침
