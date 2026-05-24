export type Language = 'en' | 'zh';
export type ThemeName = 'dark' | 'light';
export type TabName = 'home' | 'history' | 'tools' | 'settings';
export type ViewName =
  | 'home'
  | 'topics'
  | 'setup'
  | 'debate'
  | 'result'
  | 'history'
  | 'tools'
  | 'constructive'
  | 'fallacy'
  | 'rebuttal'
  | 'settings';

export type DebateMode = 'user-ai' | 'ai-ai' | 'face';
export type DebateFormat = 'structured' | 'free';
export type DebateDifficulty = 'easy' | 'medium' | 'hard';
export type DebateSide = 'support' | 'oppose';
export type ProviderId = 'openai' | 'anthropic' | 'gemini' | 'deepseek' | 'groq' | 'ollama';

export type DebateTopic = {
  id: string;
  title: string;
  category: string;
  details: string;
  zhTitle?: string;
  zhCategory?: string;
  zhDetails?: string;
  trainingTags: string[];
  custom?: boolean;
};

export type ProviderConfig = {
  id: ProviderId;
  enabled: boolean;
  apiKey: string;
  model: string;
  customModel: string;
  baseUrl: string;
};

export type DebateConfig = {
  topicId: string;
  mode: DebateMode;
  format: DebateFormat;
  difficulty: DebateDifficulty;
  side: DebateSide;
  provider: ProviderId;
};

export type DebateTurn = {
  id: string;
  speaker: DebateSide | 'user' | 'judge';
  source: 'human' | 'ai' | 'judge';
  stage: string;
  content: string;
  createdAt: string;
  secondsUsed?: number;
  inputMode?: 'voice' | 'text' | 'ai';
};

export type JudgeClash = {
  title: string;
  detail: string;
};

export type DebateReview = {
  winner: 'USER' | 'SUPPORT' | 'OPPOSE' | 'TIE';
  score: string;
  summary: string;
  judgeRationale: string;
  keyClashes: JudgeClash[];
  strongestSupportArguments: JudgeClash[];
  strongestOpposeArguments: JudgeClash[];
  improvementActions: JudgeClash[];
  nextPracticeFocus: string;
};

export type DebateSession = {
  id: string;
  topic: DebateTopic;
  config: DebateConfig;
  turns: DebateTurn[];
  startedAt: string;
  completedAt?: string;
  review?: DebateReview;
  status: 'active' | 'completed';
};

export type ConstructiveIssue = {
  id: string;
  claim: string;
  issueType: string;
  severity: 'low' | 'medium' | 'high';
  quote: string;
  whyChallengeable: string;
  rebuttalPoints: string[];
};

export type FallacyFinding = {
  id: string;
  title: string;
  severity: 'low' | 'medium' | 'high';
  quote: string;
  explanation: string;
  fix: string;
};

export type RebuttalAttempt = {
  id: string;
  topic: DebateTopic;
  prompt: string;
  response: string;
  score?: number;
  feedback?: string;
  createdAt: string;
};
