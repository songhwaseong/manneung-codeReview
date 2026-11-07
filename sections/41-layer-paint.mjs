// 8. learning-tools — 레이어 그림(.layers). 이미지 편집 2단계로, 포토샵식 레이어 편집기와 PSD 열기·저장.
//
// 2026-10-16~18 사흘 사이 여섯 파일이 들어왔다. 파일 형식·순수 계산(layer-doc.js)과 화면(layer-editor.js)을 나누고,
// 무거운 계산(배경 지우기 · 필터 · 고급 개체 · 내용 인식 채우기)은 화면 없이 RGBA 배열만 다루는 파일로 따로 뺐다.
// layer-editor.js 는 mountLayerEditor 한 함수가 파일 전부라, 리뷰 상한(MAX_LINES)을 넘겨 지은이가 붙인
// "// ===== … =====" 머리 주석 한 곳에서 둘로 나눠 싣는다(README "구간 분할" 참고).

import { linesLabel, functionShare } from '../lib/source-metrics.mjs';

export default ({ helpers, rootDir }) => {
  const { mod } = helpers;
  const G = '레이어 그림';
  const editorLines = linesLabel(rootDir, 'src/js/layer-editor.js');
  const docLines = linesLabel(rootDir, 'src/js/layer-doc.js');
  const mountShare = functionShare(rootDir, 'src/js/layer-editor.js', 'mountLayerEditor');

  return [
    mod('layer-doc.js', {
      group: G,
      title: 'layer-doc.js — .layers 파일 형식과 계산',
      subtitle: `${docLines ?? ''} — 레이어 모델·되돌리기 기록·합성·PSD 왕복`,
      summary:
        '.layers 는 무압축 ZIP 입니다(일기장과 같은 diaryZipBuild/diaryZipRead) — layers.json(문서 크기·레이어 차례·속성) 과 layers/<id>.png. ' +
        '레이어마다 제 크기의 캔버스와 자리(x,y)를 가져 옮기기는 자리만 바꾸고, 그릴 때만 문서 전체를 덮도록 넓힙니다(넓힌 만큼 ox·oy 에 쌓아 되돌리기 좌표가 어긋나지 않게). ' +
        '혼합 모드 27가지·클리핑·통과 그룹·마스크·레이어 효과·조정 레이어 합성, 벡터 글자·도형, 선택 마스크·변형 상자 계산, 그리고 ag-psd(지연 로드 묶음 "psd") 를 거친 PSD 열기·저장이 이 파일에 있습니다.',
      usage: [
        {
          title: '장수가 아니라 메모리로 막는다',
          body:
            '레이어 수 상한(300)은 목록이 지나치게 길어지지 않게 넉넉히만 두고, 실제 한도는 그림·마스크 픽셀 합계(RGBA 4바이트) 1.5GB 입니다 — layerPixelBytes 가 조정 레이어·그룹처럼 그림이 없는 것은 빼고 셉니다. ' +
            '되돌리기 기록도 60단계와 400MB 중 먼저 닿는 쪽에서 오래된 것을 버립니다. 한 변 8000px, 내보내기 3,200만 화소 상한은 큰 캔버스를 만들기 전에 layerExportPlan 이 먼저 봅니다.',
        },
        {
          title: 'PSD 는 바꾼 것을 알린다',
          body:
            'layerFromPsd 는 레이어 그림 상태와 함께 notes 를 돌려줍니다 — 근사로 옮긴 프리셋·조정·효과, 16·32비트에서 8비트로 내린 것, CMYK 를 합친 그림 한 장으로 읽은 것. ' +
            '저장 쪽(layerToPsd)도 복합 조정을 통과 그룹에 담아 마스크·불투명도를 한 번만 적용하는 식으로, ag-psd 가 표현하지 못하는 것을 어떻게 접었는지 주석에 남겼습니다.',
        },
        {
          title: '복구본은 문서 공용 길로',
          body:
            '편집이 멈추고 2.5초 뒤 layerDocPack 으로 ZIP 을 만들어 documents.js 의 saveDocumentRecoverySnapshot 에 넘깁니다. 다른 문서와 같은 복구 경로라 레이어 그림만의 저장소가 따로 없습니다.',
        },
      ],
      features: [
        { title: '합성', body: '혼합 모드 27가지, 칠 불투명도·Blend If, 클리핑 마스크, 통과 그룹(다섯 겹까지), 레이어 마스크·벡터 마스크.' },
        { title: '레이어 효과', body: '그림자·테두리·외부/내부 광선·경사와 엠보스·색/그라디언트 덧칠, 빠른 스타일과 효과 복사.' },
        { title: 'PSD', body: '열기(8·16·32비트, CMYK 는 합친 그림), 저장(조정 레이어·Blend If·고급 개체·베지어 뒤틀기 포함), 프리셋 근사 변환.' },
      ],
      files: [
        { path: 'docs/레이어그림-고급개체-설계.md', label: '레이어그림-고급개체-설계.md', description: '고급 개체(불변 원본 + 투영 행렬) 설계' },
        { path: 'docs/레이어그림-연결개체-PSD호환-검토.md', label: '레이어그림-연결개체-PSD호환-검토.md', description: '연결 개체·PSD 호환 검토' },
        { path: 'docs/레이어그림-다음작업-지시서.md', label: '레이어그림-다음작업-지시서.md', description: '남은 작업 지시서' },
        { path: 'tests/layer-doc.test.js', label: 'layer-doc.test.js', description: '파일 왕복·레이어 모델·합성·PSD 변환' },
        { path: 'tests/layer-blending.test.js', label: 'layer-blending.test.js', description: '혼합 모드·클리핑·통과 그룹이 포토샵 식과 같은 값' },
        { path: 'tests/layer-psd-adjustments.test.js', label: 'layer-psd-adjustments.test.js', description: '조정 레이어 PSD 왕복' },
        { path: 'tests/layer-snapshots.test.js', label: 'layer-snapshots.test.js', description: '기록 스냅샷·기록 붓과 되돌리기' },
        { path: 'tests/layer-export.test.js', label: 'layer-export.test.js', description: '내보내기 크기 계획·형식·배율' },
      ],
      notes: [
        {
          type: 'good',
          label: 'Good',
          body:
            '형식·계산을 화면에서 떼어 두어, 혼합 모드나 PSD 변환처럼 틀리면 눈으로 잡기 어려운 것을 node --test 로 숫자 대조합니다. ' +
            '포토샵 기능을 한꺼번에 넣은 뒤 고친 버그(분할 화면에서 단축키가 두 문서를 함께 수정, 클리핑·통과 그룹 합성 오류 등)가 layer-editor-regressions.test.js · layer-blending.test.js 의 회귀 테스트로 남았습니다.',
        },
        {
          type: 'risk',
          label: 'Risk',
          body:
            'PSD 크기 검사가 디코딩 뒤에 있습니다. layerPsdRead 는 머리(layerPsdHeader)를 읽어 폭·높이를 이미 알면서도 CMYK 갈래에서만 8000px 상한을 보고, ' +
            'RGB 8·16·32비트는 ag-psd 의 readPsd 가 레이어 캔버스를 전부 만든 뒤에야 layerFromPsd 가 "psd-too-large" 를 던집니다. 아주 큰 PSD 는 친절한 안내가 뜨기 전에 탭이 메모리로 죽을 수 있습니다 — ' +
            '머리를 읽은 자리에서 h.width·h.height 를 먼저 보는 한 줄이면 됩니다.',
        },
        {
          type: 'info',
          label: 'Info',
          body:
            '전역 이름이 layer* 함수 수백 개입니다. manifest 의 moduleBoundaries 에 등록된 공개 API 가 없어, check-source.js 의 "선언이 있는가 / 소비자가 나중에 로드되는가" 검사는 scriptDependencies 선언까지만 지켜 줍니다.',
        },
      ],
    }),

    mod('layer-editor.js', {
      group: G,
      title: 'layer-editor.js — 레이어 그림 편집 화면',
      subtitle: `${editorLines ?? ''} — 도구 레일 · 도구 설정 줄 · 그림 · 레이어 패널`,
      // mountLayerEditor 한 함수가 파일 전부라 함수 경계가 없다. 리뷰 상한을 넘겨, 지은이가 붙인 머리 주석
      // "// ===== 내용 인식 채우기" 한 곳에서 둘로 나눠 싣는다 — 앞은 상태·기록·화면·도구·선택·변형·보정·필터, 뒤는 채우기부터 패널·단축키·메뉴.
      ranges: [
        { label: '상태·기록·도구·선택·변형·보정·필터', anchor: { from: /^/, to: '// ===== 내용 인식 채우기', after: -1 }, description: 'mountLayerEditor 앞쪽 — 되돌리기 명령 기록, 화면 뼈대, 붓·선택·변형·조정·필터 창' },
        { label: '채우기·곡선·펜·자르기·레이어·패널·단축키', anchor: { from: '// ===== 내용 인식 채우기', lines: 1e6 }, description: 'mountLayerEditor 뒤쪽 — Worker 계산, 곡선·펜·자르기·유동화, 레이어 효과·그룹, 내보내기, 패널·단축키·우클릭 메뉴' },
      ],
      summary:
        '왼쪽 세로 도구 레일, 위 도구 설정 줄, 가운데 그림, 오른쪽 레이어·기록·글자 패널로 된 편집 화면입니다. ' +
        '붓·지우개·밝기/번지기 붓, 선택(사각·타원·올가미·자석·자동·빠른 선택·피사체), 자유 변형·원근·뒤틀기·꼭두각시 뒤틀기, 채우기·그라디언트, 조정 레이어·필터·곡선, 펜·패스, 자르기, 유동화, 레이어 효과·그룹·클리핑, 액션·일괄 처리까지 들어 있습니다.',
      usage: [
        {
          title: '되돌리기는 명령 기록',
          body:
            '픽셀은 바뀐 사각형만, 변형·합치기는 캔버스를 통째로 앞뒤로 담습니다. 선택은 기록에 넣지 않습니다 — 포토샵처럼 그림이 아니라 작업 범위라서. ' +
            '기록을 비울 때 미저장 편집을 "저장됨" 으로 오판하던 버그가 고쳐진 자리이기도 합니다.',
        },
        {
          title: '무거운 계산은 Worker 로, 안 되면 제자리에서',
          body:
            '내용 인식 채우기·힐링은 layerFillCompute·layerHeal 의 함수 글자(toString)로 Blob Worker 를 만들어 돌립니다. Worker 가 실패하면 같은 함수를 setTimeout 으로 제자리에서 돌리되, ' +
            '힐링은 선택이 12,000칸을 넘으면 포기합니다 — 화면이 멎는 것보다 "안 됨" 이 낫다는 판단입니다. 작업 번호(fillJobId)로 늦게 온 결과를 버려 원본이 바뀐 뒤 덮어쓰지 않습니다.',
        },
        {
          title: '단축키는 설정을 따른다',
          body:
            '도구 단추의 풍선 도움말과 표시 글자를 MNShortcutCatalog.applyKeyTip·keyHint 로 만들어, 설정에서 바꾼 키가 곧바로 화면에 보입니다. 단추마다 MNScreenHelp.identifyControl 로 길잡이에 이름을 알립니다.',
        },
      ],
      features: [
        { title: '보기', body: '3200% 확대, 화면 회전, 내비게이터, 눈금자·안내선·격자·스마트 안내선.' },
        { title: '내보내기', body: 'PNG·JPEG·WebP, 품질·배율, 대지(이름 붙인 영역)별 내보내기, 인쇄.' },
        { title: '레이어 구성', body: '보이기·자리·효과 묶음을 이름 붙여 담고 되돌리기(포토샵 Layer Comps).' },
      ],
      files: [
        { path: 'tests/layer-editor-regressions.test.js', label: 'layer-editor-regressions.test.js', description: '고친 버그마다 남긴 회귀 테스트' },
        { path: 'tests/layer-view.test.js', label: 'layer-view.test.js', description: '확대·이동·회전 행렬' },
        { path: 'tests/e2e/layer-doc.spec.js', label: 'layer-doc.spec.js (E2E)', description: '실제 브라우저에서 도구·패널·PSD 왕복' },
      ],
      notes: [
        {
          type: 'good',
          label: 'Good',
          body:
            'Worker 로 보내는 함수는 바깥 이름을 쓰면 안 된다는 조건을, layer-fill.test.js 가 함수 글자를 새 vm 문맥에서 다시 만들어 돌려 보는 것으로 지킵니다. ' +
            '"Worker 에서는 조용히 실패하고 제자리 계산으로 넘어가 느려지기만 하는" 종류의 고장을 테스트가 잡게 한 것입니다(layerHeal 쪽에는 같은 테스트가 아직 없습니다).',
        },
        {
          type: 'risk',
          label: 'Risk',
          body:
            (mountShare ? `mountLayerEditor 한 함수가 파일의 ${mountShare}% 입니다. ` : 'mountLayerEditor 한 함수가 파일 전부입니다. ') +
            'spreadsheet-viewer.js 의 renderXlsx 와 같은 모양이고, 그보다 빨리 자랐습니다(첫 커밋부터 사흘 만에 만 줄). 모든 도구가 이 클로저의 상태(S·view·opt)를 공유해 하나를 떼려면 참조를 전부 따라가야 하고, ' +
            '이 리뷰도 함수 경계가 없어 머리 주석에서 자를 수밖에 없었습니다. 지은이가 이미 "// ===== 도구 이름 =====" 으로 경계를 그어 두었으니, 그 단위로 파일을 나누는 것이 다음 순서입니다.',
        },
      ],
    }),

    mod('layer-cutout.js', {
      group: G,
      title: 'layer-cutout.js — 배경 지우기·피사체 선택(AI 없이)',
      subtitle: 'GrabCut · 최대 흐름(Boykov–Kolmogorov) · 거리 변환',
      summary:
        '단색 배경은 가장자리 대표 색(최대 3가지)과 비슷하고 가장자리에서 이어진 곳을 지웁니다. 대상 고르기는 GrabCut — 사각형 바깥을 배경으로 출발해 대상·배경 색 분포(가우스 혼합 5개씩)를 배우고 ' +
        '그래프 컷(최대 흐름)으로 나누기를 되풀이합니다. 계산은 긴 변 360칸으로 줄여 하고, 원래 크기에서는 경계 띠만 다시 가릅니다. 빠른 선택 붓과 피사체 선택도 이 계산을 씁니다.',
      files: [
        { path: 'tests/layer-cutout.test.js', label: 'layer-cutout.test.js', description: '단색 배경·GrabCut·다듬기' },
      ],
      notes: [
        {
          type: 'good',
          label: 'Good',
          body:
            '모델 파일 없이 고전 알고리즘으로 오프라인 원칙을 지켰고, 360칸으로 줄여 계산한 뒤 원래 크기에서는 경계 띠만 다시 가르는 방식으로 큰 사진에서도 시간을 묶었습니다. 붓으로 칠한 "남길 곳·지울 곳" 은 바꿀 수 없는 칸(trimap)으로 들어가 사용자가 고친 것을 알고리즘이 되돌리지 않습니다.',
        },
      ],
    }),

    mod('layer-filters.js', {
      group: G,
      title: 'layer-filters.js — 필터 계산',
      subtitle: '흐림 · 선명하게 · 노이즈 · 왜곡 · 적목',
      summary:
        '화면 없이 RGBA 배열만 다룹니다. 가우시안(작으면 진짜 커널, 크면 상자 흐림 세 번)·동작·표면·방사형 흐림, 언샤프 마스크, 노이즈 추가(씨앗이 같으면 같은 무늬)·줄이기, ' +
        '먼지와 스크래치(히스토그램을 밀며 중간값), 물결·돌리기·구형화(거꾸로 찾아 쌍선형), 적목 제거.',
      files: [
        { path: 'tests/layer-filters.test.js', label: 'layer-filters.test.js', description: '필터별 값·씨앗 재현성' },
      ],
      notes: [
        {
          type: 'info',
          label: 'Info',
          body: '파일 첫 함수가 적목 제거이고 파일 설명 머리말은 그 뒤에 있습니다 — 기능을 나중에 앞에 끼워 넣은 흔적이라, 머리말을 맨 위로 올려 두면 파일을 여는 사람이 덜 헤맵니다.',
        },
      ],
    }),

    mod('layer-smart.js', {
      group: G,
      title: 'layer-smart.js — 고급 개체·연결 개체',
      subtitle: '불변 원본 + 투영 행렬, 스마트 필터, 외부 파일 연결',
      summary:
        '고급 개체는 바뀌지 않는 RGBA 원본과 "단위 사각형 → 문서" 투영 행렬로 두고, 화면의 캔버스는 표시 캐시로만 씁니다. 그래서 원근·뒤틀기·마스크를 몇 번 바꿔도 원본 화질이 떨어지지 않습니다. ' +
        '스마트 필터(최대 8개)와 외부 파일 연결(FileSystemFileHandle + SHA-256 지문)도 여기 있습니다.',
      files: [
        { path: 'tests/layer-smart.test.js', label: 'layer-smart.test.js', description: '원본 보존·투영·연결 개체 지문' },
      ],
      notes: [
        {
          type: 'good',
          label: 'Good',
          body:
            '연결 개체 메타데이터를 들일 때 id·이름·크기·수정 시각·해시를 하나하나 형식 검사합니다(이름에 경로 구분자·제어 문자 금지, 해시는 64자리 16진). ' +
            '또 FileSystemFileHandle 의 살아 있는 파일에서 바이트를 한 번 떼어 낸 뒤 지문과 디코딩을 같은 바이트로 합니다 — 지문을 잰 뒤 원본이 바뀌어 "지문은 맞는데 그림은 다른" 상태를 막는 자리입니다.',
        },
      ],
    }),

    mod('layer-fill.js', {
      group: G,
      title: 'layer-fill.js — 내용 인식 채우기·이동(AI 없이)',
      subtitle: '여러 크기 PatchMatch(Wexler 식)',
      summary:
        '그림을 반씩 줄여 쌓고, 가장 작은 단계부터 메울 곳에 걸친 7×7 조각마다 가장 닮은 조각을 PatchMatch 로 찾아 겹쳐 평균 내기(투표)를 되풀이한 뒤 한 단계씩 올립니다. ' +
        'layerFillCompute 는 바깥 이름을 쓰지 않는 함수 하나라 그대로 Web Worker 로 보낼 수 있습니다. 내용 인식 이동(layerContentMoveMix)도 여기 있습니다.',
      files: [
        { path: 'tests/layer-fill.test.js', label: 'layer-fill.test.js', description: '메우기·가져올 곳 제한·씨앗·Worker 로 보낼 수 있는지' },
        { path: 'tests/layer-repair.test.js', label: 'layer-repair.test.js', description: '복제 도장·힐링·패치' },
      ],
      notes: [
        {
          type: 'info',
          label: 'Info',
          body: 'manifest 에 이 파일의 의존이 비어 있습니다. 실제로도 바깥 이름을 쓰지 않으니 맞는 선언이고, layer-editor.js 쪽 의존 목록에는 들어 있어 로드 순서는 지켜집니다.',
        },
      ],
    }),
  ];
};
