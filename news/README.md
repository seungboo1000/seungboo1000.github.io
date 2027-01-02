# 실시간 속보판 데이터 구조

`news/index.html`은 화면(UI)만 담당하고, 내용은 모두 `news/data.js` 하나에서 읽습니다.
자동 갱신 스크립트나 정기 작업은 **`news/data.js`만 새로 써서 교체**하면 됩니다.

```
window.WEEKEND_NEWS = {
  updated: "2027-01-02T13:40:00+09:00",   // 마지막 업데이트 (KST 표시)
  summary: [                                 // ① 지금 제일 큰 이슈 카드 (1~2개)
    { tag, lead, stamp, title, points: ["...", ...], links: [{ label, url }] }
  ],
  categories: [                              // ② 분류 탭
    { id: "all"|"mideast"|"oil"|"coin"|"politics", label }
  ],
  items: [                                   // ② 시간순 타임라인 (최신 시각이 위로 자동 정렬)
    { id, date: "YYYY-MM-DD", time: "HH:MM"|"", cat, title, body,
      links: [{ label, url }] }
  ],
  checklist: {                               // ③ 월요일 장 시작 체크포인트
    hoursTitle, hoursSub,
    hours: [{ k, v }],
    hoursSource: { label, url },
    groups: [{ title, items: [{ id, text }] }]
  }
}
```

- 본문 텍스트의 `**강조**`는 진한 글씨로 렌더링됩니다. HTML 태그는 넣지 마세요(자동 이스케이프).
- 화면은 모바일 한눈에 보기용 콤팩트 UI입니다. `summary[].points`는 **각 1줄 수준(약 30자 이내)**으로 짧게 쓰고, 자세한 수치·설명은 `items[].body`에 둡니다. `summary[].title`도 25자 안팎으로 짧게 유지하세요.
- `items[].title`은 타임라인 접힌 행에 표시되므로 25자 안팎의 짧은 제목으로 쓰고, 상세 설명은 `items[].body`에 씁니다. 타임라인은 `<details>` 아코디언으로 최신 1건만 기본 펼침입니다.
- `items[].cat`은 `categories`의 id 중 하나여야 탭 분류가 맞습니다.
- 체크리스트 체크 상태는 방문자 브라우저의 `localStorage`(`seungboo_weekend_check_v1`)에만 저장됩니다.
- 페이지 공개 주소: https://seungboo1000.github.io/news/
