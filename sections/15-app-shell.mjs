// 1. bootstrap(일부 8. learning-tools) — 앱 껍데기에 붙은 공용 도우미들(2026-10-13~11-08).
// 인트로 영상 · 대기 화면 잠금 · 이 화면 사용법(?) · 단축키 목록·등록부 · 색 고르기 창 · 설정 고르개 ·
// 새로 만들기 메뉴 · 저장 공간 정리 · 펫 도구 · 공공데이터 활용신청 링크.
//
// 대부분 "기존 것을 지우지 않고 그 위에 얹는" 방식이다 — <input type="color"> · <select> · 사이드바 단추를
// 값과 실행의 주인으로 그대로 두고 모양만 새로 그린다. 그래서 저장 코드·e2e 가 바뀌지 않았다.

import { linesLabel } from '../lib/source-metrics.mjs';

export default ({ helpers, rootDir }) => {
  const { mod } = helpers;
  const G = '앱 껍데기·설정';
  const tool = (file, description) => ({ path: `tools/${file}`, label: file, description });
  const manualDataLines = linesLabel(rootDir, 'src/js/screen-help-manual-data.js');
  const toolbarDataLines = linesLabel(rootDir, 'src/js/shortcut-toolbar-data.js');

  return [
    mod('screensaver-lock.js', {
      group: G,
      title: 'screensaver-lock.js — 대기 화면 잠금 (MNScreensaverLock)',
      subtitle: 'PBKDF2 60만 회 · 화면보다 먼저 막기 · 비교 후 교체',
      summary:
        '대기 화면에 암호를 걸고, 앱을 실행할 때도 잠글 수 있습니다. 일반 설정·백업과 분리해 EXE 에서는 런처의 별도 파일(/screensaver-lock → screensaver-lock.json)에 먼저 기록한 뒤에만 잠그거나 풉니다. ' +
        '<head> 에서 먼저 읽어 작업 화면이 그려지기 전부터 입력과 표시를 막습니다.',
      usage: [
        {
          title: '새로고침·강제 종료·포트 변경에도 남는다',
          body:
            'localStorage 는 포트마다 origin 이 달라 실행할 때마다 비어 보일 수 있어, 잠금 상태를 앱 데이터 폴더의 파일에 둡니다. 런처는 저장 파일이 손상됐거나 읽지 못하면 "잠금 없음" 이 아니라 503 을 돌려줍니다 — ' +
            '"null 로 바꾸면 재실행으로 우회할 수 있다" 는 이유가 런처 주석에 적혀 있습니다.',
        },
        {
          title: '다른 창이 덮어쓰지 못하게',
          body: '저장은 {previous, next} 를 보내고 런처가 현재 값이 previous 와 같을 때만 바꿉니다(아니면 409). 오래된 설정 창이 새 암호를 덮어쓰는 일을 막습니다.',
        },
      ],
      files: [
        { path: 'tests/screensaver-lock.test.js', label: 'screensaver-lock.test.js', description: '잠금·해제·충돌·저장 실패 시 잠금 유지' },
        { path: 'desktop/screensaver_lock.go', label: 'screensaver_lock.go', description: 'Go 폴백 런처의 같은 /screensaver-lock — 형식 검사·비교 후 교체' },
        { path: 'desktop/screensaver_lock_test.go', label: 'screensaver_lock_test.go', description: 'Go 쪽 저장 유지·접근 검사' },
      ],
      notes: [
        {
          type: 'good',
          label: 'Good',
          body: '실패 방향을 "닫힘" 으로 골랐습니다 — 저장소를 못 읽으면 풀어 주지 않고, 화면을 그리기 전부터 inert 로 막고, 런처는 형식(버전·반복 600,000·32자리 salt·64자리 hash)이 정확한 값만 받아들입니다.',
        },
        {
          type: 'risk',
          label: 'Risk',
          body:
            '암호 확인을 브라우저가 합니다. 런처는 GET 으로 해시·salt 를 내주고, POST 는 previous 가 맞기만 하면 next:"null" 을 암호 없이 받아들입니다. 그래서 앱 페이지의 개발자 도구 콘솔에서 현재 값을 읽어 그대로 previous 로 보내면 암호 없이 풀립니다. ' +
            '"수업 중 학생이 화면을 건드리지 못하게" 라는 목적에는 충분하지만, 설정·사용법에서 보안 기능처럼 소개한다면 그 한계를 적어 두거나, 해제(next 가 null 이거나 암호가 바뀌는 경우)에는 런처가 현재 암호를 받아 PBKDF2 로 직접 확인하게 해야 합니다.',
        },
      ],
    }),

    mod('intro-video.js', {
      group: G,
      title: 'intro-video.js — 시작 인트로 영상',
      subtitle: '처음 한 번만(기본) · 시작할 때마다 · 틀지 않기',
      summary:
        '앱을 시작할 때 친구들(12초) 50%, 파랑·금 로고(6.5초) 각 25% 로 하나를 고르고, 클릭·아무 키·건너뛰기로 넘깁니다. 시작 때는 브라우저 자동 재생 정책 때문에 소리 없이, 설정·팔레트의 "지금 보기" 는 사용자가 누른 동작이라 소리를 켠 채 틉니다. ' +
        '이미 처음 사용 안내를 본 사용자와 자동 시험 브라우저에서는 틀지 않습니다.',
      usage: [
        {
          title: '이미 본 사용자는 값을 치르지 않는다',
          body:
            '단일 파일 빌드(오프라인 HTML·EXE)에서는 영상을 실행되지 않는 JSON 블록(#mnIntroVideos)에 data URL 로 심고, 실제로 틀 때만 읽습니다. 이미 본 사용자는 수 MB 를 파싱하지 않습니다. ' +
            '이 파일은 <head> 에서 읽혀 틀 차례면 <html> 에 intro-pending 을 붙여 앱 화면을 먼저 검정으로 가립니다 — 아직 state.js 전이라 설정은 저장소에서 직접 읽습니다.',
        },
      ],
      files: [
        tool('build-intro-video.py', '로고 인트로 영상 생성(파랑·금)'),
        tool('build-friends-intro.py', '친구들 인트로 영상 생성'),
        tool('build-screensaver-video.py', '대기 화면 기본 소개 영상(30초, 한국어·영어판)'),
        tool('build-screensaver-life-video.py', '대기 화면 영상 — 생활 장면판'),
        tool('build-screensaver-promo-video.py', '대기 화면 영상 — 소개(홍보)판'),
        tool('screensaver-promo-storyboard.json', '소개판 장면 구성표'),
      ],
      notes: [
        {
          type: 'good',
          label: 'Good',
          body: '영상은 사람 손으로 만든 파일이 아니라 tools/ 의 파이썬 생성기가 장면·문구·해상도를 코드로 그려 만듭니다. 문구를 고치거나 FHD 로 올릴 때 다시 돌리면 되고, 크기 한도 검사를 빌드가 맡습니다.',
        },
        {
          type: 'info',
          label: 'Info',
          body: '영상 생성기 다섯 개가 각각 수백 줄이고, 같은 이름의 그리기 도우미(font·pill·mix·smooth 등)를 파일마다 따로 둡니다. 영상이 늘면 공용 모듈로 모을 만합니다.',
        },
      ],
    }),

    mod('screen-help.js', {
      group: G,
      title: 'screen-help.js — 이 화면 사용법(?) 창과 위치 보기 (MNScreenHelp)',
      subtitle: '도구·단축키·흐름·질문 검색 · 진짜 단추를 짚어 주기',
      summary:
        '화면마다 도구막대 끝의 ? 단추로 엽니다. 도구·단축키·흐름·질문을 한국어·영어 어느 쪽 낱말로든 찾고, "위치 보기" 는 창을 닫고 진짜 단추에 고리를 씌워 이름·설명 말풍선과 함께 짚어 줍니다. ' +
        '바깥을 누르거나 Esc 면 끝나고, 누른 것이 그 단추면 그대로 눌립니다.',
      usage: [
        {
          title: '번역 사전을 거치지 않는다',
          body:
            '글은 screen-help-data.js 의 [한국어, English] 짝에서 고르고 창 전체를 data-i18n-ignore 로 감쌉니다. 번역 사전이 문장을 조각조각 바꾸면 반쪽만 영어가 되기 때문입니다. 단축키 칸은 shortcut-catalog.js 에서 지금 키(바꾼 키 포함)로 가져옵니다.',
        },
        {
          title: '단추가 스스로 이름을 알린다',
          body: '레이어 그림 같은 화면은 단추를 만들 때 MNScreenHelp.identifyControl 로 이름·설명을 등록해, 사용법 데이터에 선택자를 일일이 적지 않아도 위치 보기가 찾습니다.',
        },
      ],
      files: [
        { path: 'tests/screen-help.test.js', label: 'screen-help.test.js', description: '검색·목차·언어 전환' },
        { path: 'tests/screen-help-reveal.test.js', label: 'screen-help-reveal.test.js', description: '위치 보기 — 접힌 도구막대·탭을 펴서 짚기(화면별)' },
      ],
    }),

    mod('screen-help-data.js', {
      group: G,
      title: 'screen-help-data.js — 화면별 사용법 글',
      subtitle: 'summary · flow · tools · faq · shortcuts · manual',
      summary: '화면 하나에 한 줄 소개, 기본 흐름 3~4단계, 도구 갈래(그림·이름·설명·위치 보기 선택자), 자주 묻는 질문, 단축키 화면 id, 사용법.md 의 절 제목을 둡니다. 모든 글은 [한국어, English] 짝입니다.',
      notes: [
        {
          type: 'risk',
          label: 'Risk',
          body:
            '위치 보기 선택자(target)는 화면 코드의 CSS 클래스를 문자열로 가리킵니다. 화면에서 클래스 이름을 바꾸면 "설명만" 으로 조용히 내려앉습니다(없으면 설명만 보이는 것이 설계). ' +
            'tests/screen-help-reveal.test.js 가 일부를 짚어 보지만, 모든 target 이 실제 화면 소스에 있는 클래스인지 정적으로 대조하는 검사가 있으면 이 리뷰의 앵커 검사처럼 낡음을 바로 잡을 수 있습니다.',
        },
      ],
    }),

    mod('screen-help-manual-data.js', {
      group: G,
      title: 'screen-help-manual-data.js — 사용법.md 조각',
      subtitle: `${manualDataLines ?? ''} — tools/build-manual-html.mjs 생성물`,
      ranges: [
        { label: '첫머리', anchor: { from: /^/, lines: 30 }, description: '생성물 머리와 첫 화면의 조각 몇 개 — 나머지는 같은 모양의 데이터' },
      ],
      summary: '사용법.md 를 화면 id 별 {title, text, anchor} 조각으로 나눈 생성물입니다. 사용법 창의 검색이 문서 본문까지 찾고, 결과를 누르면 그 절로 바로 엽니다. "Do not edit" 생성물이라 첫머리만 싣습니다.',
    }),

    mod('shortcut-catalog.js', {
      group: G,
      title: 'shortcut-catalog.js — 화면별 단축키 목록 (MNShortcutCatalog)',
      subtitle: '화면 코드의 고정 키를 한 곳에 · 바꿀 수 있는 키는 화면.작업',
      summary:
        '각 화면 코드에 고정된 키를 한 곳에 적어, 설정의 "화면별 단축키" 와 노트북 단축키 창이 이 목록 하나에서 그립니다. 셋째 칸(작업 이름)이 있는 줄은 바꿀 수 있는 키로, 바꾼 값은 appSettings.screenShortcuts["화면.작업"] 에 담기고 화면 코드는 hit(e, "화면.작업") 로 비교합니다. ' +
        '나머지 고정 키는 바꾼 키가 그것과 겹치지 않는지 검사하는 데 씁니다.',
      files: [
        { path: 'tests/shortcut-settings-list.test.js', label: 'shortcut-settings-list.test.js', description: '설정 목록·겹침 검사' },
      ],
      notes: [
        {
          type: 'risk',
          label: 'Risk',
          body: '머리말이 스스로 밝히듯 "화면 코드의 키를 바꾸면 여기도 함께 고친다" 는 손 약속입니다. 바꿀 수 있는 키는 hit() 로 이어져 있지만 고정 키는 화면 코드의 문자열 비교라, 화면에서 키를 바꾸고 이 표를 잊으면 설정·도움말이 틀린 키를 보입니다.',
        },
      ],
    }),

    mod('shortcut-actions.js', {
      group: G,
      title: 'shortcut-actions.js — 기능 등록부 (MNShortcutActions)',
      subtitle: '기능 선택·사용자 단축키·실행이 같은 등록부',
      summary: '명령 팔레트·사용자 단축키·펫 도구가 같은 명령 등록부를 씁니다. 화면을 열기 전에도 목록이 완전해, 설정에서 아직 열지 않은 화면의 기능에도 키를 걸 수 있습니다.',
      files: [
        { path: 'tests/shortcut-actions.test.js', label: 'shortcut-actions.test.js', description: '등록·녹화·실행' },
      ],
    }),

    mod('shortcut-toolbar-data.js', {
      group: G,
      title: 'shortcut-toolbar-data.js — 도구 단추 목록',
      subtitle: `${toolbarDataLines ?? ''} — tools/build-shortcut-toolbar.mjs 생성물`,
      ranges: [
        { label: '첫머리', anchor: { from: /^/, lines: 30 }, description: '생성물 머리와 첫 항목 몇 개' },
      ],
      summary: '화면 소스에서 도구 단추(이름·풍선 도움말·파일·선택자)를 모아 만든 목록으로, 단축키를 걸 수 있는 "단추 누르기" 기능의 원천입니다. id 는 화면과 제목을 base64 로 묶어 만듭니다.',
      files: [tool('build-shortcut-toolbar.mjs', '화면 소스에서 도구 단추를 모아 shortcut-toolbar-data.js 를 만든다')],
    }),

    mod('color-picker.js', {
      group: G,
      title: 'color-picker.js — 색 고르기 창 (MNColorPicker)',
      subtitle: '판·띠·HEX/RGB/HSL/HSB · 스포이트 · 견본 · 명시적 적용',
      summary:
        '브라우저 기본 색 창 대신 앱이 직접 그린 판입니다. 앱의 모든 <input type="color"> 를 window 캡처 click 하나로 가로채 이 창을 띄우고, 미리보기 중엔 input 이벤트, 확정하면 input+change 를 보내 기존 처리기가 그대로 돕니다. ' +
        '견본은 한 번 누르면 바로 적용, 판·띠·코드·스포이트는 미리보기만 하고 [적용](Enter)으로 확정, 취소(Esc)·창 밖이면 처음 색으로 돌아갑니다.',
      files: [{ path: 'tests/color-picker.test.js', label: 'color-picker.test.js', description: '색 변환·적용/취소 규칙·이벤트 순서' }],
      notes: [
        { type: 'good', label: 'Good', body: 'input 을 값의 주인으로 남겨 두어, 앱 곳곳(classdock.html 과 화면 파일 열 몇 개)의 색 입력을 하나도 고치지 않고 창을 바꿨습니다. 앱 밖 스포이트(EyeDropper)는 지원 브라우저에서만 단추를 보입니다.' },
      ],
    }),

    mod('pet-tools.js', {
      group: G,
      title: 'pet-tools.js — 펫 도구 목록',
      subtitle: '설정을 읽기 전에 준비하는 바로 가기',
      summary: '펫을 두 번 누르면 뜨는 바로 가기 도구 목록(기본 7개, 최대 8개)과 갈래·색을 둡니다. 실행 함수는 실제로 누르는 순간에 찾아, 로드 순서가 앞인 이 파일이 화면 코드를 몰라도 됩니다.',
      files: [{ path: 'tests/pet-tools.test.js', label: 'pet-tools.test.js', description: '도구 고르기·한도·늦은 실행 찾기' }],
    }),

    mod('data-go-apply.js', {
      group: G,
      title: 'data-go-apply.js — 공공데이터 활용신청 링크 (MNDataGoApply)',
      subtitle: '키 거절 문구 끝에 신청 페이지 링크',
      summary:
        '공공데이터포털 키는 하나지만 활용신청은 서비스마다 따로라, 각 화면이 거절 문구를 mark(서비스 번호, 문구)로 감싸 두면 watch(칸)이 그 칸의 글자를 지켜보다 등록된 문구가 보이면 끝에 링크를 붙이고, 사라지면 뗍니다. ' +
        '문구 자체는 그대로 돌려주므로 번역·시험이 바뀌지 않습니다.',
      files: [{ path: 'tests/data-go-apply.test.js', label: 'data-go-apply.test.js', description: '문구 표시·번역 후 붙이기·떼기' }],
      notes: [
        { type: 'good', label: 'Good', body: '지도 층 열 몇 곳이 같은 일을 각자 하지 않게 한 곳에 모으면서도, 각 층에는 mark/watch 두 줄만 남겼습니다. 서비스 번호표를 설정의 신청 목록·docs/API-인증키-안내.md 와 같은 번호로 맞춰 둔 것도 좋습니다.' },
      ],
    }),
  ];
};

