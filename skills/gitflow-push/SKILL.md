# Gitflow Push Skill

Gitflow 전략에 따라 변경 사항을 feature 브랜치에 커밋하고, develop 브랜치로 병합하여 최종적으로 푸쉬하는 자동화 스킬입니다.

## Triggers
- "git에 푸쉬해줘"
- "gitflow 전략으로 푸쉬해"
- "작업한 거 올리자"

## Instructions

사용자가 위와 같은 요청을 하면 다음 단계를 순차적으로 실행합니다.

### 1. 정보 수집 (Information Gathering)
- `git status`를 통해 변경 사항이 있는지 먼저 확인합니다.
- 사용자에게 다음 두 가지 정보를 묻습니다:
  1. **기능 이름 (Feature Name):** 브랜치 생성에 사용됩니다 (예: `ai-sidebar`).
  2. **커밋 메시지 (Commit Message):** 변경 사항 기록에 사용됩니다.

### 2. 브랜치 준비 (Branch Preparation)
- 현재 브랜치가 `develop`인지 확인합니다. 만약 `develop` 브랜치가 없다면 `main`에서 새로 생성합니다.
- `git checkout -b feature/<feature-name>` 명령어로 새로운 기능 브랜치를 생성하고 이동합니다.

### 3. 커밋 및 기능 브랜치 푸쉬 (Commit & Feature Push)
- `git add .` 명령어로 모든 변경 사항을 스테이징합니다.
- `git commit -m "<commit-message>"` 명령어로 커밋을 기록합니다.
- `git push -u origin feature/<feature-name>` 명령어로 기능 브랜치를 원격 저장소에 업로드합니다.

### 4. 병합 및 최종 푸쉬 (Merge & Final Push)
- `git checkout develop` 명령어로 `develop` 브랜치로 돌아옵니다.
- `git merge feature/<feature-name>` 명령어로 작업한 기능을 `develop`에 반영합니다.
- `git push origin develop` 명령어로 최종 결과물을 원격의 `develop` 브랜치에 푸쉬합니다.

### 5. 마무리 (Cleanup)
- 작업이 성공적으로 완료되었음을 알립니다.
- 작업이 끝난 `feature/<feature-name>` 브랜치를 로컬 및 원격에서 자동으로 삭제하여 저장소를 청결하게 유지합니다.
  - `git branch -d feature/<feature-name>`
  - `git push origin --delete feature/<feature-name>`

## Guidelines
- 모든 단계에서 오류가 발생하면 즉시 중단하고 사용자에게 오류 메시지를 보여줍니다.
- 원격 저장소(origin)가 설정되어 있지 않은 경우 사용자에게 확인을 요청합니다.
- `main` 브랜치에 직접 푸쉬하는 상황을 방지하고 항상 `develop`을 거치도록 유도합니다.
- **자동화:** 사용자의 번거로움을 줄이기 위해 병합 후 기능 브랜치 삭제는 기본적으로 자동 실행합니다.
