# 또 그 자리였다(가제) — 인터랙티브 특집

서울 노인 보행안전 탐사보도 「또 그 자리였다(가제)」의 스크롤텔링 인터랙티브 페이지. 서울 교통안전 라이브(프로젝트 3) 팀 작업물이며, 본 사이트와는 링크로만 연결된다.

- 본 사이트: [서울 교통안전 라이브](https://flask-production-343483a0.up.railway.app/)
- 배포: GitHub Pages — https://csycmr.github.io/team_traffic_interactive/ (`main` 브랜치, 저장소 루트)

## 구성

| 경로 | 내용 |
|---|---|
| `index.html` | 페이지 본문(프롤로그 · 1부 반복 · 2부 횡단 · 3부 제도 · 4부 대안 · 에필로그) |
| `style.css` | 스타일 |
| `script.js` | 스크롤텔링, SVG 차트, 횡단 시뮬레이터 A·B·C, 카카오 로드뷰 |
| `data/elder-road.json` | 화면 수치 전체. 서울 교통안전 라이브 `GET /api/feature/elder-road` 응답의 스냅숏 |
| `img/` | TAAS 다발지역 지도 캡처와 프롤로그 AI 재구성 일러스트 |
| `img/characters/` · `assets/characters/` | 영상 참고 클레이 보행자 5종의 투명 이미지·3D 모델·미리보기·배치 기준 |
| `img/grandpa_*.webp` | 횡단 시뮬레이터 A·B·C에 쓰는 투명 배경 3D 점토 인형 렌더 |
| `assets/grandpa_*.glb` · `tools/make_grandpa.py` | 지팡이/장바구니 3D 원형과 Blender 생성 스크립트 |

화면의 숫자는 HTML에 적지 않고 `data/elder-road.json`에서 채운다. 서버 없이 정적 파일만으로 동작한다.

프롤로그의 `img/gyeongdong_clay_reconstruction.webp`는 참고 도로 사진의 구도를 바탕으로 만든 AI 일러스트다. 상호와 간판은 식별되지 않도록 만들었으며, 2021년 사고의 실제 장소를 확인한 현장 사진이 아니다. 화면에도 사고 위치 미확정을 표시한다.

횡단 시뮬레이터는 A에서 지팡이, B·C에서 장바구니 캐릭터를 사용한다. Blender에서 만든 3D 모델을 투명 WebP로 렌더해 SVG 화면 안에서 움직인다. 걸음 속도, 신호 시간, 거리 계산은 기존 시뮬레이터 로직을 따른다. 원형은 `assets/`의 GLB 파일에 보관한다. `blender -b --python tools/make_grandpa.py -- --cane` 또는 `-- --cart`로 다시 렌더할 수 있으며, 렌더된 PNG를 투명 영역에 맞게 잘라 `img/`의 WebP로 교체한다.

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
