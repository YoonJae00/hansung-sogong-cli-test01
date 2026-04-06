import { AISettings, AISuggestion, Column } from '@/types/kanban';

export async function getAISuggestions(
  userMessage: string,
  settings: AISettings,
  columns: Column[]
): Promise<AISuggestion[]> {
  const columnInfo = columns.map(c => `${c.title} (ID: ${c.id})`).join(', ');
  
  const systemPrompt = `너는 칸반 보드 관리 비서야. 사용자의 입력에서 실행 가능한 '작업(Task)'들을 추출해줘. 
보드에는 다음과 같은 컬럼들이 있어: [${columnInfo}].
각 작업에 대해 제목, 요약 설명, 태그 리스트, 그리고 가장 적절한 추천 컬럼 ID를 결정해줘.

응답은 반드시 마크다운 등 다른 텍스트 없이 오직 다음과 같은 순수 JSON 배열 형태여야 해:
[
  {
    "title": "작업 제목",
    "description": "작업에 대한 간단한 설명",
    "tags": ["태그1", "태그2"],
    "recommendedColumnId": "컬럼ID"
  }
]`;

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

function parseAIResponse(text: string): AISuggestion[] {
  try {
    // 1. 마크다운 코드 블록 제거 (```json ... ``` 또는 ``` ... ```)
    const cleanedText = text.replace(/```(?:json)?\s*([\s\S]*?)```/g, '$1').trim();
    const parsed = JSON.parse(cleanedText);

    // 2. 배열인 경우 그대로 반환
    if (Array.isArray(parsed)) {
      return parsed;
    }

    // 3. 객체인 경우 내부에 배열 형태의 필드가 있는지 확인 (예: { "tasks": [...] })
    if (typeof parsed === 'object' && parsed !== null) {
      for (const key in parsed) {
        if (Array.isArray(parsed[key])) {
          return parsed[key];
        }
      }
    }

    return [];
  } catch (e) {
    console.error('JSON Parsing Error:', e, 'Raw Text:', text);
    return [];
  }
}

async function callOpenAI(prompt: string, system: string, apiKey: string): Promise<AISuggestion[]> {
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

async function callGemini(prompt: string, system: string, apiKey: string): Promise<AISuggestion[]> {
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

async function callOllama(prompt: string, system: string, url: string, model: string): Promise<AISuggestion[]> {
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
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Ollama Error: ${response.status} ${errorData.error || response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.response) {
      throw new Error('Ollama로부터 빈 응답을 받았습니다.');
    }

    return parseAIResponse(data.response);
  } catch (error: any) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('Ollama 서버에 연결할 수 없습니다. CORS 설정을 확인해 주세요.');
    }
    throw error;
  }
}