# 🔥 Firebase 설정 가이드

## 1. Firebase 프로젝트 생성

1. [Firebase 콘솔](https://console.firebase.google.com/)에 접속
2. "프로젝트 만들기" 클릭
3. 프로젝트 이름 입력 (예: "todo-firebase")
4. Google Analytics 설정 (선택사항)
5. 프로젝트 생성 완료

## 2. Firestore 데이터베이스 활성화

1. Firebase 콘솔에서 생성한 프로젝트 선택
2. 왼쪽 메뉴에서 "Firestore Database" 클릭
3. "데이터베이스 만들기" 클릭
4. 보안 규칙 모드 선택:
   - **테스트 모드**: 개발/테스트용 (30일 후 자동으로 거부됨)
   - **프로덕션 모드**: 보안 규칙 설정 필요
5. 위치 선택 (asia-northeast3 권장)

## 3. 웹 앱 등록

1. 프로젝트 개요에서 웹 아이콘(</>) 클릭
2. 앱 닉네임 입력 (예: "todo-app")
3. Firebase Hosting 설정 (선택사항)
4. "앱 등록" 클릭

## 4. Firebase 설정 정보 복사

웹 앱 등록 후 나타나는 설정 정보를 복사하여 `firebase-config.js` 파일에 붙여넣기:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...", // 실제 API 키로 교체
  authDomain: "your-project-id.firebaseapp.com", // 실제 도메인으로 교체
  projectId: "your-project-id", // 실제 프로젝트 ID로 교체
  storageBucket: "your-project-id.appspot.com", // 실제 버킷으로 교체
  messagingSenderId: "123456789", // 실제 Sender ID로 교체
  appId: "1:123456789:web:abcdef..." // 실제 App ID로 교체
};
```

## 5. Firestore 보안 규칙 설정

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

## 6. Firestore 인덱스 설정 (선택사항)

할일 목록을 생성일 기준으로 정렬하기 위해 인덱스가 필요할 수 있습니다:

1. Firebase 콘솔에서 Firestore Database > 인덱스 탭으로 이동
2. "복합 인덱스 만들기" 클릭
3. 컬렉션 ID: `todos`
4. 필드 추가:
   - `createdAt` (내림차순)
5. "인덱스 만들기" 클릭

## 7. 앱 실행 및 테스트

1. `firebase-config.js` 파일에 실제 Firebase 설정 정보 입력
2. `index.html` 파일을 브라우저에서 열기
3. 할일 추가, 수정, 삭제 테스트
4. 브라우저 개발자 도구 콘솔에서 오류 확인

## 8. 실시간 동기화 테스트

1. 여러 브라우저 탭에서 앱 열기
2. 한 탭에서 할일 추가/수정/삭제
3. 다른 탭에서 즉시 반영되는지 확인

## 9. 문제 해결

### 일반적인 오류들:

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

## 8. 실시간 동기화 테스트

1. 여러 브라우저 탭에서 앱 열기
2. 한 탭에서 할일 추가/수정/삭제
3. 다른 탭에서 즉시 반영되는지 확인

## 9. 보안 강화 (선택사항)

프로덕션 환경에서는 더 엄격한 보안 규칙 사용:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /todos/{document} {
      // 인증된 사용자만 접근 가능
      allow read, write: if request.auth != null;
    }
  }
}
```

## 11. 모니터링

Firebase 콘솔에서:
- 사용량 모니터링
- 오류 로그 확인
- 성능 분석
