import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Bot,
  Brain,
  Check,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  Home,
  Keyboard,
  Mic,
  Moon,
  Play,
  Save,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  Wand2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';
import { aiDisclaimer, difficulties, formats, modes, providerMeta, safetyError, sides, structuredStages } from './lib/constants';
import {
  analyzeConstructive,
  detectFallacies,
  generateDebateTurn,
  generateRebuttalPrompt,
  safetyCheck,
  humanControlsVisible,
  judgeDebate,
  nextSpeaker,
  scoreRebuttal,
  testProvider,
  usableProvider,
} from './lib/ai';
import {
  difficultyLabel,
  formatLabel,
  modeLabel,
  providerLabel,
  sideLabel,
  t,
  tabLabel,
  topicCategory,
  topicDetails,
  topicTitle,
} from './lib/i18n';
import {
  defaultProviders,
  loadLanguage,
  loadProviders,
  loadRebuttals,
  loadSessions,
  loadTheme,
  loadTopics,
  saveCustomTopics,
  saveLanguage,
  saveProviders,
  saveRebuttals,
  saveSessions,
  saveTheme,
} from './lib/storage';
import type {
  ConstructiveIssue,
  DebateConfig,
  DebateReview,
  DebateSession,
  DebateSide,
  DebateTopic,
  FallacyFinding,
  Language,
  ProviderConfig,
  RebuttalAttempt,
  TabName,
  ThemeName,
  ViewName,
} from './lib/types';

const tabs: TabName[] = ['home', 'history', 'tools', 'settings'];

const emptyReview: DebateReview = {
  winner: 'TIE',
  score: 'N/A',
  summary: '',
  judgeRationale: '',
  keyClashes: [],
  strongestSupportArguments: [],
  strongestOpposeArguments: [],
  improvementActions: [],
  nextPracticeFocus: '',
};

