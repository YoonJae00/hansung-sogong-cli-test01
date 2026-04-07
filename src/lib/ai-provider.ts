import { AISettings, AISuggestion, Column, ChatMessage, AIAction } from '@/types/kanban';

export interface AIResponse {
  message: string;
  suggestions?: AISuggestion[];
  execute?: AIAction[];
}

export async function getAIResponse(
  userMessage: string,
  settings: AISettings,
  columns: Column[],
  history: ChatMessage[]
): Promise<AIResponse> {
  const columnInfo = columns.map(c => `${c.title} (ID: ${c.id})`).join(', ');
  
  // Get the last suggestions to allow numbered references
  const lastAssistantMsg = [...history].reverse().find(m => m.role === 'assistant' && m.suggestions && m.suggestions.length > 0);
  const lastSuggestionsContext = (lastAssistantMsg && lastAssistantMsg.suggestions)
    ? `최근 제안된 작업 리스트: ${JSON.stringify(lastAssistantMsg.suggestions.map((s, i) => ({ index: i + 1, title: s.title })))}`
    : '';

  const systemPrompt = `너는 칸반 보드 관리 비서야. 사용자의 입력에 따라 작업을 분석하거나 실행 명령을 내려줘.
보드에는 다음과 같은 컬럼들이 있어: [${columnInfo}].

사용자가 새로운 계획을 말하면 작업을 추출해서 'suggestions' 배열에 담아줘.
사용자가 제안된 작업을 등록해달라고 하면(예: "1번 등록해줘", "다 등록해"), 'execute' 배열에 해당 인덱스를 담아줘.

응답은 반드시 마크다운 없이 오직 다음 JSON 구조로만 대답해:
{
  "message": "사용자에게 할 대답",
  "suggestions": [
    { "title": "제목", "description": "설명", "tags": ["태그"], "recommendedColumnId": "컬럼ID" }
  ],
  "execute": [
    { "action": "ADD_TASK", "suggestionIndex": 0 }
  ]
}

${lastSuggestionsContext}`;

  switch (settings.engine) {
    case 'openai':
      return callOpenAI(userMessage, systemPrompt, settings.openaiKey!);
    case 'gemini':
      return callGemini(userMessage, systemPrompt, settings.geminiKey!);
    case 'ollama':
      return callOllama(userMessage, systemPrompt, settings.ollamaUrl!, settings.ollamaModel!);
    default:
      throw new Error('Unsupported AI engine');
  }
}

function parseAIResponse(text: string): AIResponse {
  try {
    const cleanedText = text.replace(/```(?:json)?\s*([\s\S]*?)```/g, '$1').trim();
    const parsed = JSON.parse(cleanedText);

    // If it's just an array, wrap it as suggestions for backward compatibility
    if (Array.isArray(parsed)) {
      return { message: `${parsed.length}개의 작업을 찾았습니다.`, suggestions: parsed };
    }

    return {
      message: parsed.message || '',
      suggestions: parsed.suggestions || [],
      execute: parsed.execute || []
    };
  } catch (e) {
    console.error('JSON Parsing Error:', e, 'Raw Text:', text);
    return { message: "응답을 분석하는 중 오류가 발생했습니다." };
  }
}

async function callOpenAI(prompt: string, system: string, apiKey: string): Promise<AIResponse> {
  if (!apiKey) throw new Error('OpenAI API Key가 설정되지 않았습니다.');
  
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' }
    }),
  });

  const data = await response.json();
  return parseAIResponse(data.choices[0].message.content);
}

async function callGemini(prompt: string, system: string, apiKey: string): Promise<AIResponse> {
  if (!apiKey) throw new Error('Gemini API Key가 설정되지 않았습니다.');

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [{ text: `${system}\n\n사용자 입력: ${prompt}` }]
      }],
      generationConfig: {
        responseMimeType: 'application/json',
      }
    }),
  });

  const data = await response.json();
  const text = data.candidates[0].content.parts[0].text;
  return parseAIResponse(text);
}

async function callOllama(prompt: string, system: string, url: string, model: string): Promise<AIResponse> {
  try {
    const response = await fetch(`${url}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model || 'llama3',
        system: system,
        prompt: prompt,
        stream: false,
        format: 'json'
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama Error: ${response.status}`);
    }

    const data = await response.json();
    return parseAIResponse(data.response);
  } catch (error: unknown) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('Ollama 서버에 연결할 수 없습니다. CORS 설정을 확인해 주세요.');
    }
    throw error;
  }
}