# 임예지 포트폴리오

`readme` 폴더를 Cursor에서 열고, 루트 `index.html`을 Live Server로 실행하세요.
터미널에서 실행할 때는 같은 폴더에서 아래 명령을 사용합니다.

```sh
python3 -m http.server 5502
```

브라우저에서 `http://localhost:5502/`를 엽니다. 별도 npm 설치는 필요 없습니다.

## 어디를 수정할지

| 수정할 부분 | 파일 |
| --- | --- |
| 챕터 색, PC 오른쪽 탭, 모바일 위쪽 탭, 스크롤, 반응형 | `assets/common.css` |
| 공통 폴더 프레임과 내비게이션 | `source/page.html`, `source/build.py` |
| 홈, CONTACT, 동료 리뷰와 프로젝트 상세 본문 | `source/content/` |
| Works 프로젝트명, 순서, 분류 | `source/projects.json` |
| 인트로 첫 진입과 Grid/List 상태 복원 | `assets/intro.js`, `assets/portfolio.js` |

CSS 수정은 새로고침하면 반영됩니다. `source/`의 HTML·데이터를 수정하면
`python3 source/build.py`로 실행용 HTML을 다시 만드세요.

## 실행본과 Framer 참고 코드

루트 `index.html`, `works.html`, `peerreview.html`, `contact.html`과
`work/`의 네 상세 페이지가 실행본입니다. 누락된 CSS를 참조하던 Framer HTML,
배포 모듈과 SVG 에셋은 `reference/framer-source.zip`에 참고용으로 보관했습니다.
실행본에서는 별도 SVG 에셋 없이 CSS로 탭을 그립니다.

프로젝트 상세 본문과 링크는 업로드한 파일의 내용을 사용합니다. 기존 임시 이미지는
임시 표시로 남아 있습니다. Contact의 연락처는 기존 이메일과 GitHub 링크를 사용합니다.
Vercel에서는 이 폴더를 정적 사이트로 배포할 수 있습니다.


## 레이아웃 수정 위치

- 공통 폴더와 반응형 탭: `assets/common.css`
- 홈 타이포, 중앙 이미지, 프로젝트 인덱스: `assets/main.css`, `source/content/main.html`
- Works 카드 배치와 보기 전환: `assets/works.css`, `source/projects.json`
- 프로젝트 상세의 제목, 소개와 메타데이터: `assets/case-study.css`, `source/content/`
- 동료 리뷰 가로 배치: `assets/peerreview.css`
- 연락처와 문의 폼: `assets/contact.css`, `source/content/contact.html`

Contact 폼은 입력한 내용을 이메일 초안으로 만들어 기기의 기본 메일 앱을 엽니다.
