# 클레이 보행자 캐릭터 5종

첨부된 횡단 영상의 작은 인형 비율, 무광 점토 질감, 측면 보행 구도와 색감을 참고해 새로 만든 캐릭터다. 영상 속 캐릭터의 프레임을 잘라 쓰거나 그대로 복제한 것은 아니다.

| 캐릭터 | 이미지 | 3D 원형 |
|---|---|---|
| 할아버지 | `img/characters/grandfather.webp` | `grandfather.glb` |
| 할머니 | `img/characters/grandmother.webp` | `grandmother.glb` |
| 일반 보행자 | `img/characters/adult.webp` | `adult.glb` |
| 보행기 할머니 | `img/characters/grandmother_walker.webp` | `grandmother_walker.glb` |
| 장바구니 할아버지 | `img/characters/grandfather_trolley.webp` | `grandfather_trolley.glb` |

`img/characters/character_sheet.jpg`에서 다섯 모습을 한눈에 볼 수 있다. WebP와 PNG는 투명 배경 768×768px이며, 인물은 화면 오른쪽을 바라본다. 인터랙션에서 발을 도로면에 붙일 때는 `manifest.json`의 `foot_y_px`를 사용한다. 화면에서 이미지 높이를 `H`로 표시하면 이미지 위쪽을 `도로면 y - H × foot_y_px / 768`에 놓는다. 보행기와 장바구니의 바퀴도 같은 기준에 맞췄다.

Blender 4.x에서 `blender -b --python tools/make_characters.py`로 투명 PNG와 GLB를 다시 만들 수 있다. 프레임별 걷기 애니메이션은 아직 포함하지 않았다. 현재 WebP는 한 가지 걸음 자세이며, 인터랙션의 좌표 이동에 바로 사용할 수 있다.
