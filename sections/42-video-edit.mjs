// 7. document-editors — 영상 편집 문서(.vedit). 2026-10-19~20 에 "프리미어 비교 1~5순위" 로 들어와 판 4 까지 자랐다.
//
// 브라우저(video-edit.js)는 타임라인 모델·미리보기·편집 화면을 맡고, 실제 인코딩은 런처가 ffmpeg 로 한다
// (/timeline-export-path 와 /edit·trim·concat·reverse·ramp·stabilize·voice-clean-*-path). 런처 구간은 여기서
// 타임라인 내보내기 입구만 싣고, 나머지 미디어 엔드포인트는 60-desktop.mjs 와 계약 카드에서 본다.

import { linesLabel, functionShare, anchoredRange } from '../lib/source-metrics.mjs';

export default ({ helpers, rootDir }) => {
  const { mod } = helpers;
  const editLines = linesLabel(rootDir, 'src/js/video-edit.js');
  const mountShare = functionShare(rootDir, 'src/js/video-edit.js', 'mountVideoEditEditor');
  const launcher = (label, anchor, description) => {
    const range = anchoredRange(rootDir, 'desktop/launcher.cs', anchor);
    return { path: 'desktop/launcher.cs', label: `launcher.cs (${label})`, range: range ?? [0, 0], description: range ? description : `(앵커를 찾지 못해 코드 없이 실림) ${description}` };
  };

  return [
    mod('video-edit.js', {
      group: '영상 편집',
      title: 'video-edit.js — 영상 편집 문서 (.vedit)',
      subtitle: `${editLines ?? ''} — 자료함 · 미리보기 · 속성 · 여러 줄 타임라인`,
      summary:
        '왼쪽 자료함, 가운데 미리보기, 오른쪽 속성, 아래 타임라인(영상 · 겹침 · 글자 · 가리기 · 조정 · 음악 · 해설 갈래)으로 된 편집기입니다. ' +
        '자르기·빠르기·겹쳐 넘기기·키프레임·색 보정·LUT·크로마키·모양 가리기·멀티캠·중첩 편집(.vedit 안의 .vedit)·마커·자막까지 다루고, ' +
        '내보내기는 런처가 ffmpeg 로 한 편을 만듭니다(MP4 H.264·H.265, MOV ProRes, WebM VP9).',
      usage: [
        {
          title: '문서에는 원본을 담지 않는다',
          body:
            '.vedit 은 JSON 이고 영상·소리는 실제 경로(위치)만 적습니다 — 수 GB 영상을 담으면 저장·자동 복원이 무너지기 때문입니다. 열 때 그 폴더를 런처에 다시 연결하고(/source-folder-restore, 파일 창으로 고른 폴더만 허용) ' +
            '못 찾으면 "찾지 못함" 으로 둔 채 다시 연결 창을 엽니다. 사진은 긴 변 1920 으로 줄여 문서 안에 담아, 옮겨도 끊기지 않게 했습니다.',
        },
        {
          title: '미리보기와 내보내기가 같은 셈',
          body:
            '미리보기는 시계 하나(performance.now)에 모든 층을 맞춥니다 — veditFrameAt 이 그 시각의 층을 고르고 층마다 <video>·<img> 를 하나씩 둡니다. ' +
            '겹쳐 넘기기는 veditTransitionAt 과 런처 MediaTransitionUs 가, 해설 때 다른 소리 줄이기는 VEDIT_DUCK_RAMP 와 런처 MediaDuckRampUs 가 같은 값을 쓰도록 상수 옆 주석에 짝을 적어 두었습니다. ' +
            '글자는 ffmpeg drawtext 대신 같은 함수(veditDrawText)로 화면 크기 PNG 를 그려 보내 미리보기와 결과가 어긋나지 않습니다.',
        },
        {
          title: '판 번호로 옛 문서를 연다',
          body:
            'VEDIT_DOC_VERSION 4. 갈래마다 첫 줄 id 를 갈래 이름 그대로(v·o·t·a1·a2) 두고 더 만든 줄에만 번호를 붙여, 판 3 까지의 문서가 그대로 열립니다. veditNormalizeClip 이 모든 값을 범위로 눌러 담습니다.',
        },
      ],
      features: [
        { title: '갈래', body: '영상 1 · 겹침 4 · 글자 4 · 가리기 3 · 조정 2 · 음악 3 · 해설 2 줄까지. 줄마다 숨기기·잠그기·소리 끄기.' },
        { title: '가리기', body: '학생 얼굴·이름표를 그 시간 동안 모자이크·흐림·검은 칸으로. 모양·키프레임으로 따라갈 수 있습니다.' },
        { title: '런처 사본 작업', body: '거꾸로(60초까지)·속도 램프·흔들림 줄이기(10분까지)·목소리 다듬기 사본은 원본 옆에 이름 꼬리를 붙여 만듭니다.' },
        { title: '해설 녹음', body: '마이크로 바로 녹음해 문서 옆 폴더에 webm 으로 저장합니다.' },
      ],
      files: [
        launcher('타임라인 내보내기 입구', { from: 'else if (method == "POST" && path.StartsWith("/timeline-export-path?", StringComparison.Ordinal))', to: '// 영상 편집 문서의 파형:', after: -1 }, '출력 설정 파싱 · 작업 폴더 · 실패 때 정리'),
        launcher('타임라인 JSON 해석', { from: 'internal static MediaTimeline ParseMediaTimelineJson(', to: 'static void ParseMediaShape(', after: -1 }, '갈래별 조각 · 스타일 값 허용 목록 · 사진은 작업 폴더에'),
        launcher('타임라인 작업 시작', { from: 'static string StartMediaTimelineJob(', to: 'static string MediaProbeJson(', after: -1 }, '출력 크기·fps·화질 검사 · 원본 경로 재확인 · LUT 는 .cube 16MB 까지'),
        { path: 'docs/영상편집-시험-시나리오.md', label: '영상편집-시험-시나리오.md', description: '손 시험 시나리오' },
        { path: 'tools/make-vedit-test-media.py', label: 'make-vedit-test-media.py', description: '손 시험용 합성 영상·소리·자막·LUT(멀티캠 어긋남까지) 만들기' },
        { path: 'tests/video-edit.test.js', label: 'video-edit.test.js', description: '모델 정규화·겹침 해소·전환·키프레임·멀티캠·중첩' },
        { path: 'tests/video-edit-regressions.test.js', label: 'video-edit-regressions.test.js', description: '고친 버그 회귀' },
        { path: 'tests/e2e/video-edit.spec.js', label: 'video-edit.spec.js (E2E)', description: '실제 브라우저에서 편집 흐름' },
      ],
      notes: [
        {
          type: 'good',
          label: 'Good',
          body:
            '런처가 브라우저에서 온 타임라인을 그대로 ffmpeg 에 넘기지 않습니다. 가리기 스타일·형식처럼 문자열로 오는 값은 허용 목록에 있을 때만 쓰고(없으면 기본값), 원본 경로는 다시 TryResolveSourceFolderPath 로 등록된 폴더 안인지 확인하며, ' +
            'LUT 는 .cube 확장자·16MB 까지만 받습니다. 글자를 PNG 로 받아 drawtext 를 쓰지 않으니 필터 문자열 이스케이프 문제가 애초에 생기지 않습니다.',
        },
        {
          type: 'good',
          label: 'Good',
          body:
            '두 언어에 걸친 같은 상수(겹쳐 넘기기 셈, 소리 줄이기 램프, 거꾸로 60초·램프 10분 상한)를 "런처 MediaReverseMaxUs" 처럼 짝 이름과 함께 적어 두었습니다. 한쪽만 바꾸면 미리보기와 결과가 어긋나는 종류의 값이라, 적어도 찾을 수는 있게 한 것입니다.',
        },
        {
          type: 'risk',
          label: 'Risk',
          body:
            (mountShare ? `mountVideoEditEditor 한 함수가 파일의 ${mountShare}% 입니다. ` : '') +
            '앞쪽 순수 함수들(veditNormalize*·veditSliceModel·veditMulticam* 등)은 테스트로 잘 덮였지만, 편집 화면은 한 클로저 안에 있어 레이어 그림·표 편집기와 같은 길을 가고 있습니다. ' +
            '또 짝 상수는 주석으로만 묶여 있어, 두 쪽 값이 같은지 대조하는 테스트(지도 쪽이 런처 허용 목록을 소스에서 읽어 대조하듯)가 아직 없습니다.',
        },
        {
          type: 'info',
          label: 'Info',
          body:
            '런처의 출력 검사 `timeline.Fps < 10 || timeline.Fps > 60` 은 NaN 을 통과시킵니다 — double.TryParse 가 "NaN" 을 받아들이기 때문입니다. ffmpeg 가 실패하며 멈추니 위험하지는 않지만, `!(fps >= 10 && fps <= 60)` 처럼 뒤집어 쓰면 바로 "bad-output-fps" 로 알려 줄 수 있습니다.',
        },
      ],
    }),
  ];
};
