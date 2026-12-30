# 또 그 자리였다(가제) — 인터랙티브 특집

서울 노인 보행안전 탐사보도 「또 그 자리였다(가제)」의 스크롤텔링 인터랙티브 페이지. 서울 교통안전 라이브(프로젝트 3) 팀 작업물이며, 본 사이트와는 링크로만 연결된다.

- 본 사이트: [서울 교통안전 라이브](https://traffic-flask-394729787385.asia-northeast3.run.app/)
- 배포: GitHub Pages — https://csycmr.github.io/team_traffic_interactive/ (`main` 브랜치, 저장소 루트)

## 구성

| 경로 | 내용 |
|---|---|
| `index.html` | 페이지 본문(프롤로그 · 1부 반복 · 2부 횡단 · 3부 제도 · 4부 대안 · 에필로그) |
| `style.css` | 스타일 |
| `script.js` | 스크롤텔링, SVG 차트, 횡단 시뮬레이터 A·B·C, 카카오 로드뷰 |
| `data/elder-road.json` | 화면 수치 전체. 서울 교통안전 라이브 `GET /api/feature/elder-road` 응답의 스냅숏 |
| `img/` | TAAS 다발지역 지도 캡처와 프롤로그 AI 재구성 일러스트 |
| `characters.html` · `img/characters/` · `assets/characters/` | 클레이 보행자 5종과 느린 걸음 보조 컷의 미리보기·투명 이미지·배치 기준 |
| `img/characters/` | 횡단 시뮬레이터와 콘텐츠에 쓰는 클레이 보행자 투명 이미지 |

화면의 숫자는 HTML에 적지 않고 `data/elder-road.json`에서 채운다. 서버 없이 정적 파일만으로 동작한다.

프롤로그의 `img/gyeongdong_clay_reconstruction.webp`는 참고 도로 사진의 구도를 바탕으로 만든 AI 일러스트다. 상호와 간판은 식별되지 않도록 만들었으며, 2021년 사고의 실제 장소를 확인한 현장 사진이 아니다. 화면에도 사고 위치 미확정을 표시한다.

보행속도 그래프에는 일반 보행자, 할머니, 느린 걸음의 할아버지, 보행보조기를 미는 할머니 이미지를 차례로 사용한다. 횡단 시뮬레이터는 A에서 걷는 할아버지, B에서 보행보조기를 미는 할머니, C에서 장바구니를 끄는 할아버지 이미지를 사용한다. 여섯 이미지는 사용자가 제공한 클레이 캐릭터 파일이다. 걸음 속도, 신호 시간, 거리 계산은 기존 로직을 따른다. 캐릭터 전체는 [`characters.html`](characters.html)에서 볼 수 있다.

인터랙션 A·B·C는 2×2 스톱모션 시트에서 걷는 거리에 따라 네 컷을 순환한다. A·B는 사용자가 제공한 시트, C는 장바구니 캐릭터를 참고해 새로 만든 시트다. 정지·보행섬 대기·신호 종료 상태에서는 프레임도 멈춘다.

횡단 시뮬레이터 A·B·C의 배경은 첨부한 점토 도로 이미지에서 고정 신호등을 지운 `img/sim_clay_scene.png`다. C의 보행섬은 선택할 때 인도 점토 재질 SVG로 겹친다. 남은 시간은 신호등 위에 표시하고 마지막 10초(짧은 신호라면 마지막 1/3)에 초록불이 점멸한다. 거리·시간 계산은 기존 로직을 따른다.
캐릭터 이동 시작점은 왼쪽 인도 안쪽, 끝점은 오른쪽 인도 경계에 맞춘다. 신호등과 남은 시간은 기둥 없는 가로형 표시로 우상단에 둔다. 30m 계산은 두 지점 사이에 그대로 대응한다.

## 자료 갱신

원자료와 계산은 [csycmr/team_traffic_live](https://github.com/csycmr/team_traffic_live)의 `data/`와 `app/services/elder_road_service.py`에 있다. 수치가 바뀌면 그 저장소에서 아래처럼 JSON을 다시 만들어 이 저장소의 `data/elder-road.json`을 교체한다.

```bash
python -c "import json; from app.services.elder_road_service import elder_road_feature; json.dump(elder_road_feature().model_dump(mode='json'), open('elder-road.json','w'), ensure_ascii=False, indent=1)"
```

## 카카오맵 로드뷰

`index.html`의 카카오맵 JavaScript 키는 카카오 디벨로퍼스 앱의 [플랫폼 > Web] 사이트 도메인에 배포 주소(`https://csycmr.github.io`)가 등록되어 있어야 동작한다. 등록 전에는 로드뷰 자리에 대체 화면이 나온다.

## 로컬 확인

```bash
python -m http.server 8000
# http://localhost:8000
```
