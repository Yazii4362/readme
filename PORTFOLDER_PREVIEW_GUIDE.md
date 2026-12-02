# Portfolder 원본 재현 미리보기 가이드

## 🎯 목적
Figma 수정안을 적용하기 전, Framer 공개 배포 화면을 로컬에서 동일하게 재현하여 원본 동작을 확인합니다.

## 📁 구조

```
readme/
├── portfolder-preview.html          # 미리보기 메인 페이지 (로컬 라우터)
└── portfolder-selected-source/      # Framer ZIP 압축 해제 소스
    ├── README.md                     # Framer 소스 설명
    ├── page-urls.tsv                 # 원본 URL 맵핑
    ├── module-urls.tsv               # 모듈 URL 맵핑
    ├── pages/
    │   ├── home.html                 # 메인 + About (/)
    │   ├── home.inline.css           # 홈 페이지 스타일
    │   ├── works.html                # Works 목록 (/works)
    │   ├── works.inline.css
    │   ├── contact.html              # Contact (/contact)
    │   ├── contact.inline.css
    │   └── projects/                 # 프로젝트 상세
    │       ├── lumen-coffee-co.html
    │       ├── atlas-studio.html
    │       ├── splay.html
    │       ├── signal-records.html
    │       └── verde-skincare.html
    └── modules/                      # Framer 모듈 (React, Motion, etc)
        ├── framer.BlMorb-b.mjs
        ├── motion.GV2BaQYh.mjs
        ├── react.BiwRhYBI.mjs
        └── ...
```

## 🚀 실행 방법

### 로컬 미리보기
```bash
cd /Users/im-yeji/Documents/GitHub/readme
open portfolder-preview.html
```

### 직접 페이지 열기
```bash
# 홈 페이지
open portfolder-selected-source/pages/home.html

# Works 페이지
open portfolder-selected-source/pages/works.html

# Contact 페이지
open portfolder-selected-source/pages/contact.html

# 프로젝트 상세
open portfolder-selected-source/pages/projects/lumen-coffee-co.html
```

## 📄 페이지 맵핑

| 로컬 파일 | 원본 URL | 설명 |
|----------|---------|------|
| `pages/home.html` | `/` | 메인 + About (같은 페이지) |
| `pages/works.html` | `/works` | 프로젝트 목록 (Grid/List) |
| `pages/contact.html` | `/contact` | 연락처 |
| `projects/lumen-coffee-co.html` | `/works/lumen-coffee-co.` | Lumen Coffee Co. 상세 |
| `projects/atlas-studio.html` | `/works/atlas-studio` | Atlas Studio 상세 |
| `projects/splay.html` | `/works/splay` | Splay 상세 |
| `projects/signal-records.html` | `/works/signal-records` | Signal Records 상세 |
| `projects/verde-skincare.html` | `/works/verde-skincare` | Verde Skincare 상세 |

## 🔍 확인 사항

### 1. 인트로 (Preloader)
- [ ] 페이지 로드 시 "PORTFOLIO" 텍스트 인트로
- [ ] 배경색: `#E6EBED`
- [ ] 텍스트색: `#1C1C1C`
- [ ] 인트로 종료 후 메인 화면으로 전환

**관련 모듈**: `YGRfiE3HjDMm0VDvQE8SemKHG3cyAekNcO52eM84edM.DVuyKOZa.mjs`

### 2. 폴더 탭 이동
- [ ] Home, Works, About, Contact 탭 클릭
- [ ] 활성 탭 시각적 강조
- [ ] 탭 색상별 본문 배경 전환
- [ ] 부드러운 전환 애니메이션

### 3. Works Grid/List 토글
- [ ] Grid 뷰: 썸네일 카드 형태
- [ ] List 뷰: 번호 + 제목 + 카테고리 행
- [ ] 뷰 전환 버튼 동작
- [ ] 뷰 상태 유지 (새로고침 시)

### 4. 프로젝트 상세 이동
- [ ] Works 목록에서 프로젝트 클릭
- [ ] 상세 페이지로 전환
- [ ] "All Works" 버튼으로 목록 복귀
- [ ] 복귀 시 스크롤 위치 복원

### 5. 폴더 내부 스크롤
- [ ] 탭은 고정, 본문만 스크롤
- [ ] 스무스 스크롤 동작
- [ ] 모바일 터치 스크롤

## 🎨 Framer 원본 디자인 특징

### 폰트
- **Switzer**: 본문, 제목
- **Inter**: 본문 텍스트
- **JetBrains Mono**: 코드, 메타데이터
- **Pinyon Script**: 장식 폰트

