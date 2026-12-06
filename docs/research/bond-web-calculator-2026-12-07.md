# 채권온도 웹 계산기 및 설치 유입 측정

## 변경 범위

- 기존 `https://twinlabs.studio/bond-temperature/` hero에서 `calculator.html`로 연결한다. 사이트와 다른 앱 URL은 유지한다.
- 단일 원화 고정금리 일반 이표채를 이자지급일에 매수하고 액면 만기상환까지 보유하는 모델이다. 실제 매수금액과 액면을 구분하고, 정수 지급회차만 허용한다.
- 입력은 브라우저 메모리에서만 계산한다. 서버/API/CDN/저장소/외부 추적 코드를 추가하지 않았다. 이 페이지에 재사용할 기존 웹 Analytics가 없으므로 웹 방문·계산·CTA 클릭 이벤트의 집계는 제공하지 않는다.
- 앱 저장소 `/Users/twinlabs/Projects/apps/bond_temperature`의 `faca0a067d746344330a55e668efbc09d5a5b9f4`를 읽기 전용으로 확인했다. `bond_calculator.dart`, `number_formatters.dart`, `docs/tax-calculation.md`의 세후 쿠폰/총수령액/상환 손익 용어와 원 표시 반올림을 맞췄다. 앱의 수익률→이론가격 역산과 날짜→회차 반올림 대신 웹은 가격을 직접 입력하고 정수 회차를 요구한다.
- 기존 앱과 동일하게 쿠폰에만 세율을 적용하며 세율은 수정 가능하다. 발행할인·상환할증·경과이자·수수료·종합과세·절세계좌 등 미반영 범위를 페이지에 명시했다. [국세청 금융소득 안내](https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7914&mi=6478)의 일반 이자소득 14% 안내를 확인했다. 앱 문서의 과거 `cntntsId=7703` 링크는 현재 다른 내용으로 연결되어 재사용하지 않았다.

## 검증

`node tools/check-bond-calculator.cjs` 및 `git diff --check` 통과. 독립 현금흐름 합산, 기본 예시, 할증매수 손실, 쿠폰 0, 세율 0/100, 1개월/50년 경계, NaN/무한대/음수/범위 초과/비정수 및 지급주기 불일치와 두 캠페인 href를 검증한다.

기본 예시: 액면 1,000,000원, 매수 980,000원, 연 쿠폰 4%, 12개월, 반기 지급, 세율 15.4%. 이자 40,000원, 세금 6,160원, 세후 이자 33,840원, 세후 총수령액 1,033,840원, 손익 53,840원, 총 수익률 5.49%. 매수가 1,100,000원이면 손익 −66,160원, −6.01%.

Orca 내장 브라우저에서 1440×1050 desktop 및 390×844 mobile 렌더링과 320px 가로 넘침 없음을 확인했다. 기본 계산, 손실 계산, Enter 제출, 결과 포커스, 입력 수정 시 이전 결과 숨김, 잘못된 지급회차의 alert/포커스를 확인했다. 모든 입력에 label, 원화/백분율 단위, decimal/numeric inputmode, native required/min/max/step 검증이 있다. 콘솔 오류 없고 리소스 요청은 동일 origin의 CSS/JS/아이콘뿐이다. 실제 iOS/Android 기기나 스크린리더 전수검사는 수행하지 않았다.

스크린샷은 로컬 `/Users/twinlabs/Projects/reports/bond-web-calc-2026-12-07/`에 보관한다. 콘솔 계정 화면은 공개 저장소에 넣지 않는다.

## 캠페인 링크 및 스토어 검증

2026-12-07 KST, 인증된 App Store Connect의 채권온도(6814157574) → Analytics → Acquisition → Campaigns → Generate a Campaign Link에서 `bond_web_calc`를 입력하여 공식 링크를 생성했다.

생성기 출력: `https://apps.apple.com/app/apple-store/id6814157574?pt=127521610&ct=bond_web_calc&mt=8`.

이 지역 미지정 URL은 데스크톱 웹에서 미국 App Store 오류를 표시했다. 따라서 검증된 한국 상품 전체 경로에 **생성기의 pt/ct/mt를 그대로 유지**하여 CTA를 제공한다:

`https://apps.apple.com/kr/app/%EC%B1%84%EA%B6%8C%EC%98%A8%EB%8F%84-%EC%B1%84%EA%B6%8C-%EA%B3%84%EC%82%B0%EA%B8%B0/id6814157574?pt=127521610&ct=bond_web_calc&mt=8`

브라우저에서 실제 채권온도 상품과 제목을 확인했다. Apple 웹은 로드 후 주소에서 쿼리를 정리하므로 최종 canonical만으로 캠페인 귀속 성공을 주장하지 않는다. href의 공식 token을 검증했으며 실제 first-time download 귀속은 향후 보고서로 확인해야 한다.

Android CTA:

`https://play.google.com/store/apps/details?id=studio.twinlabs.bondtemperature&referrer=utm_source%3Dtwinlabs_web%26utm_medium%3Dreferral%26utm_campaign%3Dbond_web_calc&utm_source=twinlabs_web&utm_medium=referral&utm_campaign=bond_web_calc`

referrer를 한 번 URL decode했을 때 `utm_source=twinlabs_web&utm_medium=referral&utm_campaign=bond_web_calc`이다. 브라우저에서 해당 패키지의 실제 채권온도 상품 페이지를 확인했다. 이 QA 과정의 스토어 페이지 요청은 자연 유입/설치 실적이 아니다. 설치하거나 앱을 실행하지 않았다.

## 출시 전 관측 기준선과 후속 보고 경로