function App() {
  const [language, setLanguageState] = useState<Language>(loadLanguage);
  const [theme, setThemeState] = useState<ThemeName>(loadTheme);
  const [view, setView] = useState<ViewName>('home');
  const [topics, setTopics] = useState<DebateTopic[]>(loadTopics);
  const [sessions, setSessions] = useState<DebateSession[]>(loadSessions);
  const [providers, setProviders] = useState<ProviderConfig[]>(loadProviders);
  const [rebuttals, setRebuttals] = useState<RebuttalAttempt[]>(loadRebuttals);
  const [selectedTopicId, setSelectedTopicId] = useState(topics[0]?.id ?? '');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const activeSession = sessions.find((session) => session.id === activeSessionId);
  const selectedTopic = topics.find((topic) => topic.id === selectedTopicId) ?? topics[0];
  const enabledProvider = providers.find(usableProvider);
  const completedSessions = sessions.filter((session) => session.status === 'completed');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    saveProviders(providers);
  }, [providers]);

  useEffect(() => {
    saveRebuttals(rebuttals);
  }, [rebuttals]);

  function setLanguage(next: Language) {
    setLanguageState(next);
    saveLanguage(next);
  }

  function setTheme(next: ThemeName) {
    setThemeState(next);
    saveTheme(next);
  }

  function saveTopics(nextTopics: DebateTopic[]) {
    setTopics(nextTopics);
    saveCustomTopics(nextTopics);
  }

  function showError(message: string) {
    setError(message);
    window.setTimeout(() => setError(''), 5200);
  }

  function openMain(tab: TabName) {
    setView(tab);
  }

  function createSession(config: DebateConfig) {
    const topic = topics.find((item) => item.id === config.topicId);
    if (!topic) return;
    const session: DebateSession = {
      id: crypto.randomUUID(),
      topic,
      config,
      turns: [],
      startedAt: new Date().toISOString(),
      status: 'active',
    };
    setSessions((current) => [session, ...current]);
    setActiveSessionId(session.id);
    setView('debate');
  }

  function completeSession(sessionId: string, review: DebateReview) {
    setSessions((current) =>
      current.map((session) =>
        session.id === sessionId
          ? { ...session, review, completedAt: new Date().toISOString(), status: 'completed' }
          : session,
      ),
    );
    setView('result');
  }

  const stats = useMemo(() => {
    const userSessions = completedSessions.filter((session) => session.config.mode !== 'ai-ai');
    const wins = userSessions.filter((session) => session.review?.winner === 'USER').length;
    let streak = 0;
    for (const session of userSessions) {
      if (session.review?.winner === 'USER') streak += 1;
      else break;
    }
    return {
      debates: completedSessions.length,
      winRate: userSessions.length ? Math.round((wins / userSessions.length) * 100) : 0,
      streak,
    };
  }, [completedSessions]);

  const recommendation = useMemo(() => {
    if (completedSessions.filter((session) => session.config.mode !== 'ai-ai').length < 2) return undefined;
    const categoryCounts = new Map<string, number>();
    completedSessions.forEach((session) => categoryCounts.set(session.topic.category, (categoryCounts.get(session.topic.category) ?? 0) + 1));
    const favoriteCategory = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    const recent = new Set(sessions.slice(0, 5).map((session) => session.topic.title.toLowerCase()));
    return topics
      .filter((topic) => !recent.has(topic.title.toLowerCase()))
      .map((topic) => ({
        topic,
        score: (topic.category === favoriteCategory ? 16 : 0) + topic.trainingTags.length * 8 - completedSessions.filter((session) => session.topic.title === topic.title).length * 9,
      }))
      .sort((a, b) => b.score - a.score)[0]?.topic;
  }, [completedSessions, sessions, topics]);

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <aside className="sidebar">
        <button className="brand" onClick={() => setView('home')} type="button">
          <span className="brand-mark"><Swords size={24} /></span>
          <span>
            <strong>Rhetorix</strong>
            <small>{language === 'zh' ? '辩论训练' : 'Debate training'}</small>
          </span>
        </button>
        <nav className="nav-list">
          {tabs.map((tab) => {
            const Icon = tab === 'home' ? Home : tab === 'history' ? History : tab === 'tools' ? Wand2 : Settings;
            return (
              <button key={tab} className={view === tab ? 'active' : ''} onClick={() => openMain(tab)} type="button">
                <Icon size={18} />
                {tabLabel(language, tab)}
              </button>
            );
          })}
        </nav>
        <div className="provider-chip">
          <ShieldCheck size={16} />
          <span>{enabledProvider ? providerLabel(enabledProvider.id) : t(language, 'Provider setup required')}</span>
        </div>
      </aside>

      <main className="main-panel">
        {error && <div className="toast"><AlertTriangle size={16} />{error}</div>}
        {view === 'home' && (
          <HomeView
            language={language}
            stats={stats}
            sessions={sessions}
            recommendation={recommendation}
            onStart={() => setView('topics')}
            onHistory={() => setView('history')}
            onTools={(tool) => setView(tool)}
          />
        )}
        {view === 'topics' && (
          <TopicSelection
            language={language}
            topics={topics}
            sessions={sessions}
            onCreateTopic={(topic) => {
              saveTopics([...topics, topic]);
              setSelectedTopicId(topic.id);
              setView('setup');
            }}
            onSelect={(topicId) => {
              setSelectedTopicId(topicId);
              setView('setup');
            }}
            provider={enabledProvider}
            onError={showError}
          />
        )}
        {view === 'setup' && selectedTopic && (
          <SetupView
            language={language}
            topic={selectedTopic}
            providers={providers}
            enabledProvider={enabledProvider}
            onStart={createSession}
            onError={showError}
          />
        )}
        {view === 'debate' && activeSession && (
          <DebateView
            language={language}
            session={activeSession}
            providers={providers}
            onSessionChange={(next) => setSessions((current) => current.map((item) => (item.id === next.id ? next : item)))}
            onComplete={completeSession}
            onError={showError}
          />
        )}
        {view === 'result' && activeSession && <ResultView language={language} session={activeSession} onHome={() => setView('home')} />}
        {view === 'history' && (
          <HistoryView
            language={language}
            sessions={sessions}
            onOpen={(sessionId) => {
              setActiveSessionId(sessionId);
              setView(sessions.find((session) => session.id === sessionId)?.status === 'completed' ? 'result' : 'debate');
            }}
          />
        )}
        {view === 'tools' && <ToolsView language={language} onOpen={(tool) => setView(tool)} />}
        {view === 'constructive' && <ConstructiveTool language={language} provider={enabledProvider} onError={showError} />}
        {view === 'fallacy' && <FallacyTool language={language} provider={enabledProvider} onError={showError} />}
        {view === 'rebuttal' && (
          <RebuttalTool
            language={language}
            topics={topics}
            provider={enabledProvider}
            attempts={rebuttals}
            onSave={(attempt) => setRebuttals([attempt, ...rebuttals])}
            onError={showError}
          />
        )}
        {view === 'settings' && (
          <SettingsView
            language={language}
            theme={theme}
            providers={providers}
            onLanguage={setLanguage}
            onTheme={setTheme}
            onProviders={setProviders}
            onError={showError}
          />
        )}
      </main>
    </div>
  );
}

