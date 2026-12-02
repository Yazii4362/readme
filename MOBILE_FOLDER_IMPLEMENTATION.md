# 모바일 폴더 디자인 구현 가이드

## 📐 Figma SVG 기준 사양

### MO-main.svg
- **크기**: 480 × 572px (SVG 내보내기 크기)
- **배경색**: #9FD2FF (하늘색)
- **패턴**: 점(dot) 패턴 + 그레인(grain) 텍스처
- **구조**: 탭 → 본문 경계가 자연스럽게 이어짐

### Nav-Phone-Works.svg
- **탭 크기**: 105 × 24px (원본)
- **탭 겹침**: 20px
- **곡선**: 상단 모서리 8px border-radius
- **순서**: CONTACT → ABOUT → WORKS → MAIN (왼쪽 → 오른쪽)

## 🎨 챕터별 색상

| 챕터 | CSS 변수 | HEX 값 |
|------|----------|--------|
| MAIN | `--chapter-main` | `#9FD2FF` |
| ABOUT | `--chapter-about` | `#F6C98B` |
| WORKS | `--chapter-works` | `#DB492C` |
| CONTACT | `--chapter-contact` | `#9B5B55` |

## 📱 반응형 브레이크포인트

### 480px 이상 (기본)
```css
--tab-width: 105px;
--tab-height: 24px;
--tab-overlap: 20px;
font-size: 10px;
padding: 0 14px;
```

### 402px 이하
```css
min-width: 78px;
font-size: 9.5px;
padding: 0 12px;
--tab-overlap: 18px;
```

### 390px 이하
```css
min-width: 74px;
font-size: 9px;
padding: 0 11px;
--tab-overlap: 17px;
```

### 360px 이하
```css
min-width: 68px;
font-size: 8.5px;
padding: 0 10px;
letter-spacing: 0.03em;
--tab-overlap: 15px;
```

## 🏗️ HTML 구조

```html
<div class="desk">
  <article class="folder" data-open="main">
    <!-- 탭 네비게이션 -->
    <div class="folder-tabs" role="tablist">
      <button class="folder-tab" data-chapter="contact">CONTACT</button>
      <button class="folder-tab" data-chapter="about">ABOUT</button>
      <button class="folder-tab" data-chapter="works">WORKS</button>
      <button class="folder-tab" data-chapter="main" aria-selected="true">MAIN</button>
    </div>
    
    <!-- 콘텐츠 영역 -->
    <div class="folder-sheet">
      <section class="sheet" data-sheet="main">
        <!-- 본문 내용 -->
      </section>
    </div>
  </article>
</div>
```

## 🎭 주요 CSS 구현

### 1. 탭 곡선 (Figma SVG 기반)
```css
.folder-tab {
  border-radius: 8px 8px 0 0;
  /* 상단 모서리만 둥글게 */
}
```

### 2. 탭 겹침 효과
```css
.folder-tab:not(:first-child) {
  margin-left: calc(var(--tab-overlap) * -1);
  /* 음수 마진으로 이전 탭과 겹침 */
}
```

### 3. 점 패턴 배경
```css
.folder-sheet::before {
  background-image: 
    radial-gradient(circle, rgba(0, 0, 0, 0.08) 1px, transparent 1px);
  background-size: 32px 32px;
}
```

### 4. 그레인 텍스처
```css
.folder-sheet::after {
  opacity: 0.4;
  mix-blend-mode: overlay;
  background-image: url('data:image/svg+xml...');
  /* SVG 노이즈 필터 */
}
```

### 5. 활성 탭 연결
```css
.folder[data-open="main"] .folder-sheet {
  background: var(--chapter-main);
}

.folder-tab[aria-selected="true"] {
  z-index: 15;
  /* 활성 탭이 본문 위로 */
}
```

## ✅ 구현 체크리스트

