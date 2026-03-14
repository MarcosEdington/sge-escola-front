import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Save, ShieldCheck } from 'lucide-react';
import Swal from 'sweetalert2';
import api from '../services/api';

const TrocarSenha: React.FC = () => {
    const [novaSenha, setNovaSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // Pegamos o nome do usuário salvo no login para dar as boas-vindas
    const userName = localStorage.getItem('user_name') || 'Usuário';

    const handleTrocarSenha = async (e: React.FormEvent) => {
        e.preventDefault();

        if (novaSenha !== confirmarSenha) {
            return Swal.fire('Erro', 'As senhas não coincidem!', 'error');
        }

        if (novaSenha.length < 4) {
            return Swal.fire('Atenção', 'A senha deve ter pelo menos 4 caracteres.', 'warning');
        }

        setLoading(true);
        try {
            // Vamos enviar para um novo endpoint que criaremos no C#
            // Enviamos o nome ou email que está no localStorage para identificar o user
            await api.post('/Auth/atualizar-senha-inicial', {
                login: localStorage.getItem('user_name'), // ou use o e-mail se salvou
                novaSenha: novaSenha
            });

            await Swal.fire({
                icon: 'success',
                title: 'Senha Atualizada!',
                text: 'Agora você já pode acessar o portal com sua nova senha.',
                confirmButtonColor: '#1a365d'
            });

            // Após trocar, mandamos para o portal do aluno
            navigate('/portal-aluno');
        } catch (error) {
            Swal.fire('Erro', 'Não foi possível atualizar a senha.', 'error');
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
            backgroundColor: '#f8fafc'
        }}>
            <div className="card p-5 shadow-lg" style={{ borderRadius: '20px', maxWidth: '400px', width: '100%' }}>
                <div className="text-center mb-4">
                    <div className="bg-light d-inline-block p-3 rounded-circle mb-3">
                        <ShieldCheck size={40} color="#1a365d" />
                    </div>
                    <h3 className="fw-bold" style={{ color: '#1a365d' }}>Primeiro Acesso</h3>
                    <p className="text-muted small">Olá <strong>{userName}</strong>, por segurança, altere sua senha inicial para continuar.</p>
                </div>

                <form onSubmit={handleTrocarSenha}>
                    <div className="mb-3">
                        <label className="form-label small fw-bold">Nova Senha</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white"><Lock size={18} /></span>
                            <input 
                                type="password" 
                                className="form-control" 
                                value={novaSenha}
                                onChange={(e) => setNovaSenha(e.target.value)}
                                placeholder="Digite a nova senha"
                                required 
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="form-label small fw-bold">Confirmar Senha</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white"><Lock size={18} /></span>
                            <input 
                                type="password" 
                                className="form-control" 
                                value={confirmarSenha}
                                onChange={(e) => setConfirmarSenha(e.target.value)}
                                placeholder="Repita a senha"
                                required 
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        className="btn btn-primary w-100 p-3 fw-bold"
                        style={{ backgroundColor: '#1a365d', border: 'none' }}
                        disabled={loading}
                    >
                        {loading ? 'Processando...' : 'ATUALIZAR E ENTRAR'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default TrocarSenha;