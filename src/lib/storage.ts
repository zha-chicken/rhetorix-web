import type { DebateSession, DebateTopic, Language, ProviderConfig, RebuttalAttempt, ThemeName } from './types';
import { presetTopics } from '../data/topics';
import { providerMeta } from './constants';

const keys = {
  language: 'rhetorix.language',
  theme: 'rhetorix.theme',
  topics: 'rhetorix.customTopics',
  sessions: 'rhetorix.sessions',
  providers: 'rhetorix.providers',
  rebuttals: 'rhetorix.rebuttals',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function loadLanguage(): Language {
  return readJson<Language>(keys.language, 'en');
}

export function saveLanguage(language: Language) {
  localStorage.setItem(keys.language, JSON.stringify(language));
}

export function loadTheme(): ThemeName {
  return readJson<ThemeName>(keys.theme, 'dark');
}

export function saveTheme(theme: ThemeName) {
  localStorage.setItem(keys.theme, JSON.stringify(theme));
}

export function loadTopics(): DebateTopic[] {
  const custom = readJson<DebateTopic[]>(keys.topics, []);
  return [...presetTopics, ...custom];
}

export function saveCustomTopics(topics: DebateTopic[]) {
  localStorage.setItem(keys.topics, JSON.stringify(topics.filter((topic) => topic.custom)));
}

export function loadSessions(): DebateSession[] {
  return readJson<DebateSession[]>(keys.sessions, []);
}

export function saveSessions(sessions: DebateSession[]) {
  localStorage.setItem(keys.sessions, JSON.stringify(sessions));
}

export function loadRebuttals(): RebuttalAttempt[] {
  return readJson<RebuttalAttempt[]>(keys.rebuttals, []);
}

export function saveRebuttals(attempts: RebuttalAttempt[]) {
  localStorage.setItem(keys.rebuttals, JSON.stringify(attempts));
}

export function defaultProviders(): ProviderConfig[] {
  return Object.entries(providerMeta).map(([id, meta]) => ({
    id: id as ProviderConfig['id'],
    enabled: false,
    apiKey: '',
    model: meta.defaultModel,
    customModel: '',
    baseUrl: meta.baseUrl,
  }));
}

export function loadProviders(): ProviderConfig[] {
  const stored = readJson<ProviderConfig[]>(keys.providers, []);
  const merged = defaultProviders().map((provider) => ({
    ...provider,
    ...stored.find((item) => item.id === provider.id),
  }));
  return merged;
}

export function saveProviders(providers: ProviderConfig[]) {
  localStorage.setItem(keys.providers, JSON.stringify(providers));
}
