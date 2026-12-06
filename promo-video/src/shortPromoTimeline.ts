export const SHORT_PROMO_FPS = 30;
export const VO_START = 90;
export const VO_DURATION_FRAMES = 1185;
export const SHORT_PROMO_TOTAL_FRAMES = 1305;

export const SHORT_SCENES = {
  opening: { from: 0, durationInFrames: 90 },
  chaosToApg: { from: 90, durationInFrames: 430 },
  attendance: { from: 520, durationInFrames: 82 },
  checklist: { from: 602, durationInFrames: 134 },
  leaderboards: { from: 736, durationInFrames: 98 },
  exports: { from: 834, durationInFrames: 160 },
  momentum: { from: 994, durationInFrames: 113 },
  closing: { from: 1107, durationInFrames: 198 },
} as const;

export const SHORT_CUES = {
  chaosStart: 90,
  sayGoodbye: 247,
  laggyTabs: 277,
  brokenTables: 311,
  fridayAfternoons: 340,
  whipToApg: 434,

  attendanceEnter: 520,
  attendanceVoice: 533,
  selectAllClick: 546,
  addTodayClick: 566,

  checklistEnter: 602,
  checklistMention: 650,
  autocompleteSync: 678,
  checkCascadeEnd: 694,

  leaderboardsEnter: 736,
  leaderboardsSurge: 795,

  exportsEnter: 834,
  schoolReportCard: 875,
  turnoverCard: 915,
  inSecondsBadge: 960,

  momentumEnter: 994,
  wordSpeed: 1009,
  wordClarity: 1032,
  wordMomentum: 1055,

  closingEnter: 1107,
  closingBrandSpeak: 1111,
  closingEveryIntern: 1175,
  closingEveryMilestone: 1205,
  closingOnePlace: 1247,
} as const;