function HomeView({
  language,
  stats,
  sessions,
  recommendation,
  onStart,
  onHistory,
  onTools,
}: {
  language: Language;
  stats: { debates: number; winRate: number; streak: number };
  sessions: DebateSession[];
  recommendation?: DebateTopic;
  onStart: () => void;
  onHistory: () => void;
  onTools: (tool: ViewName) => void;
}) {
  const recent = sessions[0];
  return (
    <section className="screen home-grid">
      <div className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">{language === 'zh' ? '语音优先 · 结构化交锋' : 'Voice-first · Structured clash'}</p>
          <h1>Rhetorix</h1>
          <p>{t(language, 'Live debate is the main workflow. Preparation tools stay available without replacing the round.')}</p>
          <button className="primary-action" type="button" onClick={onStart}>
            <Mic size={21} />
            {t(language, 'Start Voice Debate')}
          </button>
        </div>
        <div className="debate-mark" aria-hidden="true">
          <Swords size={96} />
          <span />
        </div>
      </div>

      <div className="stats-row">
        <Metric icon={<BarChart3 size={18} />} label={t(language, 'Debates')} value={stats.debates} />
        <Metric icon={<Trophy size={18} />} label={t(language, 'Win Rate')} value={`${stats.winRate}%`} />
        <Metric icon={<Sparkles size={18} />} label={t(language, 'Win Streak')} value={stats.streak} />
      </div>

      <section className="two-column">
        <div className="panel">
          <h2>{t(language, 'Real local memory')}</h2>
          <p className="muted">
            {stats.debates < 2
              ? t(language, 'Complete two engaged debates to unlock recommendations.')
              : language === 'zh'
                ? `已从 ${stats.debates} 场本地记录计算。`
                : `Computed from ${stats.debates} local completed records.`}
          </p>
          {recommendation ? (
            <button className="topic-mini" type="button" onClick={onStart}>
              <span>{t(language, 'Recommended topic')}</span>
              <strong>{topicTitle(language, recommendation)}</strong>
              <small>{topicCategory(language, recommendation)}</small>
            </button>
          ) : (
            <div className="empty-state">{t(language, 'Learning')}</div>
          )}
        </div>
        <div className="panel">
          <h2>{t(language, 'Recent debate')}</h2>
          {recent ? (
            <button className="history-mini" type="button" onClick={onHistory}>
              <strong>{topicTitle(language, recent.topic)}</strong>
              <span>{new Date(recent.startedAt).toLocaleString()}</span>
              <ChevronRight size={18} />
            </button>
          ) : (
            <div className="empty-state">{t(language, 'No debates yet')}</div>
          )}
        </div>
      </section>

      <section className="quick-grid">
        <button className="action-card main" type="button" onClick={onStart}>
          <Swords size={22} />
          <span>{t(language, 'New Debate')}</span>
          <ChevronRight size={18} />
        </button>
        <button className="action-card" type="button" onClick={onHistory}>
          <History size={21} />
          <span>{t(language, 'Review debates')}</span>
          <ChevronRight size={18} />
        </button>
      </section>

      <section className="tools-strip" aria-label={t(language, 'Preparation Tools')}>
        <button type="button" onClick={() => onTools('constructive')}><Brain size={18} />{t(language, 'Constructive Analysis')}</button>
        <button type="button" onClick={() => onTools('rebuttal')}><Clock size={18} />{t(language, 'Rebuttal Trainer')}</button>
        <button type="button" onClick={() => onTools('fallacy')}><AlertTriangle size={18} />{t(language, 'Fallacy Detector')}</button>
      </section>
    </section>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="metric">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function TopicSelection({
  language,
  topics,
  sessions,
  provider,
  onCreateTopic,
  onSelect,
  onError,
}: {
  language: Language;
  topics: DebateTopic[];
  sessions: DebateSession[];
  provider?: ProviderConfig;
  onCreateTopic: (topic: DebateTopic) => void;
  onSelect: (topicId: string) => void;
  onError: (message: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [creating, setCreating] = useState(false);
  const categories = useMemo(() => ['all', ...Array.from(new Set(topics.map((topic) => topic.category)))], [topics]);
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    sessions.forEach((session) => map.set(session.topic.title, (map.get(session.topic.title) ?? 0) + 1));
    return map;
  }, [sessions]);
  const filtered = topics.filter((topic) => {
    const haystack = [topic.title, topic.details, topic.zhTitle, topic.zhDetails, topic.category, topic.zhCategory].join(' ').toLowerCase();
    return (category === 'all' || topic.category === category) && haystack.includes(query.toLowerCase());
  });

  async function createTopic() {
    if (!title.trim()) return;
    setCreating(true);
    try {
      await safetyCheck(provider, `${title}\n${details}`, language);
      onCreateTopic({
        id: `custom-${crypto.randomUUID()}`,
        title: title.trim(),
        details: details.trim() || (language === 'zh' ? '自定义辩题。' : 'Custom debate topic.'),
        category: 'Custom',
        zhCategory: '自定义',
        custom: true,
        trainingTags: ['direct-clash', 'impact-weighing'],
      });
      setTitle('');
      setDetails('');
    } catch {
      onError(safetyError);
    } finally {
      setCreating(false);
    }
  }

  return (
    <section className="screen">
      <Header title={t(language, 'Select Topic')} icon={<BookOpen />} />
      <div className="toolbar">
        <label className="search-box">
          <Search size={17} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t(language, 'Search topics')} />
        </label>
      </div>
      <div className="chip-row">
        {categories.map((item) => (
          <button key={item} className={category === item ? 'selected' : ''} type="button" onClick={() => setCategory(item)}>
            {item === 'all' ? t(language, 'All categories') : language === 'zh' ? topics.find((topic) => topic.category === item)?.zhCategory || item : item}
          </button>
        ))}
      </div>
      <div className="split-layout">
        <div className="list-panel">
          {filtered.map((topic) => (
            <button key={topic.id} className="topic-row" type="button" onClick={() => onSelect(topic.id)}>
              <span>
                <strong>{topicTitle(language, topic)}</strong>
                <small>{topicDetails(language, topic)}</small>
              </span>
              <em>{topicCategory(language, topic)} · {counts.get(topic.title) ?? 0} {t(language, 'Local uses')}</em>
              <ChevronRight size={18} />
            </button>
          ))}
        </div>
        <div className="panel sticky-panel">
          <h2>{t(language, 'Custom Topic')}</h2>
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t(language, 'Topic title')} />
          <textarea value={details} onChange={(event) => setDetails(event.target.value)} placeholder={t(language, 'Optional details')} />
          <button className="primary-action small" type="button" disabled={creating || !title.trim()} onClick={createTopic}>
            <ShieldCheck size={18} />
            {creating ? t(language, 'Safety checking') : t(language, 'Create Topic')}
          </button>
        </div>
      </div>
    </section>
  );
}

