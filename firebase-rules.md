# Firebase Firestore 보안 규칙 설정

Firebase 할일 앱이 정상적으로 작동하려면 Firebase 콘솔에서 Firestore 보안 규칙을 설정해야 합니다.

## 설정 방법

1. [Firebase 콘솔](https://console.firebase.google.com/)에 접속
2. 프로젝트 "padodata" 선택
3. 왼쪽 메뉴에서 "Firestore Database" 클릭
4. "규칙" 탭 클릭
5. 아래 규칙을 복사하여 붙여넣기:

## 🔥 Firebase 할일 앱용 규칙 (권장)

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

## 🔒 보안 강화 규칙 (선택사항)

더 안전한 규칙을 원한다면:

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

## 📋 사용 방법

1. **Firebase 콘솔 설정**:
   - Firestore Database 활성화
   - 위의 보안 규칙 적용

2. **앱 실행**:
   - `firebase-todo.html` 파일을 브라우저에서 열기
   - 할일 추가, 수정, 삭제 테스트

3. **실시간 동기화**:
   - 여러 브라우저에서 동시에 열어서 실시간 동기화 확인
   - 할일을 추가하면 다른 브라우저에서도 즉시 반영

## ⚠️ 주의사항

- 첫 번째 규칙은 개발/테스트용으로 모든 사용자가 접근 가능합니다
- 두 번째 규칙은 인증된 사용자만 접근 가능합니다
- 프로덕션 환경에서는 더 엄격한 규칙을 권장합니다
- `serverTimestamp()` 사용으로 정확한 시간 기록
