# Portfolder 공개 배포 코드

인트로·메인·About은 공개 사이트의 루트(/)에 함께 있습니다. /about은 별도 공개 페이지가 없습니다.
Works 목록, 목록에서 발견한 상세 페이지, Contact의 HTML과 CSS를 각각 담았습니다.

- pages/ 아래의 HTML은 서버 응답 원본입니다.
- 각 .inline.css는 같은 이름의 HTML에서 style 태그를 순서대로 모았습니다.
- modules/에는 해당 페이지의 modulepreload 및 모듈 script와, 확인된 상대 경로 정적 import를 저장했습니다.
- page-urls.tsv와 module-urls.tsv에서 파일의 출처를 확인할 수 있습니다.
- 이미지·폰트 바이너리와 외부 서비스는 URL 참조 상태입니다. 소스맵, Framer 편집 원본, 독립 실행용 배포 설정은 들어 있지 않습니다.
- Playground 페이지는 수집 범위에서 제외했습니다. 공통 모듈과 원본 HTML에는 기존 경로를 가리키는 링크가 남아 있습니다.

홈의 Preloader 표기와 인트로 색상 토큰이 포함된 모듈

- `modules/YGRfiE3HjDMm0VDvQE8SemKHG3cyAekNcO52eM84edM.DVuyKOZa.mjs`
