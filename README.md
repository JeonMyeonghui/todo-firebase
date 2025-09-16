# 📝 Firebase 할일 관리 앱

Firebase Firestore를 사용한 실시간 할일 관리 웹 애플리케이션입니다. 여러 사용자가 동시에 접속하여 실시간으로 할일을 공유하고 관리할 수 있습니다.

## ✨ 주요 기능

### 🔄 실시간 동기화
- Firebase Firestore 실시간 리스너를 통한 즉시 데이터 동기화
- 여러 브라우저/탭에서 동시 접속 시 실시간 업데이트
- 데이터 변경 시 모든 클라이언트에 즉시 반영

### 📋 할일 관리 기능
- **할일 추가**: 제목, 우선순위(낮음/보통/높음) 설정
- **할일 수정**: 인라인 편집으로 제목 수정
- **할일 삭제**: 개별 삭제 및 완료된 할일 일괄 삭제
- **완료 토글**: 체크박스로 완료 상태 변경
- **할일 복사**: 기존 할일을 복사하여 새 할일 생성

### 🎯 고급 기능
- **전체 토글**: 모든 할일을 한 번에 완료/미완료로 변경
- **실시간 통계**: 총 개수, 완료 개수, 남은 일 개수 표시
- **키보드 단축키**: 
  - `Ctrl + N`: 새 할일 추가 (입력 필드 포커스)
  - `Enter`: 할일 저장
  - `Escape`: 편집 취소
  - `Ctrl + A`: 전체 토글

### 🔒 데이터 검증
- 제목 길이 제한 (100자)
- 빈 제목 입력 방지
- 입력 필드 포커스 관리

## 🛠️ 기술 스택

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend**: Firebase Firestore (NoSQL 데이터베이스)
- **실시간 동기화**: Firebase Firestore 실시간 리스너
- **모듈 시스템**: ES6 모듈 (Firebase v12.2.1)

## 📁 프로젝트 구조

```
todo-firebase/
├── README.md              # 프로젝트 설명서
├── FIREBASE_SETUP.md      # Firebase 설정 가이드
├── index.html             # 메인 HTML 파일
├── style.css              # CSS 스타일시트
├── script.js              # JavaScript 로직
└── firebase-config.js     # Firebase 설정 파일
```

## 🚀 시작하기

### 1. Firebase 프로젝트 설정

1. [Firebase 콘솔](https://console.firebase.google.com/)에 접속
2. "프로젝트 만들기" 클릭하여 새 프로젝트 생성
3. 프로젝트 이름 입력 (예: "todo-firebase")
4. Google Analytics 설정 (선택사항)

### 2. Firestore 데이터베이스 활성화

1. Firebase 콘솔에서 생성한 프로젝트 선택
2. 왼쪽 메뉴에서 "Firestore Database" 클릭
3. "데이터베이스 만들기" 클릭
4. 보안 규칙 모드 선택:
   - **테스트 모드**: 개발/테스트용 (30일 후 자동으로 거부됨)
   - **프로덕션 모드**: 보안 규칙 설정 필요
5. 위치 선택 (asia-northeast3 권장)

### 3. 웹 앱 등록

1. 프로젝트 개요에서 웹 아이콘(</>) 클릭
2. 앱 닉네임 입력 (예: "todo-app")
3. Firebase Hosting 설정 (선택사항)
4. "앱 등록" 클릭

### 4. Firebase 설정 정보 복사

웹 앱 등록 후 나타나는 설정 정보를 복사하여 `firebase-config.js` 파일에 붙여넣기:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};
```

### 5. Firestore 보안 규칙 설정

1. Firebase 콘솔에서 Firestore Database > 규칙 탭으로 이동
2. 다음 규칙을 복사하여 붙여넣기:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // todos 컬렉션에 대한 규칙
    match /todos/{document} {
      // 모든 사용자가 읽기/쓰기 가능 (개발/테스트용)
      allow read, write: if true;
    }
  }
}
```

3. "게시" 버튼 클릭

### 6. 앱 실행

1. `firebase-config.js` 파일에 실제 Firebase 설정 정보 입력
2. `index.html` 파일을 브라우저에서 열기
3. 할일 추가, 수정, 삭제 테스트

## 🗄️ 데이터베이스 구조

### Firestore 컬렉션: `todos`

각 할일 문서는 다음과 같은 구조를 가집니다:

```javascript
{
  title: "할일 제목",                    // string (최대 100자)
  description: "설명",                   // string (선택사항)
  priority: "medium",                    // string ("low", "medium", "high")
  tags: [],                             // array (현재는 빈 배열)
  completed: false,                     // boolean (완료 여부)
  createdAt: Timestamp,                 // Firestore Timestamp (생성 시간)
  updatedAt: Timestamp                  // Firestore Timestamp (수정 시간)
}
```

### 데이터 필드 설명

- **title**: 할일의 제목 (필수, 최대 100자)
- **description**: 할일의 상세 설명 (선택사항)
- **priority**: 우선순위 ("low", "medium", "high")
- **tags**: 태그 배열 (현재는 빈 배열로 저장)
- **completed**: 완료 여부 (boolean)
- **createdAt**: 생성된 시간 (Firestore 서버 타임스탬프)
- **updatedAt**: 마지막 수정 시간 (Firestore 서버 타임스탬프)

