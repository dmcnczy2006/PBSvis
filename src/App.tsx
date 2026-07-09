import { Routes, Route } from 'react-router';
import Dashboard from './pages/Dashboard';
import ConnectPage from './pages/ConnectPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/connect" element={<ConnectPage />} />
    </Routes>
  );
}