측정 시각: 2026-12-07 약 00:45–00:51 KST (2026-12-06 15:45–15:51 UTC). 아래는 **전체 앱의 기존 기간 집계**이며 웹 캠페인 성과가 아니다. 캠페인 미노출을 0 설치로 해석하지 않는다.

### iOS

[채권온도 Campaigns](https://appstoreconnect.apple.com/apps/6814157574/analytics/acquisition/campaigns?dateSpec=d90). 최초 관측 화면은 Sep 6–Dec 4, App Download Date: All, `There isn't enough data to display campaigns.`였다. 공식 생성기에는 최소 5개 개별 Apple Account 설치 조건이 표시된다.

후속 확인: 출시 이후 기간을 선택하고 campaign `bond_web_calc`의 First-Time Downloads를 확인한다. [Apple 공식 설명](https://developer.apple.com/help/app-store-connect-analytics/acquisition/campaign-links)에 따라 링크 클릭 후 24시간 내 최초 다운로드가 대상이고, 보고 노출은 적어도 24시간 뒤 및 최소 계정 수 조건을 충족해야 한다. 최초 점검은 출시+24시간 이후에 하되, 임계치 미달·지연·진짜 0을 구분한다. 방문이나 CTA 검증만으로 다운로드를 주장하지 않는다.

### Android

[해당 앱 Play 대시보드](https://play.google.com/console/u/0/developers/6277401173919499439/app/4972686076590176460/app-dashboard), [성장 개요](https://play.google.com/console/u/0/developers/6277401173919499439/app/4972686076590176460/grow-overview), [스토어 분석](https://play.google.com/console/u/0/developers/6277401173919499439/app/4972686076590176460/reporting/acquisition/overview), [등록정보 실적](https://play.google.com/console/u/0/developers/6277401173919499439/app/4972686076590176460/store-listings).

인증 콘솔에서 채권온도 package와 프로덕션 상태를 확인했다. 지난 28일 앱 전체 대시보드는 기기 획득 2, 처음 실행한 기기 1, 월간 활성 기기 3을 표시했다. 등록정보 화면은 2026-11-06–12-03 URL 기간에서 방문자 14, **순 사용자 설치 클릭수 2**, 클릭률 14%를 표시했다. 같은 화면의 기본 등록정보 행은 방문자 16과 전환율 6.3%를 따로 표시하여 범위가 일치하지 않으므로 합치지 않는다. 이 클릭수는 실제 설치가 아니다. [Google 공식 설명](https://support.google.com/googleplay/android-developer/answer/9859173)에 따라 2026년 새 실적 보고서는 클릭 의도를 측정한다. 기존 acquisition 개요는 성장/등록정보/통계로 이동하라는 화면이며 캠페인별 실제 설치 export는 이번 확인에서 확보하지 못했다.

[Firebase Bond Temperature](https://console.firebase.google.com/project/bond-temperature-prod/analytics), [GA4 사용자 획득](https://analytics.google.com/analytics/web/?authuser=0&hl=ko#/a391717501p555093080/reports/explorer?r=lifecycle-user-acquisition-v2).

속성 `555093080`, 계정 `391717501`, 이름 `bond-temperature-prod`를 인증 화면과 Firebase의 Google Analytics 링크에서 확인했다. 2026-11-09–12-06, 모든 플랫폼 Firebase 개요의 first_open은 5였다. 사용자 획득에서 첫 사용자 캠페인, 이벤트 수 = first_open, 플랫폼 = Android를 적용하면 first_open은 4, (direct) 2와 (not set) 2로 표시됐다. 이는 설치 후 최초 실행 proxy이며 순수 다운로드 수가 아니다. 오늘을 포함한 집계/Play의 기간 차이도 있어 서로 일치한다고 가정하지 않는다.

후속 필터: 출시일 이후 날짜, 플랫폼 Android, 첫 사용자 캠페인 정확히 `bond_web_calc`, 첫 사용자 소스 `twinlabs_web`, 매체 `referral`, 이벤트 `first_open`. [Google 귀속 문서](https://support.google.com/analytics/answer/10311900)는 Firebase SDK가 앱을 열 때 실행되므로 first_open으로 측정하며 Play Store Referral API를 지원한다고 설명한다. 기존 앱은 firebase_analytics SDK를 사용하고 실제 first_open 수집도 확인됐지만, 이 신규 referrer의 실제 귀속은 아직 관측되지 않았다. 기존 출시 앱 코드는 변경하지 않았다. 자연 유입 후에도 캠페인이 지속적으로 (not set)으로만 남는 것이 확인되면 출시 Android 빌드의 Analytics 활성화/동의/Install Referrer 의존성을 점검하는 좁은 별도 후속 작업을 제안한다. 현재는 지속적인 귀속 결함이 입증되지 않았다.

첫 캠페인 관측 때는 관측시각·보고기간·필터·데이터 최신일·임계치·이벤트/설치 정의를 함께 기록한다. 실사용 유입 이전에는 `pending / not yet observed`가 올바른 상태다.

## 배포

작업 시작 때 원격 HEAD가 main이고 `origin/main = f1103ee2f9b1d15a1d24a06ba8234ad371432c7e`임을 확인했다. 독립 Orca worktree의 `i-kay/bond-web-tax-calculator`에서 작업했다. GitHub Pages 설정은 기존 main:/, CNAME twinlabs.studio, HTTPS enforced이다. 브랜치 보호와 ruleset은 없고 기존 PR 병합 경로를 사용한다. 배포 SHA·시간·live 확인은 최종 로컬 결과 보고서에 기록한다.
