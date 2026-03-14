import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    LayoutDashboard, Users, LogOut, GraduationCap, 
    AlertCircle, BookOpen, TrendingUp, 
    Calendar, Bell, FileText, CheckCircle, Settings, Clock,DollarSign,ClipboardCheck,ClipboardList
} from 'lucide-react'; // CORREÇÃO: ClipboardList removido daqui
import { escolaService } from '../services/escolaService';
import type { Aluno, Turma } from '../types';
import AlunosList from '../components/AlunosList';
import TurmasList from '../components/TurmasList';
import '../styles/dashboard.scss';
import LancamentoNotas from '../components/LancamentoNotas';
import ProfessoresList from '../components/ProfessoresList';
import ConfiguracoesUnidade from '../components/ConfiguracoesUnidade';
import GestaoGrade from '../components/GestaoGrade';
import FinanceiroLista from "../components/FinanceiroLista";
import ChamadaDigital from '../components/ChamadaDigital';
import GestaoAtividades from '../components/GestaoAtividades';
import GestaoDisciplinas from '../components/GestaoDisciplinas';
import AvisosOficiais from '../components/AvisosOficiais';
import GestaoAvisos from '../components/GestaoAvisos';
import GestaoCalendario from '../components/GestaoCalendario';
import ModalBoletim from '../components/ModalBoletim';
import ModalContatoResponsavel from '../components/ModalContatoResponsavel';


