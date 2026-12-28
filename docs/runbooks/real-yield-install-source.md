# Real Yield 웹에서 앱 설치까지 측정하기

2026년 12월 21~27일 KST 웹 스트림 16591669902에서 21일 00~01시 시험 구간을 제외하면 1명, 스토어 이동 0명이었다. 기존 링크로는 계산기와 앱 소개 유입을 구분할 수 없었다. 새 링크 배포 이후부터 별도 집계한다.

| 출발 페이지 | Apple ct 및 Google utm_campaign |
| --- | --- |
| /real-yield/ 상단 및 하단 | ry_web_intro |
| /real-yield/calculator.html 결과 | ry_web_calc |

웹 분석을 허용한 브라우저에서만 링크를 변경한다. 미선택, 거절, 철회, 자바스크립트 미실행 시 기존 링크를 쓴다. 두 페이지 외의 링크 및 구조화 데이터는 그대로 둔다. 페이지 URL, 유입 쿼리, 입력값, 식별자를 전달하지 않는다.

- [웹 GA4](https://analytics.google.com/analytics/web/?hl=ko#/a391717501p533649965/reports/)에서 해당 스트림과 페이지 경로로 한정한다. 같은 기간과 페이지의 ry_app_store_click 또는 ry_play_store_click 순사용자를 방문 순사용자로 나누고, 순서를 확인할 때는 방문 후 같은 세션의 클릭만 포함한다. 여러 버튼과 일별 순사용자를 합하지 않는다.
- [App Store Connect](https://appstoreconnect.apple.com/apps/6759360893/analytics/acquisition/campaigns)에서 캠페인별 최초 다운로드를 본다. [동일 개발 계정에서 발급된 공개 pt](../research/bond-web-calculator-2026-12-07.md)를 재사용했다. [Apple 캠페인 안내](https://developer.apple.com/help/app-store-connect-analytics/acquisition/campaign-links)에 따라 최소 24시간과 캠페인별 최초 다운로드 사용자 5명 조건을 고려한다.
- [Google Play](https://play.google.com/console/u/0/developers/6277401173919499439/app/4972662058600506791/store-listings)에서 외부 추천의 UTM 소스 twinlabs_web 및 캠페인을 필터링한다. [등록정보의 설치 클릭](https://support.google.com/googleplay/android-developer/answer/9859173)과 [획득 보고서](https://support.google.com/googleplay/android-developer/answer/6135870)의 신규 사용자를 구분한다. Play 설치 리퍼러는 외부 UTM 세 항목과 같은 값으로 한 번 인코딩한다. Android GA4 첫 사용자 캠페인별 first_open은 별도 보조 지표다.
- 웹 KST, Apple UTC, Play PT의 경계와 집계 지연을 적는다. 동의 범위, 출처, 기간, 사용자 단위가 맞지 않거나 캠페인 수치가 숨겨진 경우 웹 설치율은 산출하지 않는다. 전체 설치 수로 대체하지 않는다.

Chrome과 Playwright가 설치된 환경에서 `node tools/check-real-yield-attribution.cjs`를 실행한다. 운영 도메인을 로컬 파일로 대체하고 모든 외부 요청을 차단한다. 배포 후에는 실제 스토어 클릭을 만들지 않고 공개 HTML과 버전이 붙은 JS의 내용을 비교한다.