## 🔧 개발자 가이드

### 로컬 개발 환경 설정

1. 프로젝트 클론 또는 다운로드
2. Firebase 프로젝트 설정 (위의 "시작하기" 섹션 참조)
3. `firebase-config.js`에 실제 Firebase 설정 정보 입력
4. 로컬 웹 서버 실행 (Live Server, Python HTTP 서버 등)
5. 브라우저에서 `index.html` 열기

### 코드 구조

#### `index.html`
- 메인 HTML 구조
- Firebase SDK 모듈 로드
- UI 컴포넌트 정의

#### `script.js`
- `SimpleTodoApp` 클래스: 메인 애플리케이션 로직
- Firebase Firestore 실시간 리스너 설정
- CRUD 작업 구현
- UI 업데이트 및 이벤트 처리

#### `firebase-config.js`
- Firebase 초기화 설정
- Firestore 데이터베이스 참조
- 전역 변수 설정

#### `style.css`
- 반응형 디자인
- 우선순위별 색상 구분
- 애니메이션 효과

### 주요 메서드

#### `setupRealtimeListener()`
- Firestore 실시간 리스너 설정
- 데이터 변경 시 자동 UI 업데이트

#### `addTodo()`
- 새 할일 추가
- 데이터 검증 및 Firestore 저장

#### `toggleTodo(id)`
- 할일 완료 상태 토글
- Firestore 문서 업데이트

#### `editTodo(id)` / `saveEdit(id, newText)`
- 할일 제목 인라인 편집
- Firestore 문서 업데이트

#### `deleteTodo(id)`
- 개별 할일 삭제
- Firestore 문서 삭제

#### `toggleAllTodos()`
- 모든 할일 일괄 토글
- Firebase Batch 작업 사용

#### `clearCompleted()`
- 완료된 할일 일괄 삭제
- Firebase Batch 작업 사용

## 🧪 테스트

### 실시간 동기화 테스트

1. 여러 브라우저 탭에서 앱 열기
2. 한 탭에서 할일 추가/수정/삭제
3. 다른 탭에서 즉시 반영되는지 확인

### 기능 테스트

1. **할일 추가**: 제목 입력 후 추가 버튼 클릭
2. **할일 수정**: 할일 제목 더블클릭하여 편집
3. **완료 토글**: 체크박스 클릭하여 완료 상태 변경
4. **할일 삭제**: 삭제 버튼 클릭하여 개별 삭제
5. **전체 토글**: "전체 토글" 버튼으로 모든 할일 상태 변경
6. **완료된 것 삭제**: "완료된 것 삭제" 버튼으로 일괄 삭제

## 🚨 문제 해결

### 일반적인 오류들

1. **"Firebase is not defined" 오류**
   - Firebase SDK가 제대로 로드되지 않음
   - 인터넷 연결 확인
   - 브라우저 캐시 삭제

2. **"Permission denied" 오류**
   - Firestore 보안 규칙 확인
   - 프로젝트 ID가 올바른지 확인

3. **"Invalid API key" 오류**
   - `firebase-config.js`의 API 키 확인
   - Firebase 콘솔에서 올바른 설정 복사

4. **CORS 오류**
   - Firebase는 CORS를 자동으로 처리하므로 다른 원인 확인

5. **실시간 동기화가 안 됨**
   - Firestore 보안 규칙 확인
   - 네트워크 연결 상태 확인
   - 브라우저 개발자 도구에서 오류 확인

### 디버깅 팁

1. 브라우저 개발자 도구 콘솔에서 오류 메시지 확인
2. Firebase 콘솔에서 Firestore 데이터 확인
3. 네트워크 탭에서 Firebase API 호출 상태 확인
4. Firestore 보안 규칙 테스트 도구 사용

## 🔒 보안 고려사항

### 개발/테스트 환경
- 현재 설정은 모든 사용자가 읽기/쓰기 가능
- 개발 및 테스트 목적으로만 사용

### 프로덕션 환경
- 더 엄격한 보안 규칙 적용 권장
- 사용자 인증 시스템 추가 고려
- 데이터 접근 권한 세분화

## 📈 성능 최적화

- Firebase Batch 작업으로 다중 업데이트 최적화
- 실시간 리스너로 불필요한 API 호출 제거
- 페이지 언로드 시 리스너 자동 정리
- 데이터 페이징 고려 (대량 데이터 처리 시)

## 🤝 기여하기

1. 프로젝트 포크
2. 기능 브랜치 생성 (`git checkout -b feature/AmazingFeature`)
3. 변경사항 커밋 (`git commit -m 'Add some AmazingFeature'`)
4. 브랜치에 푸시 (`git push origin feature/AmazingFeature`)
5. Pull Request 생성

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 `LICENSE` 파일을 참조하세요.

## 📞 지원

문제가 발생하거나 질문이 있으시면 이슈를 생성해 주세요.

---

**Firebase 할일 관리 앱**으로 효율적인 할일 관리를 시작해보세요! 🚀

