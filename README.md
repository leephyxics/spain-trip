# 스페인 여행 플래너

친구들과 함께 만드는 스페인 여행 계획 웹앱. **로그인 없이 링크만 공유하면** 누구나 보고 수정할 수 있어요.

> ⚠️ **주의**: 이 앱은 링크를 아는 사람은 누구나 편집할 수 있는 구조입니다.
> 여행 링크(`/trip/xxxxxxxxxx`)를 SNS 등 외부에 공개하지 마세요. 링크가 곧 비밀번호입니다.

## 기술 스택

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase (Postgres) — 인증 없이 anon key + RLS/RPC로 운영 (아래 "보안 모델" 참고)
- `@vis.gl/react-google-maps` + Google Maps JavaScript API / Places API
- Vercel 배포

## 1. 로컬 개발 환경 설정

```bash
npm install
cp .env.local.example .env.local   # 값 채워넣기 (아래 발급 방법 참고)
npm run dev
```

### 환경변수 발급 방법

**Supabase**

1. [supabase.com](https://supabase.com)에서 프로젝트 생성
2. 프로젝트 대시보드 → `Project Settings` → `API`
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. `supabase/migrations/` 아래 SQL 파일을 순서대로 SQL Editor에서 실행 (또는 Supabase CLI로 `supabase db push`)

**Google Maps**

1. [Google Cloud Console](https://console.cloud.google.com/) → 새 프로젝트 생성
2. `APIs & Services` → `Library`에서 **Maps JavaScript API**, **Places API** 활성화
3. `APIs & Services` → `Credentials` → `Create Credentials` → `API key`
4. 발급된 키를 클릭 → `Application restrictions`를 **HTTP referrers**로 설정하고, 배포 도메인(예: `https://your-app.vercel.app/*`)과 로컬 개발용(`http://localhost:3000/*`)을 등록
   - ⚠️ 이 제한을 걸지 않으면 키가 유출됐을 때 누구나 당신의 Google Cloud 결제 계정으로 API를 호출할 수 있습니다. 반드시 설정하세요.
5. `API restrictions`는 위에서 활성화한 두 API로 제한
6. 키를 `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`에 입력

## 2. 보안 모델 (링크 기반 접근)

로그인이 없고 `NEXT_PUBLIC_SUPABASE_ANON_KEY`는 브라우저 JS 번들에 그대로 노출되는 공개 값입니다.
그래서 이 앱은 다음과 같이 접근을 제한합니다:

- `trips`, `members`, `places`, `flights`, `events` 5개 테이블 모두 RLS를 켜고 **anon/authenticated 역할에는 아무 정책도 주지 않습니다.** 즉 PostgREST를 통한 직접 테이블 접근(`select * from trips` 같은 전체 스캔)은 완전히 차단됩니다.
- 모든 읽기/쓰기는 `share_id` 또는 (share_id로 한 번 조회해서 얻은) `trip_id`를 인자로 받는 **`SECURITY DEFINER` RPC 함수**를 통해서만 이루어집니다. 클라이언트는 필터를 생략할 수 없습니다.
- `trip_id`/각 행의 `id`는 uuid v4라 사실상 추측이 불가능하므로, 링크로 얻은 값을 이후 요청의 capability token으로 사용합니다.
- 실시간 동기화(추후 단계)는 테이블 RLS를 그대로 타는 `postgres_changes` 대신, DB 트리거가 `trip:<trip_id>` 토픽으로 브로드캐스트하는 방식을 사용해 테이블을 노출하지 않습니다.

결과적으로 **anon key만으로는 어떤 여행 데이터도 조회/수정할 수 없고, 유효한 `share_id`(공유 링크)를 알아야만** 해당 여행에 접근할 수 있습니다.

## 3. 개발 순서

1. ✅ 프로젝트 세팅 + Supabase 스키마 + 여행 생성/공유 링크
2. 멤버 CRUD + 멤버 버튼 UI
3. 위시리스트 (Places Autocomplete 포함)
4. 공유 지도 + "맵에 추가" + 필터
5. KML/CSV 내보내기
6. 비행기 탭
7. 캘린더 탭 (월 뷰 → 주 뷰)
8. 홈 요약 화면
9. Realtime 동기화 + 낙관적 업데이트 마감
10. 반응형 다듬기 + Vercel 배포

각 단계는 별도 커밋으로 나눕니다.

## 4. 테스트

```bash
npm run test        # 1회 실행
npm run test:watch  # watch 모드
```

## 5. 배포 (Vercel)

1. GitHub에 push
2. Vercel에서 이 저장소 Import
3. `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`를 Vercel 프로젝트의 Environment Variables에 등록
4. Google Maps API 키의 HTTP referrer 허용 목록에 배포된 Vercel 도메인 추가
