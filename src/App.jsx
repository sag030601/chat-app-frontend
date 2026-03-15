import React from "react";
// import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Routes, Route } from "react-router-dom";
// import Login from "./components/Login";
// import "./App.css";
import Login from "./components/Login";
import Home from "./components/Home";
import MessagePanel from "./components/MessagePanel";
import User from "./components/User";
import MainLayout from "./pages/mainLayout";
import ProtectedRoute from "./components/protectedRoutes";

function App() {
  return (
    // <BrowserRouter>
    <Routes>
      <Route path="/" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/auth" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="users" element={<User />} />
          <Route path="messages" element={<MessagePanel />} />
        </Route>
      </Route>
    </Routes>
    // </BrowserRouter>
  );
}

export default App;
