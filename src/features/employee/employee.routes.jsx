// src/features/employee/employee.routes.jsx (新規作成)

import { Routes, Route } from "react-router-dom";
import EmployeePage from "./EmployeePage";

export default function EmployeeRoutes() {
  return (
    <Routes>
      <Route index element={<EmployeePage />} />
    </Routes>
  );
}