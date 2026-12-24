# 클레이 보행자 캐릭터

사용자가 제공한 클레이 캐릭터 WebP 6장을 그대로 적용했다. 이 폴더의 PNG는 같은 그림의 형식 변환본이다. 보행속도 그래프는 `grandmother_walker`, `grandfather`, `grandmother`, `adult`를 사용하고, 인터랙션 A·B·C는 각각 `grandfather_stride`, `grandmother_walker`, `grandfather_trolley`를 사용한다.

- 미리보기: [`characters.html`](../../characters.html)
- 웹용: `img/characters/*.webp` (투명 배경)
- 고해상도 원본: 이 폴더의 `*.png` (투명 배경)
- 배치 기준: `manifest.json`의 이미지 크기와 `foot_y_px`

이미지 높이를 화면에서 `H`픽셀로 표시한다면, 이미지의 상단을 `도로면 y - H × foot_y_px / 원본 높이`에 놓는다. 보행보조기 바퀴와 장바구니 바퀴도 같은 기준을 쓴다.

이 파일은 입체 점토 인형의 **렌더 이미지**다. 수정 가능한 입체 메시나 프레임별 걷기 애니메이션은 포함하지 않는다. 과거의 매끈한 모델 시안은 이번 자산과 모양이 달라 이 폴더에서 제외했다.