### 색상 토큰 (CSS Variables)
```css
--token-53165a5d-af87-4048-87a6-07489b14951e: #1c1c1c  /* 텍스트 */
--token-ec99bcc8-fcbd-40c0-8c6c-7bc60e5dbf18: #5f5f5f  /* 보조 텍스트 */
--token-dc132c57-3212-4a31-bdcb-2de20c6027b2: #d5dde6  /* 파란색 계열 */
--token-2f9b5bcc-b4ad-4ee5-9133-97ad32edb651: #cbcfc6  /* 회색 계열 */
--token-1b26106f-7707-4247-ab8a-70a3d329d099: #c2b6c0  /* 보라색 계열 */
--token-92a4ef77-9b7e-4877-a0c4-dff36469b36f: #e6ebed  /* 배경 */
--token-53fcf8a5-4120-49b2-a2dc-a029e4bfc3f4: #fff     /* 흰색 */
```

### 반응형 브레이크포인트
- **Desktop**: 1200px 이상
- **Tablet**: 810px ~ 1199px
- **Mobile**: 809px 이하

## ⚠️ 알려진 제한사항

### 1. 외부 리소스 의존
- **이미지**: Framer CDN (`framerusercontent.com`)
- **폰트**: Google Fonts, Fontshare
- **모듈**: Framer 프레임워크 스크립트

**영향**: 인터넷 연결 없이는 완전한 화면 재현 불가

### 2. 절대 경로 링크
- 원본 HTML의 링크는 `https://portfolder.framer.website/` 절대 경로
- 로컬에서는 상대 경로 변환 필요
- 미리보기 페이지에서 iframe 라우팅으로 해결

### 3. 동적 기능
- Framer Motion 애니메이션
- React 컴포넌트 인터랙션
- 모듈 로딩 의존성

**해결**: 원본 모듈 파일을 그대로 사용하여 동작 보장

## 🔧 문제 해결

### 페이지가 로드되지 않을 때
1. **Console 확인**: 브라우저 개발자 도구 → Console
   - 모듈 로딩 에러 확인
   - CORS 에러 확인

2. **Network 탭 확인**:
   - 외부 리소스 (이미지, 폰트) 로딩 상태
   - 404 에러 확인

3. **로컬 서버 사용**:
   ```bash
   # Python 3
   python3 -m http.server 8000
   
   # 접속
   http://localhost:8000/portfolder-preview.html
   ```

### 스타일이 적용되지 않을 때
- `pages/*.inline.css` 파일이 HTML `<style>` 태그에 포함되어 있는지 확인
- 외부 CDN 폰트 로딩 확인
- 브라우저 캐시 삭제 후 재시도

### 애니메이션이 동작하지 않을 때
- `modules/motion.GV2BaQYh.mjs` 로딩 확인
- Framer Motion 모듈 의존성 확인
- React 모듈 로딩 확인

## 📸 비교 검수

### PC (1200px 이상)
1. 원본: https://portfolder.framer.website/
2. 로컬: `portfolder-preview.html`
3. 비교 항목:
   - 폴더 레이아웃
   - 탭 위치와 크기
   - Works Grid 레이아웃
   - 프로젝트 상세 2단 레이아웃

### 모바일 (390px)
1. Chrome DevTools → Toggle device toolbar
2. iPhone 12 Pro 선택
3. 비교 항목:
   - 폴더 탭 반응형
   - Works List 1열 레이아웃
   - 터치 스크롤 동작
   - 프로젝트 상세 1열 레이아웃

## 📝 다음 단계

이 미리보기에서 원본 동작을 확인한 후:

1. **Figma 디자인 적용**
   - MO-main.svg 기준 모바일 폴더
   - Nav-Phone-Works.svg 기준 탭 곡선
   - 새 색상 팔레트 적용

2. **기존 프로젝트와 통합**
   - `index.html`에 Framer 인터랙션 적용
   - `styles.css`에 Figma 디자인 반영
   - Works 페이지 Grid/List 토글 구현

3. **컴포넌트화**
   - FolderLayout 재사용
   - ProjectCard/ProjectRow 분리
   - 공통 색상 변수 관리

## 🌐 원본 사이트
- **URL**: https://portfolder.framer.website/
- **제작**: Framer
- **라이선스**: 템플릿 $49

---

**참고**: 이 미리보기는 원본 화면을 로컬에서 재현하기 위한 임시 도구입니다. 최종 포트폴리오는 Figma 디자인을 기준으로 별도 구현합니다.