function SetupView({
  language,
  topic,
  providers,
  enabledProvider,
  onStart,
  onError,
}: {
  language: Language;
  topic: DebateTopic;
  providers: ProviderConfig[];
  enabledProvider?: ProviderConfig;
  onStart: (config: DebateConfig) => void;
  onError: (message: string) => void;
}) {
  const [mode, setMode] = useState<DebateConfig['mode']>('user-ai');
  const [format, setFormat] = useState<DebateConfig['format']>('structured');
  const [difficulty, setDifficulty] = useState<DebateConfig['difficulty']>('medium');
  const [side, setSide] = useState<DebateConfig['side']>('support');
  const [provider, setProvider] = useState(enabledProvider?.id ?? providers[0]?.id ?? 'openai');
  const activeProvider = providers.find((item) => item.id === provider);
  const aiNeeded = mode !== 'face';

  function start() {
    if (aiNeeded && !usableProvider(activeProvider)) {
      onError(t(language, 'Configure an enabled provider in Settings before AI-backed actions.'));
      return;
    }
    onStart({ topicId: topic.id, mode, format, difficulty, side, provider });
  }

  return (
    <section className="screen setup-screen">
      <Header title={t(language, 'Debate Setup')} icon={<Swords />} />
      <div className="topic-summary">
        <strong>{topicTitle(language, topic)}</strong>
        <span>{topicDetails(language, topic)}</span>
      </div>
      <ControlGroup label={t(language, 'Mode')}>
        {modes.map((item) => <Segment key={item} selected={mode === item} onClick={() => setMode(item)}>{modeLabel(language, item)}</Segment>)}
      </ControlGroup>
      <ControlGroup label={t(language, 'Format')}>
        {formats.map((item) => <Segment key={item} selected={format === item} onClick={() => setFormat(item)}>{formatLabel(language, item)}</Segment>)}
      </ControlGroup>
      <ControlGroup label={t(language, 'Difficulty')}>
        {difficulties.map((item) => <Segment key={item} selected={difficulty === item} onClick={() => setDifficulty(item)}>{difficultyLabel(language, item)}</Segment>)}
      </ControlGroup>
      {mode === 'user-ai' && (
        <ControlGroup label={t(language, 'Your Position')}>
          {sides.map((item) => <Segment key={item} selected={side === item} onClick={() => setSide(item)}>{sideLabel(language, item)}</Segment>)}
        </ControlGroup>
      )}
      {aiNeeded && (
        <label className="field-label">
          {t(language, 'AI Provider')}
          <select value={provider} onChange={(event) => setProvider(event.target.value as ProviderConfig['id'])}>
            {providers.map((item) => <option key={item.id} value={item.id}>{providerLabel(item.id)}{usableProvider(item) ? '' : ' *'}</option>)}
          </select>
        </label>
      )}
      <button className="primary-action" type="button" onClick={start}>
        <Play size={20} />
        {t(language, 'Start Debate')}
      </button>
    </section>
  );
}

