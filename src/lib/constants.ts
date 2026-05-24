import type { DebateDifficulty, DebateFormat, DebateMode, DebateSide, ProviderId } from './types';

export const aiDisclaimer = '内容由AI生成，仅供参考 AI-generated, for reference only';
export const safetyError = '内容安全检测服务异常，请稍后重试';

export const structuredStages = [
  {
    id: 'p1',
    side: 'support' as DebateSide,
    title: 'Proposition 1 Constructive',
    zhTitle: '正方一辩立论',
    guidance: 'Define the motion, set the judging framework, and present the strongest opening case.',
    seconds: 180,
  },
  {
    id: 'o1',
    side: 'oppose' as DebateSide,
    title: 'Opposition 1 Constructive',
    zhTitle: '反方一辩立论',
    guidance: 'Respond to definitions if needed, rebut the first case, and present the opposition case.',
    seconds: 180,
  },
  {
    id: 'p2',
    side: 'support' as DebateSide,
    title: 'Proposition 2 Extension',
    zhTitle: '正方二辩扩展',
    guidance: 'Rebuild the proposition case, answer opposition attacks, and add a clear extension.',
    seconds: 150,
  },
  {
    id: 'o2',
    side: 'oppose' as DebateSide,
    title: 'Opposition 2 Extension',
    zhTitle: '反方二辩扩展',
    guidance: 'Rebuild the opposition case, answer proposition attacks, and add a clear extension.',
    seconds: 150,
  },
  {
    id: 'p3',
    side: 'support' as DebateSide,
    title: 'Proposition 3 Rebuttal',
    zhTitle: '正方三辩反驳',
    guidance: 'Collapse to the decisive clashes, compare impacts, and avoid relying on brand-new arguments.',
    seconds: 120,
  },
  {
    id: 'o3',
    side: 'oppose' as DebateSide,
    title: 'Opposition 3 Rebuttal',
    zhTitle: '反方三辩反驳',
    guidance: 'Collapse to the decisive clashes, compare impacts, and avoid relying on brand-new arguments.',
    seconds: 120,
  },
  {
    id: 'or',
    side: 'oppose' as DebateSide,
    title: 'Opposition Reply',
    zhTitle: '反方总结陈词',
    guidance: 'Summarize why opposition wins the debate. Do not introduce new arguments.',
    seconds: 90,
  },
  {
    id: 'pr',
    side: 'support' as DebateSide,
    title: 'Proposition Reply',
    zhTitle: '正方总结陈词',
    guidance: 'Summarize why proposition wins the debate and answer the opposition reply. Do not introduce new arguments.',
    seconds: 90,
  },
];

export const providerMeta: Record<
  ProviderId,
  { label: string; baseUrl: string; defaultModel: string; models: string[] }
> = {
  openai: {
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4.1', 'o4-mini', 'Other'],
  },
  anthropic: {
    label: 'Anthropic',
    baseUrl: 'https://api.anthropic.com',
    defaultModel: 'claude-3-haiku-20240307',
    models: [
      'claude-3-haiku-20240307',
      'claude-3-5-haiku-latest',
      'claude-3-5-sonnet-latest',
      'claude-3-7-sonnet-latest',
      'Other',
    ],
  },
  gemini: {
    label: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com',
    defaultModel: 'gemini-1.5-flash',
    models: ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.0-flash', 'Other'],
  },
  deepseek: {
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com',
    defaultModel: 'deepseek-chat',
    models: ['deepseek-chat', 'deepseek-reasoner', 'Other'],
  },
  groq: {
    label: 'Groq',
    baseUrl: 'https://api.groq.com',
    defaultModel: 'llama-3.1-8b-instant',
    models: ['llama-3.1-8b-instant', 'llama-3.3-70b-versatile', 'mixtral-8x7b-32768', 'Other'],
  },
  ollama: {
    label: 'Ollama / OpenAI-compatible',
    baseUrl: 'http://localhost:11434',
    defaultModel: 'llama3.1',
    models: ['llama3.1', 'qwen2.5', 'mistral', 'Other'],
  },
};

export const modes: DebateMode[] = ['user-ai', 'ai-ai', 'face'];
export const formats: DebateFormat[] = ['structured', 'free'];
export const difficulties: DebateDifficulty[] = ['easy', 'medium', 'hard'];
export const sides: DebateSide[] = ['support', 'oppose'];
