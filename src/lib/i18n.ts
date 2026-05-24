import type {
  DebateDifficulty,
  DebateFormat,
  DebateMode,
  DebateSide,
  DebateTopic,
  Language,
  ProviderId,
  TabName,
} from './types';
import { providerMeta } from './constants';

const zh: Record<string, string> = {
  Home: '首页',
  History: '历史',
  Tools: '工具',
  Settings: '设置',
  'Start Voice Debate': '开始语音辩论',
  'Live debate is the main workflow. Preparation tools stay available without replacing the round.':
    '实时辩论是主流程。准备工具可用，但不取代辩论本身。',
  Debates: '辩论',
  'Win Rate': '胜率',
  'Win Streak': '连胜',
  'Recent debate': '最近辩论',
  'No debates yet': '尚无辩论',
  'Real local memory': '真实本地记忆',
  Learning: '学习中',
  'Complete two engaged debates to unlock recommendations.': '完成两场有效辩论后解锁推荐。',
  'Recommended topic': '推荐辩题',
  'New Debate': '新辩论',
  'Review debates': '查看辩论记录',
  'Preparation Tools': '准备工具',
  'Constructive Analysis': '立论分析',
  'Rebuttal Trainer': '反驳训练',
  'Fallacy Detector': '谬误检测',
  'AI Hallucination Detector': 'AI 幻觉检测',
  'Opens GPTZero in a new tab': '将在新标签页打开 GPTZero',
  'Select Topic': '选择辩题',
  'Search topics': '搜索辩题',
  'All categories': '全部类别',
  'Local uses': '本地使用',
  'Custom Topic': '自定义辩题',
  'Topic title': '辩题标题',
  'Optional details': '补充说明（可选）',
  'Create Topic': '创建辩题',
  'Safety checking': '安全检测中',
  'Debate Setup': '辩论设置',
  Mode: '模式',
  Format: '形式',
  Difficulty: '难度',
  'Your Position': '你的立场',
  'AI Provider': 'AI 提供方',
  'Start Debate': '开始辩论',
  'User vs AI': '人机辩论',
  'AI vs AI': 'AI 对 AI',
  'Face to Face': '面对面',
  Structured: '结构化',
  'Free Flow': '自由交锋',
  Easy: '简单',
  Medium: '中等',
  Hard: '困难',
  Support: '支持',
  Oppose: '反对',
  Debate: '辩论',
  Turn: '回合',
  Timer: '计时器',
  'AI Turn': 'AI 发言',
  'AI is generating': 'AI 正在生成',
  Send: '发送',
  End: '结束',
  Ending: '正在结束',
  'Speak or type your argument': '说出或输入你的论点',
  'Text fallback': '文字输入',
  'Voice unavailable in this browser': '此浏览器不支持语音输入',
  'Provider setup required': '需要配置 AI 提供方',
  'Configure an enabled provider in Settings before AI-backed actions.':
    '请先在设置中配置并启用 AI 提供方，再使用 AI 功能。',
  'Debate Result': '辩论结果',
  Winner: '胜者',
  Score: '比分',
  'Why the judge decided': '裁判判决理由',
  'Key clashes': '关键交锋',
  'Strongest support arguments': '支持方最强论点',
  'Strongest oppose arguments': '反对方最强论点',
  'Improvement actions': '改进建议',
  'Next practice focus': '下一次训练重点',
  Transcript: '记录',
  'Return home': '返回首页',
  'No completed debates yet.': '尚无已完成辩论。',
  'Analyze opponent constructive speech': '分析对方立论',
  'Paste constructive speech': '粘贴立论文本',
  Analyze: '分析',
  'Detected claims': '识别出的主张',
  'No analysis yet.': '尚无分析。',
  'Paste text': '粘贴文本',
  'No logical fallacies were detected': '未检出逻辑谬误',
  'Choose a topic, generate an opposing argument, then answer under time pressure.':
    '选择辩题，生成对方论点，然后在限时内回应。',
  'Generate argument': '生成论点',
  'Argument to resist': '需要反驳的论点',
  'Submit rebuttal': '提交反驳',
  Feedback: '反馈',
  Language: '语言',
  Theme: '主题',
  'Dark Graphite': '深色石墨',
  'Pink White': '粉白浅色',
  Providers: '提供方',
  Enabled: '启用',
  'API key': 'API Key',
  Model: '模型',
  'Custom model': '自定义模型',
  'Base URL': 'Base URL',
  'Test Connection': '测试连接',
  'Save Configuration': '保存配置',
  Saved: '已保存',
  'Connection works': '连接可用',
  'Connection failed': '连接失败',
};

export function t(language: Language, key: string) {
  return language === 'zh' ? zh[key] ?? key : key;
}

export function topicTitle(language: Language, topic: DebateTopic) {
  return language === 'zh' && topic.zhTitle ? topic.zhTitle : topic.title;
}

export function topicDetails(language: Language, topic: DebateTopic) {
  return language === 'zh' && topic.zhDetails ? topic.zhDetails : topic.details;
}

export function topicCategory(language: Language, topic: DebateTopic) {
  return language === 'zh' && topic.zhCategory ? topic.zhCategory : topic.category;
}

export function tabLabel(language: Language, tab: TabName) {
  return t(language, tab[0].toUpperCase() + tab.slice(1));
}

export function modeLabel(language: Language, mode: DebateMode) {
  const labels: Record<DebateMode, string> = {
    'user-ai': 'User vs AI',
    'ai-ai': 'AI vs AI',
    face: 'Face to Face',
  };
  return t(language, labels[mode]);
}

export function formatLabel(language: Language, format: DebateFormat) {
  return t(language, format === 'structured' ? 'Structured' : 'Free Flow');
}

export function difficultyLabel(language: Language, difficulty: DebateDifficulty) {
  return t(language, difficulty[0].toUpperCase() + difficulty.slice(1));
}

export function sideLabel(language: Language, side: DebateSide) {
  return t(language, side === 'support' ? 'Support' : 'Oppose');
}

export function providerLabel(provider: ProviderId) {
  return providerMeta[provider].label;
}