function DebateView({
  language,
  session,
  providers,
  onSessionChange,
  onComplete,
  onError,
}: {
  language: Language;
  session: DebateSession;
  providers: ProviderConfig[];
  onSessionChange: (session: DebateSession) => void;
  onComplete: (sessionId: string, review: DebateReview) => void;
  onError: (message: string) => void;
}) {
  const [draft, setDraft] = useState('');
  const [textOpen, setTextOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ending, setEnding] = useState(false);
  const [stageStartedAt, setStageStartedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [voiceMessage, setVoiceMessage] = useState('');
  const transcriptRef = useRef<HTMLDivElement>(null);
  const provider = providers.find((item) => item.id === session.config.provider);
  const speaker = nextSpeaker(session.config, session.turns.length);
  const stage = session.config.format === 'structured' ? structuredStages[Math.min(session.turns.length, structuredStages.length - 1)] : undefined;
  const isComplete = session.config.format === 'structured' && session.turns.length >= structuredStages.length;
  const humanVisible = humanControlsVisible(session.config, speaker) && !isComplete;
  const elapsed = Math.floor((now - stageStartedAt) / 1000);
  const timeLimit = stage?.seconds ?? 150;
  const remaining = Math.max(0, timeLimit - elapsed);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    transcriptRef.current?.scrollTo({ top: transcriptRef.current.scrollHeight, behavior: 'smooth' });
  }, [session.turns.length]);

  async function addHumanTurn(inputMode: 'text' | 'voice' = 'text') {
    if (!draft.trim() || busy) return;
    const next = {
      ...session,
      turns: [
        ...session.turns,
        {
          id: crypto.randomUUID(),
          speaker: session.config.mode === 'user-ai' ? 'user' as const : speaker,
          source: 'human' as const,
          stage: stage?.title ?? `Turn ${session.turns.length + 1}`,
          content: draft.trim(),
          createdAt: new Date().toISOString(),
          secondsUsed: elapsed,
          inputMode,
        },
      ],
    };
    setDraft('');
    setStageStartedAt(new Date().getTime());
    onSessionChange(next);
  }

  async function aiTurn() {
    if (busy || ending || !provider || !usableProvider(provider) || isComplete) {
      if (!usableProvider(provider)) onError(t(language, 'Configure an enabled provider in Settings before AI-backed actions.'));
      return;
    }
    setBusy(true);
    try {
      const content = await generateDebateTurn(session, provider, speaker, language);
      onSessionChange({
        ...session,
        turns: [
          ...session.turns,
          {
            id: crypto.randomUUID(),
            speaker,
            source: 'ai',
            stage: stage?.title ?? `Turn ${session.turns.length + 1}`,
            content,
            createdAt: new Date().toISOString(),
            inputMode: 'ai',
          },
        ],
      });
      setStageStartedAt(new Date().getTime());
    } catch (error) {
      onError(error instanceof Error ? error.message : safetyError);
    } finally {
      setBusy(false);
    }
  }

  async function endDebate() {
    if (ending || !provider || !usableProvider(provider) || session.turns.length === 0) {
      if (!usableProvider(provider)) onError(t(language, 'Configure an enabled provider in Settings before AI-backed actions.'));
      return;
    }
    setEnding(true);
    try {
      const review = await judgeDebate(session, provider, language);
      onComplete(session.id, review);
    } catch (error) {
      onError(error instanceof Error ? error.message : safetyError);
    } finally {
      setEnding(false);
    }
  }

  function startVoice() {
    const SpeechRecognition = (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceMessage(t(language, 'Voice unavailable in this browser'));
      setTextOpen(true);
      return;
    }
    const recognition = new (SpeechRecognition as new () => {
      lang: string;
      interimResults: boolean;
      start: () => void;
      onresult: (event: { results: { transcript: string }[][] }) => void;
      onerror: () => void;
    })();
    recognition.lang = language === 'zh' ? 'zh-CN' : 'en-US';
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results).map((result) => result[0].transcript).join(' ');
      setDraft(transcript);
      setTextOpen(true);
      setVoiceMessage('');
    };
    recognition.onerror = () => setVoiceMessage(t(language, 'Voice unavailable in this browser'));
    recognition.start();
  }

  return (
    <section className="screen debate-screen">
      <div className="debate-topbar">
        <div>
          <p className="eyebrow">{t(language, 'Debate')}</p>
          <h1>{topicTitle(language, session.topic)}</h1>
          <span>{stage ? (language === 'zh' ? stage.zhTitle : stage.title) : `${t(language, 'Turn')} ${session.turns.length + 1}`} · {sideLabel(language, speaker)}</span>
        </div>
        {session.config.mode !== 'ai-ai' && stage && <TimerBadge remaining={remaining} limit={timeLimit} />}
        <button className="danger-action" type="button" disabled={ending || busy || session.turns.length === 0} onClick={endDebate}>
          {ending ? t(language, 'Ending') : t(language, 'End')}
        </button>
      </div>
      <div className="transcript" ref={transcriptRef}>
        {session.turns.map((turn) => (
          <article key={turn.id} className={`turn-card ${turn.speaker}`}>
            <header>
              <strong>{turn.speaker === 'user' ? (language === 'zh' ? '你' : 'You') : sideLabel(language, turn.speaker as DebateSide)}</strong>
              <span>{turn.stage}</span>
            </header>
            <p>{turn.content}</p>
            {turn.source === 'ai' && <small className="disclaimer">{aiDisclaimer}</small>}
          </article>
        ))}
        {busy && <div className="thinking"><Bot size={18} />{t(language, 'AI is generating')}</div>}
        {session.turns.length === 0 && <div className="empty-state">{stage?.guidance}</div>}
      </div>
      <div className="debate-input">
        {session.config.mode === 'ai-ai' ? (
          <button className="primary-action" disabled={busy || ending || isComplete} type="button" onClick={aiTurn}>
            <Bot size={20} />
            {t(language, 'AI Turn')}
          </button>
        ) : humanVisible ? (
          <>
            <button className="icon-button" type="button" onClick={() => setTextOpen(!textOpen)} title={t(language, 'Text fallback')}><Keyboard size={20} /></button>
            <button className="mic-button" type="button" onClick={startVoice}><Mic size={28} /></button>
            <button className="icon-button" disabled={!draft.trim()} type="button" onClick={() => addHumanTurn('text')} title={t(language, 'Send')}><Send size={20} /></button>
          </>
        ) : (
          <button className="primary-action" disabled={busy || ending || isComplete} type="button" onClick={aiTurn}>
            <Bot size={20} />
            {t(language, 'AI Turn')}
          </button>
        )}
        {textOpen && humanVisible && (
          <textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={t(language, 'Speak or type your argument')} />
        )}
        {voiceMessage && <small className="muted">{voiceMessage}</small>}
        {isComplete && <button className="primary-action" type="button" disabled={ending} onClick={endDebate}><Trophy size={20} />{t(language, 'Debate Result')}</button>}
      </div>
    </section>
  );
}

