import Comprador from './pages/painel/Comprador';
import Painel from './pages/painel/Painel';
import Conta from './pages/painel/Conta';
import Vendedor from './pages/catalogo/Vendedor';
import './App.css';
import Catalogo from './pages/catalogo/Catalogo';
import DetalhePublico from './pages/catalogo/DetalhePublico';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SessaoProvider } from './hooks/useSessao';
import Login from './pages/login/Login';
import Register from './pages/Register/Register';
import Recover from './pages/recover/Recover';
import Reset from './pages/reset/Reset';

import FormConta from './components/FormConta';
import RotaPrivadaLayout from './components/layout/RotaPrivadaLayout';

export default function App() {
  return (
    <div className="App">
      <SessaoProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Catalogo />} />
            <Route path="/leiloes" element={<Catalogo />} />
            <Route path="/leiloes/:id" element={<DetalhePublico />} />
            <Route path="/vendedores/:id" element={<Vendedor />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/recover" element={<Recover />} />
            <Route path="/reset" element={<Reset />} />
            <Route element={<RotaPrivadaLayout />}>
              <Route path="/comprador" element={<Comprador />} />
              <Route path="/comprador/ganhos" element={<Comprador ganhos />} />
              <Route path="/painel" element={<Navigate to="/painel/leiloes" replace />} />
              <Route path="/painel/:tipo" element={<Painel />} />
              <Route path="/conta" element={<Conta />} />
              <Route path="/categorias" element={<Navigate to="/painel/categorias" replace />} />
              <Route path="/senha" element={<FormConta acao="senha" />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </SessaoProvider>
    </div>
  );
}
