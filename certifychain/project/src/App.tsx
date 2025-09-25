import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Issuer from './pages/Issuer';
import Student from './pages/Student';
import Verifier from './pages/Verifier';
import Chatbot from './components/Chatbot';

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Navbar />
        <main className="pt-20">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/issuer" element={<Issuer />} />
            <Route path="/student" element={<Student />} />
            <Route path="/verifier" element={<Verifier />} />
          </Routes>
        </main>
        <Chatbot />
      </div>
    </AuthProvider>
  );
}

export default App;