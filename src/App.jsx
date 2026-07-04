import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import NewBatch from './pages/NewBatch';
import BatchDetail from './pages/BatchDetail';
import TracePage from './pages/TracePage';

function PrivateRoute({ children }) {
  const { farm, loading } = useAuth();
  if (loading) return null;
  return farm ? children : <Navigate to="/login" replace />;
}

function Home() {
  const { farm, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={farm ? '/dashboard' : '/login'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/trace/:batchCode" element={<TracePage />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/batches/new"
            element={
              <PrivateRoute>
                <NewBatch />
              </PrivateRoute>
            }
          />
          <Route
            path="/batches/:batchId"
            element={
              <PrivateRoute>
                <BatchDetail />
              </PrivateRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
