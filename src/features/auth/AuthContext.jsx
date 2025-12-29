import { useState, useEffect, useCallback } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, signInWithGoogle } from "../../firebase";

// ↓↓↓ useAuth.jsからAuthContextをインポートする ↓↓↓
import { AuthContext } from "./useAuth.js";

// このファイルからはAuthProviderコンポーネントだけをエクスポート(export default)します
export default function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const loginWithGoogle = useCallback(async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Googleログインでエラーが発生しました。', error);
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('ログアウトでエラーが発生しました。', error);
    }
  }, []);
  
  const value = { currentUser, loading, loginWithGoogle, logout };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}