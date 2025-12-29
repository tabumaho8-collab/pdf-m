// src/features/company/company.routes.jsx (新規作成)

import { Routes, Route } from "react-router-dom";
import CompanyPage from "./CompanyPage";

export default function CompanyRoutes() {
  return (
    <Routes>
      {/* "/company" というURLにアクセスされたら、CompanyPageを表示する */}
      <Route index element={<CompanyPage />} />
      
      {/* 
        将来、"/company/new" や "/company/:id" のようなURLが増えたら、
        ここに <Route path="new" ... /> のように追加していくだけで済む
      */}
    </Routes>
  );
}