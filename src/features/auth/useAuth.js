import { createContext, useContext } from 'react';

// 1. Contextを作成し、ここからエクスポートする
export const AuthContext = createContext();

// 2. useAuthフックを作成し、ここからエクスポートする
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};