function TimerBadge({ remaining, limit }: { remaining: number; limit: number }) {
  const pct = Math.max(0, Math.min(100, (remaining / limit) * 100));
  return (
    <div className={`timer-badge ${remaining < 20 ? 'warning' : ''}`}>
      <Clock size={17} />
      <span>{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</span>
      <i style={{ width: `${pct}%` }} />
    </div>
  );
}

function ResultView({ language, session, onHome }: { language: Language; session: DebateSession; onHome: () => void }) {
  const review = session.review ?? emptyReview;
  return (
    <section className="screen">
      <Header title={t(language, 'Debate Result')} icon={<Trophy />} />
      <div className="result-hero">
        <Trophy size={54} />
        <span>{t(language, 'Winner')}</span>
        <strong>{review.winner}</strong>
        <em>{review.score}</em>
        <p>{review.summary}</p>
        <small className="disclaimer">{aiDisclaimer}</small>
      </div>
      <ReviewSection title={t(language, 'Why the judge decided')} items={[{ title: '', detail: review.judgeRationale }]} />
      <ReviewSection title={t(language, 'Key clashes')} items={review.keyClashes} />
      <ReviewSection title={t(language, 'Strongest support arguments')} items={review.strongestSupportArguments} />
      <ReviewSection title={t(language, 'Strongest oppose arguments')} items={review.strongestOpposeArguments} />
      <ReviewSection title={t(language, 'Improvement actions')} items={review.improvementActions} />
      {review.nextPracticeFocus && <div className="panel"><h2>{t(language, 'Next practice focus')}</h2><p>{review.nextPracticeFocus}</p></div>}
      <div className="panel">
        <h2>{t(language, 'Transcript')}</h2>
        {session.turns.map((turn) => <p key={turn.id} className="transcript-line"><strong>{turn.speaker}:</strong> {turn.content}</p>)}
      </div>
      <button className="primary-action" type="button" onClick={onHome}>{t(language, 'Return home')}</button>
    </section>
  );
}

function ReviewSection({ title, items }: { title: string; items: { title: string; detail: string }[] }) {
  if (!items.length || items.every((item) => !item.detail && !item.title)) return null;
  return (
    <div className="panel review-section">
      <h2>{title}</h2>
      {items.map((item, index) => (
        <article key={`${item.title}-${index}`} className="review-card">
          {item.title && <strong>{item.title}</strong>}
          <p>{item.detail}</p>
        </article>
      ))}
    </div>
  );
}

function HistoryView({ language, sessions, onOpen }: { language: Language; sessions: DebateSession[]; onOpen: (sessionId: string) => void }) {
  return (
    <section className="screen">
      <Header title={t(language, 'History')} icon={<History />} />
      {sessions.length === 0 ? <div className="empty-state">{t(language, 'No completed debates yet.')}</div> : (
        <div className="history-list">
          {sessions.map((session) => (
            <button key={session.id} className="history-row" type="button" onClick={() => onOpen(session.id)}>
              <span>
                <strong>{topicTitle(language, session.topic)}</strong>
                <small>{modeLabel(language, session.config.mode)} · {session.review?.score ?? session.status} · {session.turns.length} turns</small>
              </span>
              <em>{new Date(session.completedAt || session.startedAt).toLocaleDateString()}</em>
              <ChevronRight size={18} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function ToolsView({ language, onOpen }: { language: Language; onOpen: (tool: ViewName) => void }) {
  const tools = [
    { view: 'constructive' as ViewName, icon: Brain, title: 'Constructive Analysis', detail: 'Analyze opponent constructive speech' },
    { view: 'rebuttal' as ViewName, icon: Clock, title: 'Rebuttal Trainer', detail: 'Choose a topic, generate an opposing argument, then answer under time pressure.' },
    { view: 'fallacy' as ViewName, icon: AlertTriangle, title: 'Fallacy Detector', detail: 'Analyze reasoning' },
  ];
  return (
    <section className="screen">
      <Header title={t(language, 'Tools')} icon={<Wand2 />} />
      <div className="tool-grid">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button key={tool.view} className="tool-card" type="button" onClick={() => onOpen(tool.view)}>
              <Icon size={24} />
              <strong>{t(language, tool.title)}</strong>
              <span>{t(language, tool.detail)}</span>
              <ChevronRight size={18} />
            </button>
          );
        })}
        <a className="tool-card" href="https://gptzero.me/hallucination-detector" target="_blank" rel="noreferrer">
          <ExternalLink size={24} />
          <strong>{t(language, 'AI Hallucination Detector')}</strong>
          <span>{t(language, 'Opens GPTZero in a new tab')}</span>
        </a>
      </div>
    </section>
  );
}

function ConstructiveTool({ language, provider, onError }: { language: Language; provider?: ProviderConfig; onError: (message: string) => void }) {
  const [input, setInput] = useState('');
  const [issues, setIssues] = useState<ConstructiveIssue[]>([]);
  const [open, setOpen] = useState('');
  const [loading, setLoading] = useState(false);
  async function analyze() {
    if (!provider || !usableProvider(provider)) return onError(t(language, 'Configure an enabled provider in Settings before AI-backed actions.'));
    setLoading(true);
    try {
      setIssues(await analyzeConstructive(input, provider, language));
    } catch (error) {
      onError(error instanceof Error ? error.message : safetyError);
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="screen">
      <Header title={t(language, 'Constructive Analysis')} icon={<Brain />} />
      <textarea className="large-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder={t(language, 'Paste constructive speech')} />
      <button className="primary-action" disabled={loading || !input.trim()} onClick={analyze} type="button"><Brain size={20} />{loading ? t(language, 'AI is generating') : t(language, 'Analyze')}</button>
      <div className="panel">
        <h2>{t(language, 'Detected claims')}</h2>
        {!issues.length && <div className="empty-state">{t(language, 'No analysis yet.')}</div>}
        {issues.map((issue) => (
          <article key={issue.id} className="issue-card">
            <button type="button" onClick={() => setOpen(open === issue.id ? '' : issue.id)}>
              <strong>{issue.claim}</strong>
              <span>{issue.issueType} · {issue.severity}</span>
            </button>
            {open === issue.id && (
              <div>
                <p>{issue.whyChallengeable}</p>
                {issue.rebuttalPoints.map((point) => <em key={point}>{point}</em>)}
                <small className="disclaimer">{aiDisclaimer}</small>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function FallacyTool({ language, provider, onError }: { language: Language; provider?: ProviderConfig; onError: (message: string) => void }) {
  const [input, setInput] = useState('');
  const [findings, setFindings] = useState<FallacyFinding[] | null>(null);
  const [loading, setLoading] = useState(false);
  async function analyze() {
    if (!provider || !usableProvider(provider)) return onError(t(language, 'Configure an enabled provider in Settings before AI-backed actions.'));
    setLoading(true);
    try {
      setFindings(await detectFallacies(input, provider, language));
    } catch (error) {
      onError(error instanceof Error ? error.message : safetyError);
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="screen">
      <Header title={t(language, 'Fallacy Detector')} icon={<AlertTriangle />} />
      <textarea className="large-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder={t(language, 'Paste text')} />
      <button className="primary-action" disabled={loading || !input.trim()} onClick={analyze} type="button"><AlertTriangle size={20} />{loading ? t(language, 'AI is generating') : t(language, 'Analyze')}</button>
      <div className="panel">
        {findings === null && <div className="empty-state">{t(language, 'No analysis yet.')}</div>}
        {findings?.length === 0 && <div className="empty-state">{t(language, 'No logical fallacies were detected')}</div>}
        {findings?.map((finding) => (
          <article key={finding.id} className="review-card">
            <strong>{finding.title} · {finding.severity}</strong>
            <p>{finding.explanation}</p>
            <em>{finding.fix}</em>
            <small className="disclaimer">{aiDisclaimer}</small>
          </article>
        ))}
      </div>
    </section>
  );
}

function RebuttalTool({
  language,
  topics,
  provider,
  attempts,
  onSave,
  onError,
}: {
  language: Language;
  topics: DebateTopic[];
  provider?: ProviderConfig;
  attempts: RebuttalAttempt[];
  onSave: (attempt: RebuttalAttempt) => void;
  onError: (message: string) => void;
}) {
  const [topicId, setTopicId] = useState(topics[0]?.id ?? '');
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [score, setScore] = useState<{ score?: number; feedback?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const topic = topics.find((item) => item.id === topicId) ?? topics[0];
  async function generate() {
    if (!provider || !usableProvider(provider)) return onError(t(language, 'Configure an enabled provider in Settings before AI-backed actions.'));
    setLoading(true);
    try {
      setPrompt(await generateRebuttalPrompt(topic, provider, language));
      setScore(null);
    } catch (error) {
      onError(error instanceof Error ? error.message : safetyError);
    } finally {
      setLoading(false);
    }
  }
  async function submit() {
    if (!provider || !usableProvider(provider)) return onError(t(language, 'Configure an enabled provider in Settings before AI-backed actions.'));
    setLoading(true);
    try {
      const result = await scoreRebuttal(topic, prompt, response, provider, language);
      setScore(result);
      onSave({ id: crypto.randomUUID(), topic, prompt, response, score: result.score, feedback: result.feedback, createdAt: new Date().toISOString() });
    } catch (error) {
      onError(error instanceof Error ? error.message : safetyError);
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="screen">
      <Header title={t(language, 'Rebuttal Trainer')} icon={<Clock />} />
      <div className="panel">
        <p>{t(language, 'Choose a topic, generate an opposing argument, then answer under time pressure.')}</p>
        <select value={topicId} onChange={(event) => setTopicId(event.target.value)}>
          {topics.map((item) => <option key={item.id} value={item.id}>{topicTitle(language, item)}</option>)}
        </select>
        <button className="primary-action small" type="button" disabled={loading} onClick={generate}><Bot size={18} />{t(language, 'Generate argument')}</button>
      </div>
      {prompt && <div className="panel"><h2>{t(language, 'Argument to resist')}</h2><p>{prompt}</p><small className="disclaimer">{aiDisclaimer}</small></div>}
      {prompt && <textarea className="large-input" value={response} onChange={(event) => setResponse(event.target.value)} placeholder={t(language, 'Speak or type your argument')} />}
      {prompt && <button className="primary-action" disabled={loading || !response.trim()} type="button" onClick={submit}><Trophy size={20} />{t(language, 'Submit rebuttal')}</button>}
      {score && <div className="panel"><h2>{t(language, 'Feedback')} {score.score ?? ''}</h2><p>{score.feedback}</p><small className="disclaimer">{aiDisclaimer}</small></div>}
      {attempts.length > 0 && <div className="panel"><h2>{t(language, 'History')}</h2>{attempts.slice(0, 3).map((attempt) => <p key={attempt.id}>{topicTitle(language, attempt.topic)} · {attempt.score ?? 'N/A'}</p>)}</div>}
    </section>
  );
}

function SettingsView({
  language,
  theme,
  providers,
  onLanguage,
  onTheme,
  onProviders,
  onError,
}: {
  language: Language;
  theme: ThemeName;
  providers: ProviderConfig[];
  onLanguage: (language: Language) => void;
  onTheme: (theme: ThemeName) => void;
  onProviders: (providers: ProviderConfig[]) => void;
  onError: (message: string) => void;
}) {
  const [localProviders, setLocalProviders] = useState(providers.length ? providers : defaultProviders());
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});
  const [testing, setTesting] = useState('');
  const [status, setStatus] = useState('');

  function updateProvider(next: ProviderConfig) {
    setLocalProviders((current) => current.map((item) => (item.id === next.id ? next : item)));
  }

  async function test(config: ProviderConfig) {
    setTesting(config.id);
    setStatus('');
    try {
      await testProvider(config, language);
      setStatus(`${providerLabel(config.id)}: ${t(language, 'Connection works')}`);
    } catch (error) {
      onError(error instanceof Error ? error.message : t(language, 'Connection failed'));
    } finally {
      setTesting('');
    }
  }

  return (
    <section className="screen">
      <Header title={t(language, 'Settings')} icon={<Settings />} />
      <ControlGroup label={t(language, 'Language')}>
        <Segment selected={language === 'en'} onClick={() => onLanguage('en')}>English</Segment>
        <Segment selected={language === 'zh'} onClick={() => onLanguage('zh')}>中文</Segment>
      </ControlGroup>
      <ControlGroup label={t(language, 'Theme')}>
        <Segment selected={theme === 'dark'} onClick={() => onTheme('dark')}><Moon size={16} />{t(language, 'Dark Graphite')}</Segment>
        <Segment selected={theme === 'light'} onClick={() => onTheme('light')}><Sparkles size={16} />{t(language, 'Pink White')}</Segment>
      </ControlGroup>
      <div className="provider-list">
        <h2>{t(language, 'Providers')}</h2>
        {localProviders.map((provider) => (
          <article key={provider.id} className="provider-card">
            <header>
              <strong>{providerLabel(provider.id)}</strong>
              <label className="toggle"><input type="checkbox" checked={provider.enabled} onChange={(event) => updateProvider({ ...provider, enabled: event.target.checked })} />{t(language, 'Enabled')}</label>
            </header>
            <label>{t(language, 'Model')}<select value={provider.model} onChange={(event) => updateProvider({ ...provider, model: event.target.value })}>{providerMeta[provider.id].models.map((model) => <option key={model}>{model}</option>)}</select></label>
            {provider.model === 'Other' && <label>{t(language, 'Custom model')}<input value={provider.customModel} onChange={(event) => updateProvider({ ...provider, customModel: event.target.value })} /></label>}
            <label>{t(language, 'Base URL')}<input value={provider.baseUrl} onChange={(event) => updateProvider({ ...provider, baseUrl: event.target.value })} /></label>
            <label>{t(language, 'API key')}<span className="secret-field"><input type={visibleKeys[provider.id] ? 'text' : 'password'} value={provider.apiKey} onChange={(event) => updateProvider({ ...provider, apiKey: event.target.value.trim() })} /><button type="button" onClick={() => setVisibleKeys({ ...visibleKeys, [provider.id]: !visibleKeys[provider.id] })}>{visibleKeys[provider.id] ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></label>
            <button className="secondary-action" type="button" disabled={testing === provider.id} onClick={() => test(provider)}><ShieldCheck size={17} />{t(language, 'Test Connection')}</button>
          </article>
        ))}
      </div>
      {status && <div className="success-line"><Check size={16} />{status}</div>}
      <button className="primary-action" type="button" onClick={() => { onProviders(localProviders); setStatus(t(language, 'Saved')); }}><Save size={20} />{t(language, 'Save Configuration')}</button>
    </section>
  );
}

function Header({ title, icon }: { title: string; icon: React.ReactNode }) {
  return <header className="screen-header"><span>{icon}</span><h1>{title}</h1></header>;
}

function ControlGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="control-group"><span>{label}</span><div>{children}</div></div>;
}

function Segment({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button className={selected ? 'segment selected' : 'segment'} type="button" onClick={onClick}>{children}</button>;
}

export default App;
