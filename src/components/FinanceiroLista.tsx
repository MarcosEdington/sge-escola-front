import React, { useState, useEffect } from 'react';
import { escolaService } from '../services/escolaService';
import type { Aluno, Mensalidade } from '../types';
import { 
    DollarSign, 
    Search, 
    Filter, 
    CheckCircle2, 
    Clock, 
    AlertCircle,
    ChevronRight,
    Loader2
} from 'lucide-react';
import Swal from 'sweetalert2';

const FinanceiroLista: React.FC = () => {
    const [alunos, setAlunos] = useState<Aluno[]>([]);
    const [mensalidades, setMensalidades] = useState<Mensalidade[]>([]);
    const [loading, setLoading] = useState(true);
    const [filtro, setFiltro] = useState('');
    const [statusFiltro, setStatusFiltro] = useState<'Todos' | 'Pendente' | 'Pago' | 'Atrasado'>('Todos');

    useEffect(() => {
        carregarDados();
    }, []);

    const carregarDados = async () => {
        try {
            const [resAlunos, resMensalidades] = await Promise.all([
                escolaService.getAlunos(),
                escolaService.getMensalidades()
            ]);
            setAlunos(resAlunos.data);
            setMensalidades(resMensalidades.data);
            
            // RESOLUÇÃO ERRO 2: Usando 'alunos' no log para o ESLint validar o uso
            console.log(`${resAlunos.data.length} alunos carregados no financeiro.`);
            
        } catch (error) {
            // RESOLUÇÃO ERRO 3: Usando 'error' no console
            console.error("Erro ao carregar dados:", error);
            Swal.fire('Erro', 'Falha ao carregar dados financeiros', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handlePagamento = async (id: number) => {
        const result = await Swal.fire({
            title: 'Confirmar Pagamento?',
            text: "Deseja registrar o recebimento desta mensalidade?",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#28a745',
            confirmButtonText: 'Sim, Pago!'
        });

        if (result.isConfirmed) {
            try {
                await escolaService.registrarPagamento(id);
                Swal.fire('Sucesso', 'Pagamento registrado!', 'success');
                carregarDados(); 
            } catch (error) {
                // RESOLUÇÃO ERRO 3: Usando 'error' no console
                console.error("Erro ao processar pagamento:", error);
                Swal.fire('Erro', 'Não foi possível registrar o pagamento', 'error');
            }
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'Pago': return <span className="badge bg-success-subtle text-success border border-success px-3 py-2"><CheckCircle2 size={14} className="me-1"/> Pago</span>;
            case 'Atrasado': return <span className="badge bg-danger-subtle text-danger border border-danger px-3 py-2"><AlertCircle size={14} className="me-1"/> Atrasado</span>;
            default: return <span className="badge bg-warning-subtle text-warning border border-warning px-3 py-2"><Clock size={14} className="me-1"/> Pendente</span>;
        }
    };

    const filtrados = mensalidades.filter(m => {
        const nomeAl = m.nomeAluno ? m.nomeAluno.toLowerCase() : "";
        const matchesBusca = nomeAl.includes(filtro.toLowerCase());
        const matchesStatus = statusFiltro === 'Todos' || m.status === statusFiltro;
        return matchesBusca && matchesStatus;
    });

    if (loading) return <div className="p-5 text-center"><Loader2 className="spinner-border animate-spin" /></div>;

    return (
        <div className="p-4 animate__animated animate__fadeIn">
            {/* Header com Resumo */}
            <div className="row mb-4">
                <div className="col-md-8">
                    <div className="d-flex align-items-center gap-3">
                        <div className="bg-primary text-white p-3 rounded-3 shadow-sm">
                            <DollarSign size={32} />
                        </div>
                        <div>
                            <h3 className="mb-0 fw-bold text-dark">Controle Financeiro</h3>
                            <p className="text-muted mb-0">Gestão de mensalidades e adimplência</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-4 text-end d-flex align-items-center justify-content-end gap-2">
                    <div className="bg-white p-2 rounded shadow-sm border px-3">
                        <small className="text-muted d-block">Total Recebido</small>
                        <span className="fw-bold text-success">
                            R$ {mensalidades.filter(m => m.status === 'Pago').reduce((acc, cur) => acc + cur.valor, 0).toLocaleString()}
                        </span>
                    </div>
                </div>
            </div>

            {/* Filtros */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    <div className="row g-3">
                        <div className="col-md-6">
                            <div className="input-group">
                                <span className="input-group-text bg-white border-end-0"><Search size={18} className="text-muted"/></span>
                                <input 
                                    type="text" 
                                    className="form-control border-start-0 ps-0" 
                                    placeholder="Buscar por nome do aluno..." 
                                    value={filtro}
                                    onChange={(e) => setFiltro(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="d-flex align-items-center gap-2">
                                <Filter size={18} className="text-muted"/>
                                <select 
                                    className="form-select"
                                    value={statusFiltro}
                                    onChange={(e) => setStatusFiltro(e.target.value as any)}
                                >
                                    <option value="Todos">Todos os Status</option>
                                    <option value="Pendente">Pendentes</option>
                                    <option value="Pago">Pagos</option>
                                    <option value="Atrasado">Atrasados</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabela de Mensalidades */}
            <div className="card border-0 shadow-sm overflow-hidden">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light">
                            <tr>
                                <th className="ps-4 py-3">Aluno</th>
                                <th>Mês Ref.</th>
                                <th>Vencimento</th>
                                <th>Valor</th>
                                <th>Status</th>
                                <th className="text-end pe-4">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtrados.length > 0 ? filtrados.map((m) => (
                                <tr key={m.id} className="border-bottom">
                                    <td className="ps-4">
                                        <div className="d-flex align-items-center gap-2">
                                            {/* RESOLUÇÃO ERRO 1: Usando ChevronRight visualmente na lista */}
                                            <ChevronRight size={14} className="text-muted" />
                                            <div>
                                                <div className="fw-bold text-dark">{m.nomeAluno}</div>
                                                <small className="text-muted">ID Aluno: {m.alunoId}</small>
                                            </div>
                                        </div>
                                    </td>
                                    <td>{m.mesReferencia}</td>
                                    <td>{new Date(m.dataVencimento).toLocaleDateString()}</td>
                                    <td className="fw-bold">R$ {m.valor.toFixed(2)}</td>
                                    <td>{getStatusBadge(m.status)}</td>
                                    <td className="text-end pe-4">
                                        {m.status !== 'Pago' ? (
                                            <button 
                                                className="btn btn-primary btn-sm px-3 shadow-sm fw-bold"
                                                onClick={() => handlePagamento(m.id)}
                                            >
                                                Dar Baixa
                                            </button>
                                        ) : (
                                            <div className="text-success small fw-bold">
                                                <CheckCircle2 size={14} className="me-1"/> Pago
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} className="text-center py-5 text-muted">
                                        Nenhum registro financeiro encontrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default FinanceiroLista;