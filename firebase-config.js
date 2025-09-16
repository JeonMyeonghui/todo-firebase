// Firebase 설정
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

// Firebase 프로젝트 설정
const firebaseConfig = {
  apiKey: "AIzaSyDaWtOR5ad50Ky7RkDJ1qbbpYUuVyzrCAg",
  authDomain: "fir-1a922.firebaseapp.com",
  projectId: "fir-1a922",
  storageBucket: "fir-1a922.firebasestorage.app",
  messagingSenderId: "805777700437",
  appId: "1:805777700437:web:e620130815b3900b67c6dc",
  measurementId: "G-0Z93Z0ZJ8Q"
};

try {
  // Firebase 초기화
  const app = initializeApp(firebaseConfig);
  console.log('✅ Firebase 앱 초기화 성공');

  // Firestore 데이터베이스 참조
  const db = getFirestore(app);
  console.log('✅ Firestore 데이터베이스 연결 성공');

  // 전역 변수로 설정
  window.db = db;
  window.firebaseApp = app;
  
  // 연결 상태 확인을 위한 이벤트 발생
  window.dispatchEvent(new CustomEvent('firebaseReady'));
  
} catch (error) {
  console.error('❌ Firebase 초기화 오류:', error);
  window.dispatchEvent(new CustomEvent('firebaseError', { detail: error }));
}
