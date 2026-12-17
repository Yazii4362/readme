# PAIRCHIVE — landing

페어카이브(PAIRCHIVE) 서비스 유입 랜딩페이지. 이 저장소의 `pairchive-landing` 브랜치에만 들어 있는 정적 사이트입니다. `main`(포트폴리오)과 파일을 공유하지 않습니다.

- 사이트: `index.html` · `styles.css` · `main.js` · `assets/`
- 모든 CTA는 실제 서비스 `https://pairchive.vercel.app/` 로 연결됩니다.
- 앱 화면은 라이브 서비스의 데모 계정에서 모바일(390×844)로 직접 캡처해 `assets/img/screen-*.webp` 로 넣었습니다. 폰 목업 프레임은 CSS(`.device`)로 그립니다.
- 로고·리액션 아이콘은 페어카이브 앱 에셋을 그대로 사용했습니다.
- 로컬 확인: `python3 -m http.server` 로 이 폴더를 열면 됩니다.
- 배포: Vercel 프로젝트 `pairchive-landing` (이 브랜치를 production 브랜치로 연결)
