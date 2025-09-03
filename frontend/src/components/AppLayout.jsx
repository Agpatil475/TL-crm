// /frontend/src/components/AppLayout.jsx
import React from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { ToastContainer } from "react-toastify";

const AppLayout = ({ children }) => {
  return (
    <div className="flex h-screen w-full">
      <Sidebar />
      <div className="ml-64 flex flex-col w-full">
        <Header />
        <main className="flex-1 bg-gray-50 overflow-y-auto">{children}</main>
        <ToastContainer />
      </div>
    </div>
  );
};

export default AppLayout;
