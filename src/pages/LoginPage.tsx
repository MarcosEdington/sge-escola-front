import { AxiosError } from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { BookOpen, Users, FileText, GraduationCap } from 'lucide-react';
import api from '../services/api';

const LoginPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await api.post('/Auth/login', { 
                email: email, 
                senha: senha 
            });

            if (response.data) {
                localStorage.setItem('user_name', response.data.nome);
                localStorage.setItem('user_perfil', response.data.perfil);

                localStorage.setItem('user_id', response.data.id || response.data.id); 
                localStorage.setItem('auth', 'true');
                
                Swal.fire({
                    icon: 'success',
                    title: 'Bem-vindo',
                    text: `Acesso liberado: ${response.data.nome}`,
                    timer: 1500,
                    showConfirmButton: false
                });

                // Lógica de Redirecionamento Inteligente
                if (response.data.primeiroAcesso) {
                    navigate('/trocar-senha');
                } else if (response.data.perfil === 'Aluno') {
                    navigate('/portal-aluno');
                } else {
                    navigate('/dashboard');
                }
            }
        } catch (err: unknown) {
            const error = err as AxiosError<{ message: string }>;
            Swal.fire({
                icon: 'error',
                title: 'Falha no Login',
                text: error.response?.data?.message || 'Erro ao conectar com a API escolar.'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundImage: 'url("https://images.unsplash.com/photo-1509062522246-3755977927d7?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80")',
            backgroundSize: 'cover'
        }}>
            <div className="card-login p-5" style={{
                background: 'rgba(255, 255, 255, 0.95)',
                borderRadius: '20px',
                width: '100%',
                maxWidth: '450px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
            }}>
                <div className="text-center mb-4">
                    <GraduationCap size={60} color="#1a365d" />
                    <h2 className="mt-3 fw-bold" style={{ color: '#1a365d' }}>SGE BEIJA-FLOR</h2>
                    <p className="text-muted">Portal Acadêmico Administrativo</p>
                </div>

                <form onSubmit={handleLogin}>
                    <div className="mb-3">
                        <label className="form-label">E-mail ou Matrícula (RA)</label>
                        <input type="text" className="form-control p-3" 
                            value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="mb-4">
                        <label className="form-label">Senha de Acesso</label>
                        <input type="password" className="form-control p-3" 
                            value={senha} onChange={(e) => setSenha(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn btn-primary w-100 p-3 fw-bold" 
                        style={{ backgroundColor: '#1a365d', border: 'none' }} disabled={loading}>
                        {loading ? 'Validando...' : 'ENTRAR NO SISTEMA'}
                    </button>
                </form>

                <div className="row mt-5 text-center text-muted small">
                    <div className="col"><BookOpen size={18} /><br/>Biblioteca</div>
                    <div className="col"><Users size={18} /><br/>Alunos</div>
                    <div className="col"><FileText size={18} /><br/>Secretaria</div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;