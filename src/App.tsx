import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link,
} from 'react-router-dom';
import { AppProviders } from './state.js';
import { AuthGuard, LoadingScreen } from './components/ui.js';

import Login from './pages/Login.js';
import Register from './pages/Register.js';
import Home from './pages/Home.js';
import EditAccount from './pages/EditAccount.js';
import DNIViewer from './pages/DNIViewer.js';
import DNIDigital from './pages/DNIDigital.js';
import DNIDetail from './pages/DNIDetail.js';
import Banned from './pages/Banned.js';
import AuthToken from './pages/AuthToken.js';
import EmailRecovery from './pages/EmailRecovery.js';

export default function App() {
  return (
    <AppProviders>
      <div className="masterContainer">
        <Router>
          <Routes>
            <Route
              path="/register"
              element={
                <AuthGuard>
                  <Register />
                </AuthGuard>
              }
            />
            <Route
              path="/login"
              element={
                <AuthGuard>
                  <Login />
                </AuthGuard>
              }
            />
            <Route path="/auth/:tokenId" element={<AuthToken />} />
            <Route path="/login/resetpassword" element={<EmailRecovery />} />
            <Route
              path="/"
              element={
                <LoadingScreen>
                  <Home />
                </LoadingScreen>
              }
            />
            <Route
              path="/banned"
              element={
                <LoadingScreen>
                  <Banned />
                </LoadingScreen>
              }
            />
            <Route
              path="/editAccount"
              element={
                <LoadingScreen>
                  <EditAccount />
                </LoadingScreen>
              }
            />
            <Route
              path="/misdocumentos"
              element={
                <LoadingScreen>
                  <DNIViewer />
                </LoadingScreen>
              }
            />
            <Route path="/pincode" element={<Navigate to="/dnidigital" replace />} />
            <Route
              path="/dnidigital"
              element={
                <LoadingScreen>
                  <DNIDigital />
                </LoadingScreen>
              }
            />
            <Route
              path="/dnidigital/deactivated"
              element={
                <LoadingScreen>
                  <Navigate to="/dnidigital" replace />
                </LoadingScreen>
              }
            />
            <Route
              path="/dnidetail"
              element={
                <LoadingScreen>
                  <DNIDetail />
                </LoadingScreen>
              }
            />
            <Route
              path="*"
              element={
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
                  <h1 style={{ textAlign: 'center', marginTop: '50px' }}>Not found</h1>
                  <Link to="/">Volver al inicio</Link>
                </div>
              }
            />
          </Routes>
        </Router>
      </div>
    </AppProviders>
  );
}
