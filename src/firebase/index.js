// src/firebase/index.js

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// ▼▼▼ あなたのFirebaseプロジェクトの設定情報に置き換えてください ▼▼▼
const firebaseConfig = {
  apiKey: "AIzaSyDe01rIR1z2ItyjjlcOLZYjlKNvLU4E4MQ",
  authDomain: "pdf-wr.firebaseapp.com",
  projectId: "pdf-wr",
  storageBucket: "pdf-wr.firebasestorage.app",
  messagingSenderId: "375410324333",
  appId: "1:375410324333:web:6f98ed0070bff332fb2064",
  measurementId: "G-7WY6CFMWLQ"
};
// ▲▲▲ あなたのFirebaseプロジェクトの設定情報に置き換えてください ▲▲▲

// Firebaseアプリを初期化
const app = initializeApp(firebaseConfig);

// 各サービスへの参照を取得してエクスポート
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

/**
 * Google認証ポップアップを表示し、認証プロセスを開始します。
 * @returns {Promise<UserCredential>} 認証が成功した場合、ユーザー認証情報を含むPromise。
 */
export const signInWithGoogle = () => {
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
};