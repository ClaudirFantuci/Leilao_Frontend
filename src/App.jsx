import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/login/Login';
import Register from './pages/Register/Register';
import Recover from './pages/recover/Recover';
import Reset from './pages/reset/Reset';
import Leiloes from './pages/leiloes/Leiloes';
import FormConta from './components/FormConta';
import RotaPrivadaLayout from './components/layout/RotaPrivadaLayout';

export default function App() {
    return <div className="App"><BrowserRouter><Routes>
        <Route path="/" element={<Navigate to="/leiloes" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/recover" element={<Recover />} />
        <Route path="/reset" element={<Reset />} />
        <Route element={<RotaPrivadaLayout />}>
            <Route path="/leiloes" element={<Leiloes key="carros" />} />
            <Route path="/categorias" element={<Leiloes key="categorias" categoria />} />
            <Route path="/senha" element={<FormConta acao="senha" />} />
        </Route>
    </Routes></BrowserRouter></div>;
}