### 비주얼
- [x] 하늘색 (#9FD2FF) MAIN 배경
- [x] 점 패턴 (32px 간격)
- [x] 그레인 텍스처 오버레이
- [x] 탭 곡선 (8px border-radius)
- [x] 탭 겹침 (20px)
- [x] 탭-본문 경계 연결

### 반응형
- [x] 480px 기본 크기
- [x] 402px 이하 조정
- [x] 390px 이하 조정
- [x] 360px 이하 조정
- [x] 라벨 잘림 방지

### 인터랙션
- [x] 탭 클릭으로 챕터 전환
- [x] 활성 탭 시각적 강조
- [x] 본문 배경색 동기화
- [x] 스크롤 가능한 콘텐츠
- [x] 키보드 접근성 (Tab, Enter)
- [x] 호버 효과

### 접근성
- [x] ARIA roles (tablist, tab, tabpanel)
- [x] aria-selected 속성
- [x] aria-controls 연결
- [x] 키보드 네비게이션
- [x] Focus-visible 스타일

## 🧪 테스트 케이스

### 1. 원본 크기 비교 (480px)
```
✓ SVG와 구현 캡처를 겹쳐서 비교
✓ 탭 위치, 크기, 곡선 일치 확인
✓ 배경색, 패턴 일치 확인
```

### 2. 좁은 화면 (360px)
```
✓ 탭 라벨이 잘리지 않음
✓ 탭 겹침이 자연스러움
✓ 본문 여백 유지
```

### 3. 중간 화면 (390px, 402px)
```
✓ 탭 간격 균등
✓ 폰트 크기 가독성
✓ 터치 영역 충분 (최소 44px)
```

### 4. 챕터 전환
```
✓ MAIN → WORKS: 하늘색 → 레드
✓ WORKS → ABOUT: 레드 → 노란색
✓ ABOUT → CONTACT: 노란색 → 갈색
✓ 활성 탭이 본문과 매끄럽게 연결
```

### 5. 스크롤
```
✓ 탭은 고정, 본문만 스크롤
✓ 점 패턴이 본문과 함께 스크롤
✓ 그레인은 고정 (배경 레이어)
```

## 🔧 문제 해결

### 탭이 잘리는 경우
```css
/* min-width를 줄이고 padding 조정 */
@media (max-width: 360px) {
  .folder-tab {
    min-width: 68px;
    padding: 0 10px;
  }
}
```

### 겹침이 너무 많은 경우
```css
/* --tab-overlap 값 감소 */
:root {
  --tab-overlap: 15px; /* 기본 20px */
}
```

### 본문과 탭 경계에 틈이 보이는 경우
```css
/* z-index 조정 */
.folder-tab[aria-selected="true"] {
  z-index: 15;
  position: relative;
}

.folder-sheet {
  z-index: 5;
}
```

## 📊 Figma vs 구현 차이점

| 요소 | Figma SVG | 구현 | 비고 |
|------|-----------|------|------|
| 탭 곡선 | 복잡한 path | border-radius 8px | 시각적으로 유사, 코드 간결 |
| 그레인 | 이미지 | SVG filter | 동적 생성, 파일 없음 |
| 점 패턴 | 개별 circle | radial-gradient | CSS로 재현, 성능 우수 |
| 겹침 | 절대 위치 | negative margin | 반응형 용이 |

## 🚀 배포 완료

- **Live URL**: https://yazii4362.github.io/readme/
- **테스트**: 모바일 개발자 도구에서 360px ~ 480px 확인
- **브라우저**: Chrome, Safari, Firefox 호환

## 💡 향후 개선 아이디어

1. **스와이프 제스처**: 모바일에서 탭 간 스와이프로 전환
2. **탭 애니메이션**: 탭 전환 시 부드러운 슬라이드 효과
3. **동적 패턴**: 챕터별로 다른 패턴/텍스처
4. **다크 모드**: 밤 시간대 자동 전환
5. **탭 인디케이터**: 현재 위치를 보여주는 작은 도트