// 설정 화면 도우미 셋(settings-choice · sidebar-create-menu · storage-settings)은 manifest 상 learning-tools 계층이다.
// 사이드바는 대분류를 처음 나온 차례로 늘어놓으므로, bootstrap 묶음에 섞으면 "8. learning-tools" 가 2번 앞에 끼어든다.
// 그래서 따로 내보내 learning-tools 섹션들 뒤에서 붙인다.
export const buildSettingsHelpers = ({ helpers }) => {
  const { mod } = helpers;
  const G = '앱 껍데기·설정';
  return [
    mod('settings-choice.js', {
      group: G,
      title: 'settings-choice.js — 설정 고르개 (MNSettingsChoice)',
      subtitle: 'select 를 카드·알약·숫자 칩으로',
      summary: '설정 창의 드롭다운을 보기 개수에 맞는 "눌러 고르는" 모양(card · segment · chips)으로 그립니다. select 는 지우지 않고 투명하게 남겨 값의 주인으로 써, 저장 코드와 e2e 의 selectOption 이 그대로입니다.',
      files: [{ path: 'tests/settings-choice.test.js', label: 'settings-choice.test.js', description: 'select 와 고르개의 양방향 동기화' }],
    }),

    mod('sidebar-create-menu.js', {
      group: G,
      title: 'sidebar-create-menu.js — 새로 만들기·열기 창 (MNSidebarCreateMenu)',
      subtitle: '갈래·검색으로 기존 단추를 옮겨 쓰기',
      summary: '사이드바의 새 파일·기능 단추를 갈래(코딩·문서·수업 자료·활동·검수)와 검색이 있는 창으로 모읍니다. 기존 버튼(id)을 옮겨 쓰므로 만들기·열기·채점의 실행 경로는 그대로입니다.',
      files: [{ path: 'tests/sidebar-create-menu.test.js', label: 'sidebar-create-menu.test.js', description: '갈래·검색·기존 단추 실행' }],
    }),

    mod('storage-settings.js', {
      group: G,
      title: 'storage-settings.js — 저장 공간 보기·정리 (MNStorageSettings)',
      subtitle: '확인한 대상만 지운다',
      summary: '설정에서 캐시·OCR·지도 타일·작업공간이 차지하는 크기를 보이고, 사용자가 확인한 대상만 정리합니다. EXE 에서는 런처의 /workspace-storage-info 로 실제 파일 크기를 읽습니다.',
      files: [{ path: 'tests/storage-settings.test.js', label: 'storage-settings.test.js', description: '크기 표시·정리 대상 확인' }],
      notes: [
        { type: 'info', label: 'Info', body: '지울 localStorage 캐시 키를 목록(cacheKeys)으로 직접 적습니다. 새 층이 캐시 키를 더하면(예: mn.restAreas.v1, mn.roadIncidents.codes.v1) 이 목록에도 넣어야 "캐시 정리" 가 그것까지 지웁니다 — 지금 그 두 키는 목록에 없습니다.' },
      ],
    }),

  ];
};
