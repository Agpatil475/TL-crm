// /frontend/src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import AppLayout from "./components/AppLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import Unauthorized from "./pages/Unauthorized";
import Contacts from "./pages/Contacts";
import CustomProperties from "./pages/CustomProperties";
import Settings from "./pages/settings/Settings";
import Pipeline from "./pages/Pipeline";
import GoogleIntegrationCard from "./pages/GoogleIntegrationCard";
import Reports from "./pages/Reports";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import LeadCallingScreen from "./pages/LeadCallingScreen"; // adjust if not using alias
import LeadDispositionScreen from "./pages/LeadDispositionScreen";

const App = () => {
  const currentUserId = 1;
  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout>
                <Dashboard />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        {/* <Route
          path="/settings"
          element={
            <ProtectedRoute allowedRoles={["ORG_ADMIN"]}>
              <AppLayout>
                <Settings />
              </AppLayout>
            </ProtectedRoute>
          }
        /> */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route
          path="/contacts"
          element={
            <AppLayout>
              <Contacts />
            </AppLayout>
          }
        />
        <Route
          path="/settings"
          element={
            <AppLayout>
              <Settings />
            </AppLayout>
          }
        />
        <Route
          path="/pipeline"
          element={
            <AppLayout>
              <Pipeline />
            </AppLayout>
          }
        />
        <Route
          path="/reports"
          element={
            <AppLayout>
              <Reports />
            </AppLayout>
          }
        />
        <Route
          path="/pipeline/:pipelineName"
          element={
            <AppLayout>
              <Pipeline />
            </AppLayout>
          }
        />
        <Route
          path="/pipeline/all"
          element={
            <AppLayout>
              <Pipeline />
            </AppLayout>
          }
        />
        <Route
          path="/custom-properties"
          element={
            <AppLayout>
              <CustomProperties />
            </AppLayout>
          }
        />
        <Route path="/employeedashboard" element={<EmployeeDashboard />} />
        <Route path="/lead/calling" element={<LeadCallingScreen />} />
        <Route path="/lead/dispose" element={<LeadDispositionScreen />} />
        <Route
          path="/integrations"
          element={
            <AppLayout>
              <GoogleIntegrationCard userId={currentUserId} />
            </AppLayout>
          }
        />
      </Routes>
    </Router>
  );
};

export default App;
