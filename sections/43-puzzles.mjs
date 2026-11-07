// 7. document-editors — 퍼즐 놀이: 스도쿠·네모네모 로직·수학 크로스워드·사각형 나누기·직소 퍼즐(2026-10-21~25).
//
// 퍼즐마다 "엔진(*-engine.js, 화면 없는 규칙·검사·생성)" 과 "화면(이름 그대로의 .js)" 을 나누고, 진행 보관은
// puzzle-games.js(MNPuzzleGames) 한 곳이, 새 문제 만들기는 puzzle-generation.js(MNPuzzleGeneration) 한 곳이 맡는다.
// 기본 문제 묶음(*-data.js)은 tools/generate-*-puzzles.js 가 만든다. 복불복(pick)도 진행 보관만은 같은 길을 쓴다.

import { linesLabel, anchoredRange } from '../lib/source-metrics.mjs';

export default ({ helpers, rootDir }) => {
  const { mod, sec } = helpers;
  const G = '퍼즐';
  const sudokuDataLines = linesLabel(rootDir, 'src/js/sudoku-data.js');
  const tool = (file, description) => ({ path: `tools/${file}`, label: file, description });
  const launcher = (label, anchor, description) => {
    const range = anchoredRange(rootDir, 'desktop/launcher.cs', anchor);
    return { path: 'desktop/launcher.cs', label: `launcher.cs (${label})`, range: range ?? [0, 0], description: range ? description : `(앵커를 찾지 못해 코드 없이 실림) ${description}` };
  };

  return [
    mod('puzzle-games.js', {
      group: G,
      title: 'puzzle-games.js — 퍼즐 진행 보관 (MNPuzzleGames)',
      subtitle: '문서 저장과 따로 — EXE 는 /game-state, 아니면 IndexedDB',
      summary:
        '퍼즐 진행(놓은 숫자·칠한 칸·조각 자리·경과 시간)을 파일이나 작업공간 복구본과 별도로 보관합니다. EXE 로 돌면 런처의 /game-state?kind=… (앱 데이터 폴더의 puzzle-games/<kind>.json), ' +
        '아니면 IndexedDB "classdock-puzzle-games" 를 씁니다. 퍼즐 종류마다 parse·serialize·solved·mount 를 config() 한 곳에서 고르고, 같은 문제를 key() 로 알아봅니다.',
      usage: [
        {
          title: '바뀐 문제만 보낸다',
          body:
            '보관할 때 마지막으로 받은 묶음과 비교해 바뀐 문제만 patch:true 로 보내고, 런처가 기존 파일에 합칩니다. 직소의 사진과 복불복의 참가자 사진은 그대로면 빼고 reuseImage 표시만 보내, 조각 하나 옮길 때마다 수 MB 를 다시 쓰지 않습니다. ' +
            '런처가 재사용할 사진을 못 찾으면 400 을 돌려주고, 화면은 사진까지 담은 전체를 한 번 더 보냅니다.',
        },
        {
          title: '닫힐 때도 보관된다',
          body:
            '작은 진행 패치는 fetch keepalive 로 보내 탭을 닫는 순간에도 도착하게 합니다. keepalive 는 페이지의 다른 전송과 한도를 나눠 쓰므로, 한 번 거절되면 keepaliveBlocked 로 바꿔 그 뒤로는 일반 전송을 쓰고 진단 기록에 남깁니다.',
        },
        {
          title: '같은 ID 라도 다른 문제는 다른 풀이',
          body: '스도쿠는 크기+주어진 숫자, 네모네모는 크기+답 전체로 key 를 만듭니다. 가져온 파일의 문제 ID 가 기본 문제와 같아도 내용이 다르면 풀이가 섞이지 않습니다.',
        },
      ],
      files: [
        launcher('/game-state', { from: 'else if ((method == "GET" || method == "POST") && path.StartsWith("/game-state?"', to: 'catch (Exception ex)', after: 4 }, 'kind 허용 목록 · 크기 상한 · 패치 합치기 · 원자적 교체'),
        launcher('복불복 사진 되살리기', { from: 'static void RestorePickImages(', to: 'const int MaxHttpRequestBodyBytes', after: -2 }, 'reuseImage 표시된 참가자의 사진을 기존 파일에서 옮겨 붙이기'),
        { path: 'tests/puzzle-games.test.js', label: 'puzzle-games.test.js', description: '패치 보관·사진 재사용·재시도·생성 문제 지우기' },
      ],
      notes: [
        {
          type: 'good',
          label: 'Good',
          body:
            '보관 실패를 숨기지 않습니다 — 문서를 "고침" 으로 되돌리고 한 번만 안내한 뒤 0.8초·2.4초 뒤에 다시 시도하고, 새 조작이 오면 이전 재시도를 취소합니다. ' +
            '생성 문제 지우기(removeGenerated)는 현재 판을 지우지 못하게 막고, 읽지 못하는 손상된 문제는 "완료" 로 보지 않아 지우지 않습니다.',
        },
        {
          type: 'info',
          label: 'Info',
          body:
            '보관 파일은 풀었던 문제마다 항목이 늘기만 하고 자동으로 줄지 않습니다. 런처는 합친 결과가 16MB(복불복 128MB)를 넘으면 "game-size" 로 거절하는데, 화면의 안내는 "잠시 후 다시 시도" 라 ' +
            '사용자는 생성 문제를 지워야 풀린다는 것을 알 길이 없습니다. 거절 이유가 크기일 때는 관리 창으로 안내하는 편이 맞습니다.',
        },
      ],
    }),

    mod('puzzle-generation.js', {
      group: G,
      title: 'puzzle-generation.js — 새 문제 만들기 (MNPuzzleGeneration)',
      subtitle: '씨앗 난수 · 작은 단계 · 언제든 취소',
      summary:
        '스도쿠(9×9·16×16, 쉬움~어려움, 회전 대칭)와 네모네모(5~20칸, 대칭·밀도) 생성 설정을 허용 목록으로만 받고, 32비트 씨앗 난수로 같은 씨앗이면 같은 문제를 만듭니다. ' +
        '생성을 작은 단계로 나눠 후보 사이·풀이 검사 사이에 취소할 수 있게 해, 화면이 멎지 않습니다.',
      files: [
        { path: 'tests/puzzle-generation.test.js', label: 'puzzle-generation.test.js', description: '설정 검사·씨앗 재현·취소' },
      ],
      notes: [
        {
          type: 'good',
          label: 'Good',
          body: 'Worker 없이도 화면이 멎지 않게 생성기를 단계로 쪼갠 선택이 단순하고, 씨앗을 문제에 남겨 "같은 문제 다시 만들기" 와 테스트 재현이 공짜로 따라옵니다.',
        },
      ],
    }),

    mod('sudoku-engine.js', {
      group: G,
      title: 'sudoku-engine.js — 스도쿠 규칙·풀이 (MNSudoku)',
      subtitle: '비트마스크 후보 · 유일해 검사',
      summary: '9×9·16×16 의 행·열·상자 단위와 이웃을 크기마다 한 번 계산해 두고(layouts), 비트마스크 후보로 충돌 검사·논리 풀이·유일해 확인을 합니다. 화면 없이 node 에서도 돌아(require 대체) 테스트와 생성 도구가 같은 엔진을 씁니다.',
      files: [
        { path: 'tests/sudoku.test.js', label: 'sudoku.test.js', description: '충돌·유일해·논리 풀이·파일 왕복' },
      ],
    }),

    mod('sudoku.js', {
      group: G,
      title: 'sudoku.js — 스도쿠 화면',
      subtitle: '메모 · 힌트 · 벌점 · 일시 정지',
      summary: '.sudoku 파일(32KB 까지)을 열거나 기본·생성 문제를 풉니다. 파일을 못 읽으면 "정답이 하나인 9×9·16×16 문제와 올바른 진행 상태가 필요" 라고 알리고 텍스트로 엽니다.',
    }),

    mod('sudoku-data.js', {
      group: G,
      title: 'sudoku-data.js — 기본 스도쿠 문제',
      subtitle: `${sudokuDataLines ?? ''} — tools/generate-sudoku-puzzles.js 생성물`,
      ranges: [
        { label: '첫머리', anchor: { from: /^/, lines: 40 }, description: '생성물 머리와 첫 문제 — 나머지는 같은 모양의 데이터' },
      ],
      summary: '단계별로 논리만으로 풀리는 문제를 생성 도구가 골라 담은 데이터 파일입니다. 리뷰에는 첫머리만 싣습니다.',
      notes: [
        {
          type: 'info',
          label: 'Info',
          body:
            '생성 도구가 JSON.stringify(puzzles, null, 2) 로 써서 숫자 하나가 한 줄입니다. 용량은 100KB 남짓인데 줄 수로는 src/js 상위권이라, 줄 수로 재는 지표(가장 큰 파일 순위·src/js 전체 줄 수)를 부풀립니다. ' +
            '문제 하나를 한 줄로 쓰면 diff 도 문제 단위로 읽힙니다.',
        },
      ],
    }),

    mod('nonogram-engine.js', {
      group: G,
      title: 'nonogram-engine.js — 네모네모 규칙·풀이 (MNNonogram)',
      subtitle: '줄 패턴 캐시 · 답안과 표시를 따로',
      summary: '0=미정, 1=칠함, -1=빈칸 확정. 줄마다 가능한 칠하기 패턴을 길이·단서로 캐시하고, 답안과 플레이 표시를 따로 보관합니다. 줄 길이 20 까지만 패턴을 만들어 폭주를 막습니다.',
      files: [
        { path: 'tests/nonogram.test.js', label: 'nonogram.test.js', description: '단서 계산·유일해·생성·파일 왕복' },
      ],
    }),

    mod('nonogram.js', { group: G, title: 'nonogram.js — 네모네모 로직 화면', subtitle: '기본 그림 이름 영어 표시', summary: '문서에는 기본 그림의 한국어 이름을 저장하고 화면에서만 영어로 바꿔 보입니다. 1~2글자 낱말(문·배·성…)은 다른 화면과 뜻이 겹쳐 전역 사전에 넣지 않고 이 파일의 표에 둡니다.' }),
    mod('nonogram-data.js', { group: G, title: 'nonogram-data.js — 기본 그림 문제', subtitle: '데이터', summary: '기본 네모네모 그림 문제 묶음입니다.' }),

    mod('crossmath-engine.js', {
      group: G,
      title: 'crossmath-engine.js — 수학 크로스워드 규칙 (MNCrossmath)',
      subtitle: '곱셈·나눗셈 먼저 · 나누어떨어질 때만',
      summary: '가로·세로 계산식을 연산 순서대로 계산하고, 나눗셈은 나누어떨어질 때만, 결과는 0 이상 안전 정수일 때만 인정합니다. 같은 값 타일의 순서는 다른 해로 치지 않습니다.',
      files: [
        { path: 'tests/crossmath.test.js', label: 'crossmath.test.js', description: '계산 규칙·해 판정' },
      ],
    }),
    mod('crossmath.js', { group: G, title: 'crossmath.js — 수학 크로스워드 화면', subtitle: '타일 끌어 놓기', summary: '위쪽 타일을 빈칸에 끌어 놓아 모든 계산식을 완성합니다. 퍼즐판·타일 줄에 aria 이름과 상태 알림(aria-live)을 붙였습니다.' }),
    mod('crossmath-data.js', { group: G, title: 'crossmath-data.js — 기본 문제', subtitle: '데이터 — tools/generate-crossmath-puzzles.js 생성물', summary: '기본 수학 크로스워드 문제 묶음입니다.' }),

    mod('rectangle-puzzle-engine.js', {
      group: G,
      title: 'rectangle-puzzle-engine.js — 사각형 나누기 규칙 (MNRectangles)',
      subtitle: '자체 구현 · 격자 분할 + 씨앗 난수',
      summary: '숫자 하나를 품고 칸 수가 그 숫자와 같은 사각형으로 격자를 나눕니다. 놓으려는 사각형을 inspect 가 범위·단서 개수·넓이·겹침 순으로 검사해 이유(reason)와 함께 돌려줍니다. 외부 문제를 쓰지 않고 격자 분할로 생성합니다.',
      files: [
        { path: 'tests/rectangle-puzzle.test.js', label: 'rectangle-puzzle.test.js', description: '검사·생성' },
        { path: 'docs/사각형-나누기-제작기록.md', label: '사각형-나누기-제작기록.md', description: '자체 구현 제작 기록' },
      ],
    }),
    mod('rectangle-puzzle.js', { group: G, title: 'rectangle-puzzle.js — 사각형 나누기 화면', subtitle: '끌어서 사각형 긋기', summary: '모서리를 끌어 사각형을 긋고, 틀리면 inspect 의 이유로 알려 줍니다.' }),
    mod('rectangle-puzzle-data.js', { group: G, title: 'rectangle-puzzle-data.js — 기본 문제', subtitle: '데이터 — tools/generate-rectangle-puzzles.js 생성물', summary: '기본 사각형 나누기 문제 묶음입니다.' }),

    mod('jigsaw.js', {
      group: G,
      title: 'jigsaw.js — 직소 퍼즐',
      subtitle: '12~384조각 · 조각 모양 네 갈래 · 길잡이',
      summary:
        '사진 한 장을 12~384조각으로 나눠 맞춥니다. 조각 위치는 화면 픽셀이 아니라 고정된 작업판 좌표로 보관해, 창 크기·전체 화면이 바뀌어도 조각이 흩어지지 않습니다. 조각 모양(기본·변형·곡선·불규칙)은 씨앗으로 정해져 같은 판을 다시 열면 같은 모양입니다.',
      files: [
        { path: 'tests/jigsaw.test.js', label: 'jigsaw.test.js', description: '조각 배치·자석·완성 판정·진행 왕복·사진 검사' },
      ],
      notes: [
        {
          type: 'good',
          label: 'Good',
          body:
            '보관된 사진을 다시 들일 때 data URL 형식(png·jpeg·webp base64)·8MB·한 변 1600px 을 정규식과 숫자로 검사합니다. 진행 파일은 사용자가 고칠 수 있는 JSON 이라, 사진 칸에 엉뚱한 주소나 거대한 그림이 들어와도 화면이 그것을 그대로 불러오지 않습니다.',
        },
      ],
    }),

    sec({
      id: 'puzzle-generators',
      category: '7. document-editors',
      group: G,
      title: '퍼즐 문제 생성 도구 (tools/generate-*-puzzles.js)',
      subtitle: '기본 문제 묶음을 만드는 node 스크립트',
      summary:
        '기본 문제 묶음 세 가지를 만드는 도구입니다. 화면이 쓰는 엔진(MNSudoku 등)을 그대로 require 해 같은 규칙으로 만들고 검사합니다. 스도쿠 도구는 단계마다 논리만으로 풀리는 문제가 12개 이상 모이지 않으면 실패합니다.',
      files: [
        tool('generate-sudoku-puzzles.js', '스도쿠 기본 문제 — 논리 풀이 가능한 것만'),
        tool('generate-crossmath-puzzles.js', '수학 크로스워드 기본 문제'),
        tool('generate-rectangle-puzzles.js', '사각형 나누기 기본 문제'),
      ],
    }),
  ];
};
