import React, { useEffect, useState } from 'react';
import { escolaService } from '../services/escolaService';
import type { Aluno, Turma } from '../types';
import { UserPlus, Search, AlertCircle, Edit, Trash2, FileText, DollarSign } from 'lucide-react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import AlunoForm from './AlunoForm';
import Swal from 'sweetalert2';
import { gerarPDFBoletim } from '../utils/boletimGenerator'; // CORREÇÃO: Certifique-se que o caminho está correto

const AlunosList: React.FC = () => {
    const [alunos, setAlunos] = useState<Aluno[]>([]);
    const [turmas, setTurmas] = useState<Turma[]>([]);
    const [loading, setLoading] = useState(true);
    const [filtro, setFiltro] = useState('');
    const [exibirForm, setExibirForm] = useState(false);
    const [alunoSelecionado, setAlunoSelecionado] = useState<Aluno | undefined>(undefined);

    useEffect(() => {
        fetchDados();
    }, []);

    const fetchDados = async () => {
        setLoading(true);
        try {
            const [resAlunos, resTurmas] = await Promise.all([
                escolaService.getAlunos(),
                escolaService.getTurmas()
            ]);
            setAlunos(resAlunos.data);
            setTurmas(resTurmas.data);
        } catch (error) {
            console.error("Erro ao buscar dados:", error);
            Swal.fire('Erro', 'Não foi possível carregar os dados da API.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleExcluir = async (id: number, nome: string) => {
        const confirm = await Swal.fire({
            title: 'Excluir registro?',
            text: `Deseja realmente excluir o aluno ${nome}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sim, excluir!',
            cancelButtonText: 'Cancelar'
        });

        if (confirm.isConfirmed) {
            try {
                await escolaService.deleteAluno(id);
                Swal.fire('Excluído!', 'O aluno foi removido.', 'success');
                fetchDados(); 
            } catch (error) {
                Swal.fire('Erro', 'Não foi possível excluir o aluno.', 'error');
            }
        }
    };

    const handleEditar = (aluno: Aluno) => {
        setAlunoSelecionado(aluno);
        setExibirForm(true);
    };


    const gerarMensalidadesParaAluno = async (aluno: Aluno) => {
    const anoAtual = new Date().getFullYear();
    const { isConfirmed } = await Swal.fire({
        title: 'Gerar Mensalidades?',
        text: `Deseja gerar as 12 mensalidades de ${anoAtual} para ${aluno.nome}?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sim, gerar!',
        cancelButtonText: 'Cancelar'
    });

    if (isConfirmed) {
        try {
            const valorMensalidade = 450.00; // Você pode tornar isso um campo de input se quiser
            const meses = [
                'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
                'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
            ];

            // Vamos gerar uma por uma chamando o service
            for (let i = 0; i < 12; i++) {
                const vencimento = new Date(anoAtual, i, 10); // Todo dia 10 de cada mês
                
                await escolaService.gerarMensalidade({
                    alunoId: aluno.id,
                    nomeAluno: aluno.nome,
                    valor: valorMensalidade,
                    dataVencimento: vencimento.toISOString(),
                    status: 'Pendente',
                    mesReferencia: `${meses[i]}/${anoAtual}`
                });
            }

            Swal.fire('Sucesso', 'As 12 mensalidades foram geradas com sucesso!', 'success');
        } catch (error) {
            console.error(error);
            Swal.fire('Erro', 'Falha ao gerar algumas mensalidades.', 'error');
        }
    }
};

    // FUNÇÃO PARA BOTÃO PDF
    const handlePDF = async (aluno: Aluno) => {
        try {
            const res = await escolaService.getNotasPorAluno(aluno.id);
            if (!res.data || res.data.length === 0) {
                Swal.fire('Aviso', 'Este aluno ainda não possui notas lançadas.', 'info');
                return;
            }
            gerarPDFBoletim(aluno, res.data);
        } catch (error) {
            Swal.fire('Erro', 'Falha ao buscar notas para o boletim.', 'error');
        }
    };

    const alunosFiltrados = alunos.filter(a => 
        a.nome.toLowerCase().includes(filtro.toLowerCase()) || 
        a.registroAcademico.includes(filtro)
    );

    if (exibirForm) {
        return (
            <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '15px' }}>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold m-0">{alunoSelecionado ? 'Editar Aluno' : 'Novo Cadastro de Aluno'}</h5>
                </div>
                <AlunoForm 
                    alunoParaEditar={alunoSelecionado} 
                    onClose={() => { setExibirForm(false); setAlunoSelecionado(undefined); }} 
                    onSuccess={() => { fetchDados(); setExibirForm(false); setAlunoSelecionado(undefined); }}
                />
            </div>
        );
    }

    return (
        <div className="animate__animated animate__fadeIn">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="fw-bold m-0" style={{ color: '#1a365d' }}>Alunos Matriculados</h4>
                    <p className="text-muted small">Gerencie os registros de todos os estudantes</p>
                </div>
                <button 
                    className="btn btn-primary d-flex align-items-center gap-2 fw-bold px-4" 
                    style={{ backgroundColor: '#1a365d', border: 'none', borderRadius: '10px' }}
                    onClick={() => setExibirForm(true)}
                >
                    <UserPlus size={20} /> Novo Aluno
                </button>
            </div>

            <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
                <div className="card-body p-3">
                    <div className="input-group">
                        <span className="input-group-text bg-transparent border-end-0 text-muted">
                            <Search size={18} />
                        </span>
                        <input 
                            type="text" 
                            className="form-control border-start-0 ps-0" 
                            placeholder="Buscar por nome ou Registro Acadêmico (RA)..."
                            value={filtro}
                            onChange={(e) => setFiltro(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="card border-0 shadow-sm overflow-hidden" style={{ borderRadius: '15px' }}>
                <table className="table table-hover align-middle mb-0">
                    <thead className="bg-light">
                        <tr>
                            <th className="ps-4 py-3 border-0 text-muted small fw-bold">NOME / RA</th>
                            <th className="border-0 text-muted small fw-bold">TURMA</th> 
                            <th className="border-0 text-muted small fw-bold">STATUS</th>
                            <th className="border-0 text-muted small fw-bold text-center">PENDÊNCIA DOC.</th>
                            <th className="border-0 text-muted small fw-bold text-end pe-4">AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={5} className="p-0"><Skeleton height={50} count={5} /></td></tr>
                        ) : alunosFiltrados.length === 0 ? (
                            <tr><td colSpan={5} className="text-center py-5 text-muted">Nenhum aluno encontrado.</td></tr>
                        ) : (
                            alunosFiltrados.map(aluno => (
                                <tr key={aluno.id}>
                                    <td className="ps-4">
                                        <div className="fw-bold text-dark">{aluno.nome}</div>
                                        <div className="text-muted small">RA: {aluno.registroAcademico}</div>
                                    </td>
                                    <td>
                                        {turmas.find(t => t.alunosIds.includes(aluno.id))?.nome || 
                                         <span className="text-muted small opacity-50">Não enturmado</span>}
                                    </td>
                                    <td>
                                        <span className={`badge rounded-pill ${aluno.statusMatricula.trim() === 'Ativo' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`}>
                                            {aluno.statusMatricula}
                                        </span>
                                    </td>
                                    <td className="text-center">
                                        {aluno.possuiPendenciaDocumental ? <AlertCircle size={20} className="text-danger" /> : <span className="text-success small fw-bold">OK</span>}
                                    </td>
                                    <td className="text-end pe-4">
                                    <button 
                                        className="btn btn-sm btn-outline-success me-2" 
                                        title="Gerar 12 Mensalidades"
                                        onClick={() => gerarMensalidadesParaAluno(aluno)}
                                    >
                                        <DollarSign size={16} />
                                    </button>
                                    <button 
                                        className="btn btn-sm btn-outline-primary me-2" 
                                        title="Ver Boletim PDF"
                                        onClick={() => handlePDF(aluno)}
                                    >
                                        <FileText size={16} />
                                    </button>
                                    <button className="btn btn-sm btn-outline-secondary me-2" onClick={() => handleEditar(aluno)}><Edit size={16} /></button>
                                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleExcluir(aluno.id, aluno.nome)}><Trash2 size={16} /></button>
                                </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AlunosList;