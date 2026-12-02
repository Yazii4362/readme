# WORKS 섹션 가이드

## 📁 파일 구조

```
readme/
├── index.html              # 메인 홈페이지 (폴더 디자인)
├── works.html              # WORKS 목록 페이지 (Grid/List 뷰)
├── works.css               # WORKS 목록 페이지 스타일
├── project-detail.css      # 프로젝트 상세 공통 스타일
├── project-detail.js       # 프로젝트 상세 공통 스크립트
└── work/
    ├── bradingo.html       # 프로젝트 1 상세
    ├── danggo.html         # 프로젝트 2 상세
    ├── poppi.html          # 프로젝트 3 상세 (추가 필요)
    └── pairchive.html      # 프로젝트 4 상세 (추가 필요)
```

## 🎯 재사용 가능한 컴포넌트

### 1. 폴더 레이아웃 (Folder Layout)
- **파일**: `works.css`
- **컴포넌트**: `.folder-layout`, `.folder-tab`, `.folder-content`
- **용도**: WORKS 색상 (#DB492C) 탭과 베이지 본문 (#f5f1e8)

### 2. 프로젝트 카드 (ProjectCard)
- **파일**: `works.html` - `.project-card`
- **데이터**:
  - `data-slug`: 프로젝트 URL slug
  - 그라디언트 배경
  - 이모지 아이콘
  - 프로젝트 번호, 제목, 카테고리

### 3. 프로젝트 행 (ProjectRow)
- **파일**: `works.html` - `.project-row`
- **데이터**: 카드와 동일한 정보를 행 형태로 표시

### 4. 상세 레이아웃 (ProjectDetailLayout)
- **파일**: `project-detail.css`, `project-detail.js`
- **구성**:
  - 왼쪽: 목차 사이드바 (`.detail-toc`)
  - 오른쪽: 본문 콘텐츠 (`.detail-main`)
- **섹션**: Overview → Problem → Solution → Result

## ➕ 새 프로젝트 추가하기

### STEP 1: works.html 업데이트

**Grid View에 카드 추가**:
```html
<article class="project-card" data-slug="YOUR-SLUG">
  <div class="project-thumbnail" style="background: linear-gradient(135deg, #COLOR1, #COLOR2);">
    <div class="project-emoji">🎨</div>
  </div>
  <div class="project-info">
    <span class="project-number">05</span>
    <h3 class="project-title">YOUR PROJECT NAME</h3>
    <p class="project-category">Category · Type</p>
  </div>
</article>
```

**List View에 행 추가**:
```html
<div class="project-row" data-slug="YOUR-SLUG">
  <span class="row-number">05</span>
  <span class="row-name">YOUR PROJECT NAME</span>
  <span class="row-category">Category · Type</span>
</div>
```

### STEP 2: 상세 페이지 생성

`work/YOUR-SLUG.html` 파일을 만들고 `work/danggo.html`을 템플릿으로 복사:

```bash
cp work/danggo.html work/YOUR-SLUG.html
```

**수정할 부분**:
1. `<title>` 태그
2. `.project-number` (프로젝트 번호)
3. `.detail-title` (프로젝트 제목)
4. `.detail-subtitle` (카테고리)
5. `.project-meta-grid` (역할, 기간, 도구)
6. `.hero-placeholder` 배경 그라디언트
7. 섹션 내용 (Problem, Solution, Result)
8. `.next-project` 링크

### STEP 3: index.html WORKS 섹션 업데이트 (옵션)

메인 홈페이지의 WORKS 목록도 업데이트하려면:
```html
<li><a href="./work/YOUR-SLUG.html"><span>05</span> YOUR PROJECT <small>Category</small></a></li>
```

## 🎨 색상 팔레트

| 프로젝트 | 그라디언트 |
|---------|-----------|
| BRADINGO | `linear-gradient(135deg, #1a2332, #2a3f5f)` (Blue) |
| DANGGO | `linear-gradient(135deg, #8B7355, #A0866F)` (Brown) |
| POPPI DONUT | `linear-gradient(135deg, #FFB6C1, #FFC0CB)` (Pink) |
| PAIRCHIVE | `linear-gradient(135deg, #667B9E, #8B9DC3)` (Purple-Blue) |

**WORKS 테마 색상**: `#DB492C` (레드-오렌지)

## 🔧 주요 기능

### Grid / List 토글
- `sessionStorage`로 선택한 뷰 저장
- 목록 복귀 시 뷰 상태 복원

### 스크롤 위치 복원
- `sessionStorage`로 스크롤 위치 저장
- 상세에서 목록 복귀 시 이전 위치로 복원

### IntersectionObserver
- 현재 보고 있는 섹션 자동 감지
- 목차 활성 링크 자동 업데이트

### GSAP 애니메이션
- 페이지 진입 시 280ms 부드러운 전환
- `prefers-reduced-motion` 지원

## 📱 반응형 브레이크포인트

- **Mobile**: < 640px - 1열
- **Tablet**: 640px ~ 1023px - 2열
- **Desktop**: ≥ 1024px - 4열 + 목차 사이드바

## ⚠️ 임시 콘텐츠 표시

상세 페이지의 모든 임시 콘텐츠는 다음 주석으로 표시됩니다:
```html
<!-- TEMPORARY PLACEHOLDER - 실제 프로젝트 내용으로 교체 필요 -->
```

이미지 플레이스홀더:
- `.hero-placeholder` - 히어로 이미지
- `.image-placeholder` - 섹션 이미지

## 🚀 배포 전 체크리스트

- [ ] PC에서 Grid/List 뷰 전환 테스트
- [ ] 모바일에서 1열 레이아웃 확인
- [ ] 상세 페이지 목차 클릭 및 자동 감지 테스트
- [ ] "All Works" 버튼으로 목록 복귀 시 스크롤 위치 복원 확인
- [ ] 직접 URL 접근 (/work/bradingo.html) 테스트
- [ ] 키보드 탭 네비게이션 테스트
- [ ] 프로덕션 빌드 (minify CSS/JS)
- [ ] 실제 이미지로 플레이스홀더 교체

## 💡 추가 개선 아이디어

1. **프로젝트 데이터 JSON화**
   - `projects.json` 파일로 프로젝트 데이터 중앙 관리
   - JavaScript로 동적 렌더링

2. **필터링 기능**
   - 카테고리별 필터 (Branding, Web, Product)
   - 연도별 필터

3. **검색 기능**
   - 프로젝트 제목/설명 검색

4. **이미지 갤러리**
   - Lightbox 모달
   - 이미지 확대/축소

5. **로딩 상태**
   - 스켈레톤 UI
   - 프로그레스 바