const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('resumo');
    const [alunos, setAlunos] = useState<Aluno[]>([]);
    const [turmas, setTurmas] = useState<Turma[]>([]); // CORREÇÃO: Agora será usado abaixo
    const [loadingData, setLoadingData] = useState(true);
    const [menuConfigAberto, setMenuConfigAberto] = useState(false);
    const [isBoletimModalOpen, setIsBoletimModalOpen] = useState(false);
    const [isContatoModalOpen, setIsContatoModalOpen] = useState(false);

    

    useEffect(() => {
        if (!localStorage.getItem('auth')) { navigate('/'); return; }
        carregarDadosIniciais();
    }, [navigate]);

    const carregarDadosIniciais = async () => {
        try {
            const [resAlunos, resTurmas] = await Promise.all([
                escolaService.getAlunos(),
                escolaService.getTurmas()
            ]);
            setAlunos(resAlunos.data);
            setTurmas(resTurmas.data);
        } catch (error) {
            console.error("Erro ao carregar dados:", error);
        } finally {
            setLoadingData(false);
        }
    };

    const cardStyle = {
        borderRadius: '20px',
        border: '1px solid rgba(0,0,0,0.1)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
    };

    return (
        <div className="dashboard-layout" style={{ display: 'flex', height: '100vh', backgroundColor: '#f4f7f6' }}>
            {/* Sidebar fixa na esquerda */}
<aside className="sidebar shadow-lg d-flex flex-column p-4" style={{ width: '300px', backgroundColor: '#1a365d', minHeight: '100vh' }}>
    <div className="d-flex align-items-center gap-3 mb-5 px-2">
        <div className="bg-white p-2 rounded-3 shadow-sm">
            <GraduationCap size={28} className="text-primary" />
        </div>
        <h2 className="h4 mb-0 fw-bold text-white tracking-tight">SGE Beija-Flor</h2>
    </div>

    <nav className="nav flex-column gap-2">
        <button className={`btn text-start d-flex align-items-center gap-3 p-3 rounded-3 ${activeTab === 'resumo' ? 'bg-primary text-white' : 'text-white-50'}`} onClick={() => setActiveTab('resumo')}>
            <LayoutDashboard size={20} /> Painel Geral
        </button>
        
        <div className="mt-auto pt-4 border-top border-secondary">
            <div className="text-white-50 small fw-bold mt-3 mb-1 ms-3" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>PEDAGÓGICO</div>
            
            {/* Nova Seção: Cadastrar */}
            <div>
                <button 
                    className={`btn text-start d-flex align-items-center justify-content-between w-100 p-3 rounded-3 ${['alunos', 'turmas', 'disciplinas', 'professores', 'horarios', 'grade'].includes(activeTab) ? 'bg-primary text-white' : 'text-white-50'}`} 
                    onClick={() => setActiveTab(activeTab === 'alunos' ? 'resumo' : 'alunos')}
                >
                    <div className="d-flex align-items-center gap-3">
                        <BookOpen size={20} /> Cadastrar
                    </div>
                    <span style={{ fontSize: '10px' }}>{['alunos', 'turmas', 'disciplinas', 'professores', 'horarios', 'grade'].includes(activeTab) ? '▼' : '▶'}</span>
                </button>
                {['alunos', 'turmas', 'disciplinas', 'professores', 'horarios', 'grade'].includes(activeTab) && (
                    <div className="ms-4 mt-1 d-flex flex-column gap-1 border-start border-secondary ps-3">
                        <button className={`btn btn-sm text-start p-2 rounded-2 ${activeTab === 'alunos' ? 'text-white fw-bold' : 'text-white-50'}`} onClick={() => setActiveTab('alunos')}>
                            <Users size={16} className="me-2" /> Alunos
                        </button>
                        <button className={`btn btn-sm text-start p-2 rounded-2 ${activeTab === 'turmas' ? 'text-white fw-bold' : 'text-white-50'}`} onClick={() => setActiveTab('turmas')}>
                            <Users size={16} className="me-2" /> Turma e Matrícula
                        </button>
                        <button className={`btn btn-sm text-start p-2 rounded-2 ${activeTab === 'disciplinas' ? 'text-white fw-bold' : 'text-white-50'}`} onClick={() => setActiveTab('disciplinas')}>
                            <BookOpen size={16} className="me-2" /> Disciplina
                        </button>
                        <button className={`btn btn-sm text-start p-2 rounded-2 ${activeTab === 'professores' ? 'text-white fw-bold' : 'text-white-50'}`} onClick={() => setActiveTab('professores')}>
                            <GraduationCap size={16} className="me-2" /> Corpo Docente
                        </button>
                        <button className={`btn btn-sm text-start p-2 rounded-2 ${activeTab === 'horarios' ? 'text-white fw-bold' : 'text-white-50'}`} onClick={() => setActiveTab('horarios')}>
                            <Clock size={16} className="me-2" /> Horário das Aulas
                        </button>
                        <button className={`btn btn-sm text-start p-2 rounded-2 ${activeTab === 'grade' ? 'text-white fw-bold' : 'text-white-50'}`} onClick={() => setActiveTab('grade')}>
                            <Calendar size={16} className="me-2" /> Grade Horária
                        </button>
                    </div>
                )}
            </div>

            {/* Outros itens Pedagógicos */}
            <button className={`btn text-start d-flex align-items-center gap-3 p-3 rounded-3 ${activeTab === 'atividades' ? 'bg-primary text-white' : 'text-white-50'}`} onClick={() => setActiveTab('atividades')}>
                <ClipboardList size={20} /> Atividades Escolares
            </button>
            <button className={`btn text-start d-flex align-items-center gap-3 p-3 rounded-3 ${activeTab === 'chamada' ? 'bg-primary text-white' : 'text-white-50'}`} onClick={() => setActiveTab('chamada')}>
                <ClipboardCheck size={20} /> Chamada Digital
            </button>
            <button className={`btn text-start d-flex align-items-center gap-3 p-3 rounded-3 ${activeTab === 'notas' ? 'bg-primary text-white' : 'text-white-50'}`} onClick={() => setActiveTab('notas')}>
                <FileText size={20} /> Lançamento de Notas
            </button>
        </div>

        <div className="mt-auto pt-4 border-top border-secondary"></div>
        <div className="text-white-50 small fw-bold mt-3 mb-1 ms-3" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>ADMINISTRATIVO</div>

        {/* FINANCEIRO */}
        <button className={`btn text-start d-flex align-items-center gap-3 p-3 rounded-3 ${activeTab === 'financeiro' ? 'bg-primary text-white' : 'text-white-50'}`} onClick={() => setActiveTab('financeiro')}>
            <DollarSign size={20} /> Financeiro / Mensalidades
        </button>

        {/* Calendário */}
        <button className={`btn text-start d-flex align-items-center gap-3 p-3 rounded-3 ${activeTab === 'calendario' ? 'bg-primary text-white' : 'text-white-50'}`} onClick={() => setActiveTab('calendario')}>
            <Calendar size={20} /> Calendário Escolar
        </button>

        <button className={`btn text-start d-flex align-items-center gap-3 p-3 rounded-3 ${activeTab === 'avisos' ? 'bg-primary text-white' : 'text-white-50'}`} onClick={() => setActiveTab('avisos')}>
            <Bell size={20} /> Gestão de Avisos
        </button>

        <div className="mt-auto pt-4 border-top border-secondary">
            <button 
                className="btn btn-outline-danger w-100 d-flex align-items-center gap-3 p-3 rounded-3"                
                onClick={() => {
                    localStorage.clear();
                    window.location.reload();
                }}
            >
                <LogOut size={20} /> Sair do Sistema
            </button>
        </div>
    </nav>
</aside>

            <main className="main-content flex-grow-1 p-5" style={{ overflowY: 'auto' }}>
                <header className="d-flex justify-content-between align-items-center mb-5">
                    <div>
                        <h1 className="fw-bold h3 text-dark mb-1">Olá, {localStorage.getItem('user_name') || 'Gestor'}!</h1>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                        <Bell size={24} className="text-muted" />
                        <Settings size={24} className="text-muted" />
                    </div>
                </header>

                {activeTab === 'resumo' && (
                    <div className="animate__animated animate__fadeIn">
                        <div className="row g-4 mb-5">
                            <div className="col-md-3">
                                <div className="card border-0 shadow-lg p-4 h-100" style={cardStyle}>
                                    <div className="bg-primary-subtle p-2 rounded-3 text-primary mb-3" style={{width: 'fit-content'}}><Users size={24} /></div>
                                    <h6 className="text-muted small fw-bold">Total de Alunos</h6>
                                    <h2 className="fw-bold m-0">{loadingData ? '...' : alunos.length}</h2>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card border-0 shadow-lg p-4 h-100" style={cardStyle}>
                                    <div className="bg-success-subtle p-2 rounded-3 text-success mb-3" style={{width: 'fit-content'}}><CheckCircle size={24} /></div>
                                    {/* CORREÇÃO: Usando o estado 'turmas' para evitar erro de variável não usada */}
                                    <h6 className="text-muted small fw-bold">Turmas Ativas</h6>
                                    <h2 className="fw-bold m-0">{loadingData ? '...' : turmas.length}</h2>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card border-0 shadow-lg p-4 h-100" style={cardStyle}>
                                    <div className="bg-danger-subtle p-2 rounded-3 text-danger mb-3" style={{width: 'fit-content'}}><AlertCircle size={24} /></div>
                                    <h6 className="text-muted small fw-bold">Pendência Doc.</h6>
                                    <h2 className="fw-bold m-0">{loadingData ? '...' : alunos.filter(a => a.possuiPendenciaDocumental).length}</h2>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card border-0 shadow-lg p-4 h-100" style={cardStyle}>
                                    <div className="bg-warning-subtle p-2 rounded-3 text-warning mb-3" style={{width: 'fit-content'}}><FileText size={24} /></div>
                                    <h6 className="text-muted small fw-bold">Matrículas Ativas</h6>
                                    <h2 className="fw-bold m-0">{loadingData ? '...' : alunos.filter(a => a.statusMatricula === 'Ativo').length}</h2>
                                </div>
                            </div>
                        </div>

                        <div className="row g-4 mb-5">
                            <AvisosOficiais />
                            <div className="col-md-5">
                                <div className="card bg-dark text-white p-4 shadow-lg border-0 h-100" style={{ borderRadius: '20px' }}>
                                    <h5 className="fw-bold mb-3">Acesso Rápido</h5>
                                    <div className="d-flex flex-column gap-2">
                                        <button className="btn btn-outline-light w-100 text-start" onClick={() => setIsBoletimModalOpen(true)}>
                                            <FileText size={16} className="me-2" /> Gerar Boletim do Aluno
                                        </button>
                                        <button className="btn btn-outline-light w-100 text-start" onClick={() => setIsContatoModalOpen(true)}>
                                            <Users size={16} className="me-2" /> Lista de Contato Responsáveis
                                        </button>
                                        <button className="btn btn-primary w-100 fw-bold mt-3">Configurações do Sistema</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* O Modal não ocupa espaço no layout, ele flutua sobre a tela quando aberto */}
                        <ModalBoletim 
                            isOpen={isBoletimModalOpen} 
                            onClose={() => setIsBoletimModalOpen(false)} 
                        />
                        <ModalContatoResponsavel 
                            isOpen={isContatoModalOpen} 
                            onClose={() => setIsContatoModalOpen(false)} 
                        />
                        <div className="row g-4">
                            <div className="col-md-7">
                                <div className="card border-0 shadow-lg p-4 h-100" style={{ borderRadius: '20px' }}>
                                    <h5 className="fw-bold mb-4 border-bottom pb-2">Atividades Operacionais</h5>
                                    <div className="d-flex gap-3 mb-4 p-3 bg-light rounded-3 border-start border-5 border-primary">
                                        <FileText className="text-primary" size={40} />
                                        <div>
                                            <h6 className="fw-bold mb-0">Censo Escolar 2026</h6>
                                            <p className="small text-muted mb-0">Relatório de exportação para o MEC disponível para conferência.</p>
                                        </div>
                                    </div>
                                    <div className="d-flex gap-3 p-3 bg-light rounded-3 border-start border-5 border-warning">
                                        <TrendingUp className="text-warning" size={40} />
                                        <div>
                                            <h6 className="fw-bold mb-0">Taxa de Ocupação</h6>
                                            <p className="small text-muted mb-0">As turmas do 1º Ano atingiram 95% da capacidade permitida.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-5">
                                <div className="card text-white p-4 shadow-lg border-0 h-100" style={{ borderRadius: '20px', backgroundColor: '#0f172a' }}>
                                    <h5 className="fw-bold mb-3">Resumo da API</h5>
                                    <div className="d-flex align-items-center gap-2 mb-2">
                                        <div className="bg-success rounded-circle" style={{ width: 10, height: 10 }}></div>
                                        <span className="small">Conexão Backend C# (OK)</span>
                                    </div>
                                    <div className="d-flex align-items-center gap-2 mb-2">
                                        <div className="bg-success rounded-circle" style={{ width: 10, height: 10 }}></div>
                                        <span className="small">Sincronização JSON (OK)</span>
                                    </div>
                                    <hr className="opacity-25" />
                                    <p className="small text-white-50">SGE Beija-Flor V 2.0 - Status operacional estável.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'alunos' && <AlunosList />}
                {activeTab === 'turmas' && <TurmasList />}
                {activeTab === 'notas' && <LancamentoNotas />}
                {activeTab === 'atividades' && <GestaoAtividades />}

                {activeTab === 'professores' && <ProfessoresList />}
                {activeTab === 'config' && <ConfiguracoesUnidade />}
                {activeTab === 'grade' && <GestaoGrade />}
                {activeTab === 'financeiro' && <FinanceiroLista />}
                {activeTab === 'chamada' && <ChamadaDigital />}
                {activeTab === 'disciplinas' && <GestaoDisciplinas />}
                {activeTab === 'horarios' && <ConfiguracoesUnidade />}
                {activeTab === 'avisos' && <GestaoAvisos />}
                {activeTab === 'calendario' && <GestaoCalendario />}
                

                {/* {activeTab === 'calendario' && (
                    <div className="card border-0 shadow-lg p-5 text-center" style={cardStyle}>
                        <Calendar size={48} className="text-muted mb-3 mx-auto" />
                        <h5>Calendário Escolar</h5>
                        <p className="text-muted">Módulo em fase de sincronização de dados.</p>
                    </div>
                )} */}


            </main>
        </div>
    );
};

export default Dashboard;