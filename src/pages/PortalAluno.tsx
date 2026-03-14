import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, BookOpen, GraduationCap, Calendar, User, Bell, X, ClipboardList, Menu } from 'lucide-react';
import Swal from 'sweetalert2';
import api from '../services/api';
import AvisosAluno from '../components/AvisosAluno';

const PortalAluno: React.FC = () => {
    const navigate = useNavigate();
    const userName = localStorage.getItem('user_name');
    const alunoId = localStorage.getItem('user_id');
    
    const [notas, setNotas] = useState<any[]>([]);
    const [atividades, setAtividades] = useState<any[]>([]); 
    const [eventos, setEventos] = useState<any[]>([]);
    const [mostrandoBoletim, setMostrandoBoletim] = useState(false);
    const [mostrandoDisciplinas, setMostrandoDisciplinas] = useState(false);
    const [mostrandoCalendario, setMostrandoCalendario] = useState(false);
    const [loading, setLoading] = useState(false);

    // Novos estados
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [modalPerfilOpen, setModalPerfilOpen] = useState(false);
    const [alunoData, setAlunoData] = useState({ 
        id: alunoId, 
        nome: userName, 
        email: '', 
        telefone: '', 
        senha: '', 
        matricula: '2026001', 
        turma: '3º Ano A' 
    });

    useEffect(() => {
        if (alunoId) {
            carregarDadosIniciais();
        }
    }, [alunoId]);

    const carregarDadosIniciais = async () => {
        setLoading(true);
        try {
            const [resAtiv, resTurmas, resNotas, resEventos] = await Promise.all([
                api.get('/Atividades'),
                api.get('/Turmas'),
                api.get(`/Notas/aluno/${alunoId}`),
                api.get('/Calendario')
            ]);

            const turmaDoAluno = resTurmas.data.find((t: any) => t.alunosIds.includes(Number(alunoId)));
            
            if (turmaDoAluno) {
                const atividadesFiltradas = (resAtiv.data || []).filter((a: any) => a.turmaId === turmaDoAluno.id);
                setAtividades(atividadesFiltradas);
                const eventosFiltrados = (resEventos.data || []).filter((e: any) => !e.turmaId || e.turmaId === turmaDoAluno.id);
                setEventos(eventosFiltrados);
            } else {
                setAtividades([]);
                setEventos(resEventos.data || []);
            }

            setNotas(resNotas.data || []);
        } catch (error) {
            console.error("Erro ao carregar dados:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        Swal.fire({
            title: 'Sair do sistema?',
            text: 'Você será desconectado da sua sessão.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Sair'
        }).then((result) => {
            if (result.isConfirmed) {
                localStorage.clear();
                navigate('/');
            }
        });
    };

    const handleSalvarPerfil = async () => {
        // Validação básica de segurança antes de tentar enviar
        if (!alunoData.senha) {
            return Swal.fire({
                icon: 'warning',
                title: 'Atenção',
                text: 'Digite uma nova senha para realizar a alteração.',
                confirmButtonColor: '#1a365d',
                target: 'body',
                didOpen: () => {
                    const container = document.querySelector('.swal2-container');
                    if (container) (container as HTMLElement).style.zIndex = '3000';
                }
            });
        }

        const result = await Swal.fire({
            title: 'Alterar senha?',
            text: "Deseja realmente atualizar sua senha de acesso?",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#1a365d',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sim, alterar!',
            target: 'body',
            didOpen: () => {
                const container = document.querySelector('.swal2-container');
                if (container) (container as HTMLElement).style.zIndex = '3000';
            }
        });

        if (result.isConfirmed) {
            try {
                // FOCO TOTAL NA SENHA PARA TESTE
                await api.post('/Auth/atualizar-senha-inicial', {
                    login: localStorage.getItem('user_name'),
                    novaSenha: alunoData.senha
                });
                
                await Swal.fire({
                    icon: 'success',
                    title: 'Sucesso!',
                    text: 'Sua senha foi atualizada com sucesso.',
                    confirmButtonColor: '#1a365d',
                    target: 'body',
                    didOpen: () => {
                        const container = document.querySelector('.swal2-container');
                        if (container) (container as HTMLElement).style.zIndex = '3000';
                    }
                });
                
                // Limpa o campo de senha e fecha o modal
                setAlunoData({ ...alunoData, senha: '' });
                setModalPerfilOpen(false);
            } catch (error) {
                console.error("Erro na atualização:", error);
                await Swal.fire({
                    icon: 'error',
                    title: 'Erro na Atualização',
                    text: 'Não foi possível alterar a senha. O servidor retornou um erro.',
                    confirmButtonColor: '#1a365d',
                    target: 'body',
                    didOpen: () => {
                        const container = document.querySelector('.swal2-container');
                        if (container) (container as HTMLElement).style.zIndex = '3000';
                    }
                });
            }
        }
    };

    return (
        <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', fontFamily: "'Segoe UI', sans-serif" }}>
            {/* Sidebar */}
            <div style={{ position: 'fixed', left: sidebarOpen ? '0' : '-250px', top: 0, height: '100%', width: '250px', background: '#1a365d', color: 'white', zIndex: 1050, transition: '0.3s', padding: '20px' }}>
                <div className="d-flex justify-content-end"><button className="btn text-white" onClick={() => setSidebarOpen(false)}><X /></button></div>
                <div className="mt-4 p-3" style={{ cursor: 'pointer' }} onClick={() => { setModalPerfilOpen(true); setSidebarOpen(false); }}>
                    <User size={18} className="me-2" /> Meu Perfil
                </div>
            </div>

            <div style={{ background: 'linear-gradient(135deg, #1a365d 0%, #2a4365 100%)', color: 'white', padding: '2rem' }}>
                <div className="container-fluid d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center">
                        <button className="btn text-white me-3" onClick={() => setSidebarOpen(true)}><Menu /></button>
                        <div>
                            <h2 className="mb-0 fw-bold">Olá, {userName}!</h2>
                            <small style={{ opacity: 0.8 }}>Portal do Aluno - SGE Beija-Flor</small>
                        </div>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                        <button className="btn btn-sm text-white"><Bell size={20} /></button>
                        <button onClick={handleLogout} className="btn btn-outline-light btn-sm"><LogOut size={16} className="me-1" /> Sair</button>
                    </div>
                </div>
            </div>

            <div className="container-fluid mt-4">
                <div className="row mb-4">
                    <div className="col-md-3"><div className="card shadow-sm p-3 border-0"><h6>Frequência</h6><h4 className="text-primary">98%</h4></div></div>
                    <div className="col-md-3"><div className="card shadow-sm p-3 border-0"><h6>Status</h6><h4 className="text-success">Matriculado</h4></div></div>
                </div>

                <div className="row mb-4">
                    <div className="row">
                        <div className="col-12">
                            <AvisosAluno />
                        </div>
                    </div>
                </div>
                <div className="row">
                    {[ 
                        { title: 'Minhas Disciplinas', icon: BookOpen, desc: 'Grade curricular e atividades', action: () => { setMostrandoBoletim(false); setMostrandoDisciplinas(true); setMostrandoCalendario(false); } },
                        { title: 'Calendário Escolar', icon: Calendar, desc: 'Datas de avaliações, feriados e reuniões', action: () => { setMostrandoDisciplinas(false); setMostrandoBoletim(false); setMostrandoCalendario(true); } },
                        { title: 'Boletim Escolar', icon: GraduationCap, desc: 'Acompanhe seu desempenho', action: () => { setMostrandoDisciplinas(false); setMostrandoBoletim(true); setMostrandoCalendario(false); } }
                    ].map((item, index) => (
                        <div className="col-md-4 mb-4" key={index} onClick={item.action} style={{ cursor: item.action ? 'pointer' : 'default' }}>
                            <div className="card border-0 shadow-sm p-4 h-100" 
                                style={{ transition: 'transform 0.2s' }}
                                onMouseOver={(e) => { if(item.action) e.currentTarget.style.transform = 'scale(1.03)' }}
                                onMouseOut={(e) => { if(item.action) e.currentTarget.style.transform = 'scale(1)' }}>
                                <div style={{ backgroundColor: '#eef2f7', width: '50px', height: '50px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} className="mb-3">
                                    <item.icon color="#1a365d" size={24} />
                                </div>
                                <h5 className="fw-bold">{item.title}</h5>
                                <p className="text-muted small mb-0">
                                    {loading ? 'Carregando...' : item.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Modal de Perfil */}
                {modalPerfilOpen && (
                    <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.6)', zIndex: 2000 }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content p-4 border-0 shadow">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h4 className="fw-bold m-0">Segurança da Conta</h4>
                                    <button className="btn btn-sm btn-light" onClick={() => setModalPerfilOpen(false)}><X size={18} /></button>
                                </div>
                                
                                <div className="mb-2">
                                    <label className="fw-bold small">Aluno</label>
                                    <input className="form-control" value={alunoData.nome} disabled />
                                </div>
                                {/* <div className="mb-2">
                                    <label className="fw-bold small">Matrícula</label>
                                    <input className="form-control" value={alunoData.matricula} disabled />
                                </div> */}
                                
                                <div className="p-3 bg-light rounded border mt-3 mb-3">
                                    <h6 className="fw-bold mb-2">Alterar Senha</h6>
                                    <div className="mb-0">
                                        <label className="fw-bold small">Nova Senha</label>
                                        <input 
                                            className="form-control" 
                                            type="password" 
                                            value={alunoData.senha} 
                                            onChange={(e) => setAlunoData({...alunoData, senha: e.target.value})} 
                                            placeholder="Digite a nova senha" 
                                        />
                                        <small className="text-muted">A senha será atualizada imediatamente após salvar.</small>
                                    </div>
                                </div>

                                <div className="text-end mt-2">
                                    <button className="btn btn-light me-2" onClick={() => setModalPerfilOpen(false)}>Cancelar</button>
                                    <button className="btn btn-primary px-4" onClick={handleSalvarPerfil} style={{ backgroundColor: '#1a365d', border: 'none' }}>Atualizar Senha</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                
                {mostrandoCalendario && (
                    <div className="card border-0 shadow-sm mt-4 p-4">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <h4 className="fw-bold m-0"><Calendar className="me-2" /> Calendário Escolar</h4>
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => setMostrandoCalendario(false)}><X /></button>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Data</th>
                                        <th>Evento</th>
                                        <th>Tipo</th>
                                        <th>Detalhes</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {eventos.map((evt: any) => (
                                        <tr key={evt.id}>
                                            <td className="fw-bold">{new Date(evt.dataInicio).toLocaleDateString('pt-BR')}</td>
                                            <td>{evt.titulo}</td>
                                            <td><span className="badge bg-secondary">{evt.tipoEvento}</span></td>
                                            <td className="small text-muted">{evt.descricao}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {mostrandoDisciplinas && (
                    <div className="card border-0 shadow-sm mt-4 p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h4 className="fw-bold m-0"><BookOpen className="me-2" /> Atividades por Disciplina</h4>
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => setMostrandoDisciplinas(false)}><X /></button>
                        </div>
                        <div className="row">
                            {atividades.length > 0 ? (
                                atividades.map((ativ: any, idx: number) => (
                                    <div className="col-md-6 mb-3" key={idx}>
                                        <div className="card border p-3 bg-light">
                                            <h6 className="fw-bold mb-1 text-primary">{ativ.disciplina}</h6>
                                            <div className="d-flex align-items-center gap-2 mt-2 p-2 bg-white rounded border">
                                                <ClipboardList size={16} className="text-warning" />
                                                <div className="small">
                                                    <strong>{ativ.titulo}</strong><br/>
                                                    <em>Entrega: {new Date(ativ.dataEntrega).toLocaleDateString('pt-BR')}</em>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-4 w-100">Nenhuma atividade pendente.</div>
                            )}
                        </div>
                    </div>
                )}

                {mostrandoBoletim && (
                    <div className="card border-0 shadow-sm mt-4 p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h4 className="fw-bold m-0"><GraduationCap className="me-2" /> Meu Boletim</h4>
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => setMostrandoBoletim(false)}><X /></button>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Disciplina</th>
                                        <th className="text-center">1º Bim</th>
                                        <th className="text-center">2º Bim</th>
                                        <th className="text-center">3º Bim</th>
                                        <th className="text-center">4º Bim</th>
                                        <th className="text-center">Média</th>
                                        <th className="text-center">Situação</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {notas.map((n: any) => (
                                        <tr key={n.id}>
                                            <td className="fw-bold">{n.disciplina}</td>
                                            <td className="text-center">{n.bimestre1}</td>
                                            <td className="text-center">{n.bimestre2}</td>
                                            <td className="text-center">{n.bimestre3}</td>
                                            <td className="text-center">{n.bimestre4}</td>
                                            <td className="text-center fw-bold text-primary">{n.mediaFinal}</td>
                                            <td className="text-center">
                                                <span className={`badge ${n.situacao === 'Aprovado' ? 'bg-success' : 'bg-warning'}`}>
                                                    {n.situacao}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PortalAluno;