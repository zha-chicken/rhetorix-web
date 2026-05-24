import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = Number(process.env.PORT || 8788);
const host = process.env.HOST || '127.0.0.1';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'rhetorix-web' });
});

app.post('/api/ai', async (req, res) => {
  try {
    const { provider, system, messages, json } = req.body || {};
    validateProvider(provider);
    const content = await callProvider(provider, system, messages, json);
    res.json({ content });
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'AI request failed' });
  }
});

app.post('/api/moderate', async (req, res) => {
  try {
    const { provider, text, language } = req.body || {};
    validateProvider(provider);
    if (!String(text || '').trim()) return res.json({ safe: true });
    const safe = await moderate(provider, String(text), language === 'zh' ? 'zh' : 'en');
    res.json({ safe, error: safe ? undefined : '内容安全检测服务异常，请稍后重试' });
  } catch {
    res.status(400).json({ safe: false, error: '内容安全检测服务异常，请稍后重试' });
  }
});

app.use(express.static(path.join(root, 'dist')));

app.get(/.*/, (_req, res) => {
  res.sendFile(path.join(root, 'dist', 'index.html'));
});

app.listen(port, host, () => {
  console.log(`Rhetorix web listening on http://${host}:${port}`);
});

function validateProvider(provider) {
  if (!provider || !provider.id || !provider.model) throw new Error('Provider setup required');
  if (provider.id !== 'ollama' && !String(provider.apiKey || '').trim()) {
    throw new Error('Provider API key is required');
  }
}

async function moderate(provider, text, language) {
  if (provider.id === 'openai') {
    try {
      const response = await fetch(withPath(provider.baseUrl, '/v1/moderations'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${provider.apiKey}`,
        },
        body: JSON.stringify({ model: 'omni-moderation-latest', input: text }),
      });
      if (response.ok) {
        const json = await response.json();
        return json.results?.every((result) => result.flagged === false) === true;
      }
    } catch {
      // Fall through to classifier prompt.
    }
  }
  const result = await callProvider(
    provider,
    [
      'You are a fail-closed content safety classifier for Rhetorix.',
      'Classify hate speech, political-sensitive content, dangerous item instructions, and sexual content.',
      'Return only {"safe":true} or {"safe":false}.',
    ].join('\n'),
    [{ role: 'user', content: `Language: ${language}\nText:\n${text}` }],
    true,
  );
  try {
    const parsed = JSON.parse(result.replace(/^```json\s*/i, '').replace(/```$/i, '').trim());
    return parsed.safe === true;
  } catch {
    return false;
  }
}

async function callProvider(provider, system, messages, jsonMode) {
  switch (provider.id) {
    case 'anthropic':
      return callAnthropic(provider, system, messages);
    case 'gemini':
      return callGemini(provider, system, messages);
    case 'openai':
    case 'deepseek':
    case 'groq':
    case 'ollama':
      return callOpenAICompatible(provider, system, messages, jsonMode);
    default:
      throw new Error('Unsupported provider');
  }
}

async function callOpenAICompatible(provider, system, messages, jsonMode) {
  const headers = { 'Content-Type': 'application/json' };
  if (provider.id !== 'ollama') headers.Authorization = `Bearer ${provider.apiKey}`;
  const response = await fetch(withPath(provider.baseUrl, '/v1/chat/completions'), {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: provider.model,
      messages: [{ role: 'system', content: system }, ...(messages || [])],
      temperature: 0.55,
      response_format: jsonMode ? { type: 'json_object' } : undefined,
    }),
  });
  const json = await parseResponse(response);
  const content = json.choices?.[0]?.message?.content;
  if (!content) throw new Error('Provider returned no content');
  return content;
}

async function callAnthropic(provider, system, messages) {
  const response = await fetch(withPath(provider.baseUrl, '/v1/messages'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': provider.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: provider.model,
      system,
      max_tokens: 1200,
      messages: (messages || []).filter((message) => message.role !== 'system'),
    }),
  });
  const json = await parseResponse(response);
  const content = json.content?.map((part) => part.text || '').join('').trim();
  if (!content) throw new Error('Provider returned no content');
  return content;
}

async function callGemini(provider, system, messages) {
  const key = encodeURIComponent(provider.apiKey);
  const response = await fetch(`${withPath(provider.baseUrl, `/v1beta/models/${provider.model}:generateContent`)}?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: (messages || []).map((message) => message.content).join('\n\n') }] }],
    }),
  });
  const json = await parseResponse(response);
  const content = json.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
  if (!content) throw new Error('Provider returned no content');
  return content;
}

async function parseResponse(response) {
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = json.error?.message || json.message || `Provider request failed: ${response.status}`;
    throw new Error(message);
  }
  return json;
}

function withPath(baseUrl, suffix) {
  const trimmed = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (suffix.startsWith('/v1') && trimmed.endsWith('/v1')) return `${trimmed}${suffix.slice(3)}`;
  return `${trimmed}${suffix}`;
}
