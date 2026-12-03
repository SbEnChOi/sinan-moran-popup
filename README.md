# 우리 동네 팝업북 · 신안모란 11단지

군포시 산본동 신안모란 11단지(1151~1158동)를 겨울 저녁의 종이 팝업북으로 만든 브라우저 3D 장면.
`papercraft` 스킬(xikhar/papercraft v0.6.0)로 만들었다.

## 여는 법
```bash
cd /root/hermes-files/projects/sinan-moran-popup
npx serve .          # 또는: python3 -m http.server 8000
```
브라우저에서 `http://localhost:3000/` (python이면 `:8000/`). three.js를 CDN에서 받으므로 인터넷이 필요하다.

- 방향키 / WASD: 아이가 걷는다
- 클릭: 책장이 접혔다 펴진다(종이 소리)
- 드래그: 둘러보기
- `?mood=snowday`: 눈 온 낮 · `?still`: 걷기 끔 · `?test`: 재료 시험 카드

## 파일
| 파일 | 내용 |
|---|---|
| `scene.js` | 이 세계: paper spec, 빛, 땅 인쇄, 건물 배치, 아이 모형, 채움, 눈 |
| `pieces.js` | 조각 디자인: 아파트 정면·옆벽, 상가·노인정·유치원, 나무, 차, 놀이기구, 동물 |
| `site.js` | 실제 단지 배치(OpenStreetMap, © OpenStreetMap contributors, ODbL) |
| `harness.js`, `lib/` | 스킬이 주는 받침 코드(수정 안 함) |

## 캡처 다시 찍기
```bash
/root/hermes-workspace/venvs/papercraft/bin/python /root/.hermes/skills/papercraft/scripts/capture.py . overview --out <폴더>
```
