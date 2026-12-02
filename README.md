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
| 챕터 색, PC 오른쪽 탭, 모바일 위쪽 탭, 스크롤, 반응형 | `assets/portfolio.css` |
| 공통 폴더 프레임과 내비게이션 | `source/page.html`, `source/build.py` |
| MAIN, ABOUT, CONTACT 문구와 프로젝트 상세 본문 | `source/content/` |
| Works 프로젝트명, 순서, 분류 | `source/projects.json` |
| 인트로 첫 진입과 Grid/List 상태 복원 | `assets/intro.js`, `assets/portfolio.js` |

CSS 수정은 새로고침하면 반영됩니다. `source/`의 HTML·데이터를 수정하면
`python3 source/build.py`로 실행용 HTML을 다시 만드세요.

## 실행본과 Framer 참고 코드

루트 `index.html`, `about.html`, `works.html`, `contact.html`과
`work/`의 네 상세 페이지가 실행본입니다. 누락된 CSS를 참조하던 Framer HTML,
배포 모듈과 SVG 에셋은 `reference/framer-source.zip`에 참고용으로 보관했습니다.
실행본에서는 별도 SVG 에셋 없이 CSS로 탭을 그립니다.

프로젝트 상세 본문과 링크는 업로드한 파일의 내용을 사용합니다. 기존 임시 이미지는
임시 표시로 남아 있습니다. Contact의 연락처는 기존 이메일과 GitHub 링크를 사용합니다.
Vercel에서는 이 폴더를 정적 사이트로 배포할 수 있습니다.
