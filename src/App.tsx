import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import TrocarSenha from './components/TrocarSenha';
import PortalAluno from './pages/PortalAluno'; // Importe seu portal
//import PortalAluno from './pages/Dashboard'; // Importe seu portal


// Import do Bootstrap para garantir o visual
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/trocar-senha" element={<TrocarSenha />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/portal-aluno" element={<PortalAluno />} /> {/* ADICIONE ISSO */}
        
        {/* Se o usuário tentar acessar qualquer coisa que não existe, volta ao login */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;