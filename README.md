# 🤖 AI-Powered Kanban Board (v1.2)

> 사용자의 계획을 듣고 스스로 작업을 설계하는 지능형 워크스페이스입니다.

본 프로젝트는 Next.js와 AI 기술을 결합하여, 단순한 작업 관리를 넘어 **AI가 작업의 구조를 설계하고 자동으로 보드에 반영**하는 개인용 생산성 도구입니다.

---

## 🚀 주요 기능 (Current v1.2)

### 1. 지능형 AI 플래너 (AI Planner)
- **멀티 엔진 지원:** OpenAI (GPT-4o), Google Gemini, Local Ollama 연동 가능.
- **자연어 태스크 추출:** 채팅창에 계획을 말하면 AI가 [제목, 설명, 태그, 추천 컬럼]을 자동 생성.
- **지능형 자동 등록:** "1번 등록해줘" 혹은 "다 등록해줘"라는 명령어로 AI가 보드를 직접 조작.
- **실시간 상태 동기화:** 채팅창의 제안 카드와 실제 보드의 등록 상태가 실시간으로 연동.

### 2. 멀티 워크스페이스 (Multi-Workspace)
- **독립된 보드 관리:** 공부, 프로젝트, 개인 업무 등 주제별로 독립된 칸반 보드 운영 가능.
- **개별 채팅 히스토리:** 각 보드마다 고유한 AI 대화 맥락 유지.

### 3. 드래그 앤 드롭 & UX (Advanced UX)
- **유연한 레이아웃:** `@dnd-kit` 기반의 매끄러운 컬럼 및 태스크 이동.
- **실수 방지 Undo:** 컬럼 삭제 시 5초 동안 하단 스낵바를 통해 즉시 복구(Undo) 가능.
- **LocalStorage 영속성:** 모든 데이터는 사용자의 브라우저에 안전하게 저장되며 서버로 전송되지 않음.

### 4. 개발자 경험 (DX)
- **Gitflow 자동화:** "git에 푸쉬해줘" 명령으로 브랜치 관리부터 푸쉬까지 자동 처리하는 전용 스킬 포함.
- **Vercel 최적화:** 배포 즉시 사용 가능한 프로젝트 구조 및 설정 완료.

---

## 🛠 기술 스택
- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **State Management:** Zustand (with Persistence)
- **Styling:** Tailwind CSS
- **D&D:** @dnd-kit
- **Icons:** Lucide React

---

## 📅 로드맵 (Future Roadmap)

### Phase 1: 클라우드 동기화 (Data Sovereignty)
- [ ] **Supabase/Firebase 연동:** 계정 연동을 통한 기기 간 실시간 데이터 동기화.
- [ ] **보드 공유 기능:** 읽기 전용 혹은 편집 가능 권한으로 타인에게 보드 공유.

### Phase 2: 태스크 관리 고도화 (Deep Management)
- [ ] **상세 모달창 도입:** 태스크 클릭 시 마크다운 에디터 및 체크리스트 추가.
- [ ] **마감 기한 설정:** 작업별 캘린더 연동 및 마감 기한 시각화.

### Phase 3: AI 콘텐츠 생성 (Smart Assistant)
- [ ] **작성 자동화:** AI가 태스크 상세 모달 내에서 코드 초안이나 문서 개요를 직접 작성.
- [ ] **우선순위 추천:** AI가 현재 보드의 모든 작업을 분석하여 오늘의 우선순위 제안.

---

## ⚙️ 시작하기 (Local Setup)

1. **의존성 설치:**
   ```bash
   npm install
   ```

2. **환경 설정 (Ollama 사용자):**
   CORS 허용을 위해 터미널에 다음 설정 후 Ollama 실행:
   ```bash
   # macOS
   launchctl setenv OLLAMA_ORIGINS "*"
   ```

3. **개발 서버 실행:**
   ```bash
   npm run dev
   ```

4. **접속:** `http://localhost:3000` 접속 후 우측 상단 ⚙️ 아이콘에서 AI API Key 설정.

---

## 📝 라이선스
MIT License. 본 프로젝트는 개인용으로 자유롭게 수정 및 배포가 가능합니다.
