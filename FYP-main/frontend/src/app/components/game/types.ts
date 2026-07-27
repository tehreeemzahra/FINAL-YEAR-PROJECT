export type GameLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type LevelCompleteStats = {
  levelScore: number;
  reactionTime: number;
  mistakes: string[];
};

export type MissionBriefingStep = {
  title: string;
  detail: string;
};

export type LevelMeta = {
  level: GameLevel;
  title: string;
  concept: string;
  summary: string;
  hint: string;
  tips: string[];
  ageGroup: string;
  reward: string;
  mechanic: string;
  /** Optional HQ-style mission briefing instead of the default tips list. */
  instructionStyle?: 'default' | 'mission';
  missionHq?: string;
  missionObjective?: string;
  missionSteps?: MissionBriefingStep[];
  warningSigns?: string[];
};

export type FeedbackTone = 'correct' | 'wrong' | 'neutral';
