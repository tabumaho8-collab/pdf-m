import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./features/auth/useAuth.js";
import LoginPage from "./features/auth/LoginPage";
import Layout from "./features/layout/Layout.jsx";
import DashboardHome from "./features/dashboard/DashboardHome.jsx";
import MaintenancePage from "./components/MaintenancePage.jsx";
import CompanyRoutes from "./features/company/company.routes.jsx";
import EmployeeRoutes from "./features/employee/employee.routes.jsx";
import TemplatePage from "./features/template/TemplatePage.jsx";
import DocumentInputPage from './features/document/DocumentInputPage';

function ProtectedRoute() {
  const { currentUser } = useAuth();
  console.log('[App.jsx] ProtectedRoute: 判定中...', { currentUser });
  if (!currentUser) {
    console.log('[App.jsx] ProtectedRoute: ユーザー未認証。/loginへリダイレクトします。');
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}

function PublicRoute() {
  const { currentUser } = useAuth();
  console.log('[App.jsx] PublicRoute: 判定中...', { currentUser });
  if (currentUser) {
    console.log('[App.jsx] PublicRoute: ユーザー認証済み。/へリダイレクトします。');
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}

export default function App() {
  console.log('[App.jsx] App: レンダリングします。');
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route index element={<DashboardHome />} />
            
            <Route path="company/*" element={<CompanyRoutes />} />
            <Route path="employee/*" element={<EmployeeRoutes />} />

            <Route path="documents" element={<DocumentInputPage />} />
             <Route path="templates" element={<TemplatePage />} />
          </Route>
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
