import React, { useEffect, useState } from 'react';
import { escolaService } from '../services/escolaService';
import type { Turma } from '../types';
import { Users, Plus, Edit, Trash2, UserPlus } from 'lucide-react'; // Adicionado UserPlus
import Skeleton from 'react-loading-skeleton';
import TurmaForm from './TurmaForm';
import VincularAlunoModal from './VincularAlunoModal'; // Agora será usado
import Swal from 'sweetalert2';

const TurmasList: React.FC = () => {
    const [turmas, setTurmas] = useState<Turma[]>([]);
    const [loading, setLoading] = useState(true);
    const [exibirForm, setExibirForm] = useState(false);
    const [turmaSelecionada, setTurmaSelecionada] = useState<Turma | undefined>(undefined);
    const [vincularTurma, setVincularTurma] = useState<Turma | null>(null); // Estado para o modal de matrícula

    useEffect(() => { fetchTurmas(); }, []);

    const fetchTurmas = async () => {
        setLoading(true);
        try {
            const response = await escolaService.getTurmas();
            setTurmas(response.data);
        } catch (error) { console.error("Erro:", error); }
        finally { setLoading(false); }
    };

    const handleExcluir = async (id: number, nome: string) => {
        const result = await Swal.fire({
            title: `Excluir a turma ${nome}?`,
            text: "Isso não afetará os alunos, apenas a estrutura da turma.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sim, excluir',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await escolaService.deleteTurma(id);
                Swal.fire('Deletado!', 'A turma foi removida.', 'success');
                fetchTurmas();
            } catch (error) {
                console.error(error);
                Swal.fire('Erro', 'Não foi possível excluir a turma.', 'error');
            }
        }
    };

    return (
        <div className="animate__animated animate__fadeIn">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="fw-bold m-0" style={{ color: '#1a365d' }}>Gestão de Turmas</h4>
                    <p className="text-muted small">Organize o preenchimento das salas e turnos</p>
                </div>
                <button 
                    className="btn btn-primary d-flex align-items-center gap-2 px-4 shadow-sm" 
                    style={{ backgroundColor: '#1a365d', border: 'none', borderRadius: '10px' }}
                    onClick={() => { setTurmaSelecionada(undefined); setExibirForm(true); }}
                >
                    <Plus size={20} /> Nova Turma
                </button>
            </div>

            {exibirForm ? (
                <div className="card border-0 shadow-sm p-4 mb-4" style={{ borderRadius: '20px' }}>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-bold m-0">{turmaSelecionada ? 'Editar Turma' : 'Cadastrar Nova Turma'}</h5>
                        <button className="btn-close" onClick={() => setExibirForm(false)}></button>
                    </div>
                    <TurmaForm 
                        turmaParaEditar={turmaSelecionada} 
                        onClose={() => setExibirForm(false)} 
                        onSuccess={fetchTurmas} 
                    />
                </div>
            ) : (
                <>
                    <div className="row g-4">
                        {loading ? (
                            <div className="col-12"><Skeleton height={150} count={3} /></div>
                        ) : turmas.map(turma => {
                            const totalAlunos = turma.alunosIds.length;
                            const isLotada = totalAlunos >= turma.capacidade;

                            return (
                                <div className="col-md-4" key={turma.id}>
                                    <div className="card border-0 shadow-sm p-3 h-100" style={{ borderRadius: '15px' }}>
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <div>
                                                <h5 className="fw-bold mb-1">{turma.nome}</h5>
                                                <span className="badge bg-light text-dark border">{turma.anoLetivo}</span>
                                                <span className="badge bg-info-subtle text-info ms-2">{turma.turno}</span>
                                            </div>
                                            <div className="bg-light p-2 rounded-3">
                                                <Users size={20} className="text-muted" />
                                            </div>
                                        </div>

                                        <div className="mb-3 mt-2">
                                            <div className="d-flex justify-content-between small mb-1">
                                                <span className="text-muted">Ocupação</span>
                                                <span className="fw-bold">{totalAlunos}/{turma.capacidade}</span>
                                            </div>
                                            <div className="progress" style={{ height: '8px' }}>
                                                <div className={`progress-bar ${isLotada ? 'bg-danger' : 'bg-primary'}`} 
                                                     style={{ width: `${(totalAlunos / turma.capacidade) * 100}%` }}></div>
                                            </div>
                                        </div>

                                        <div className="d-flex gap-2">
                                            <button 
                                                className="btn btn-sm btn-primary flex-grow-1 d-flex align-items-center justify-content-center gap-1"
                                                onClick={() => setVincularTurma(turma)}
                                                disabled={isLotada}
                                            >
                                                <UserPlus size={16} /> 
                                                {isLotada ? 'Lotada' : 'Matricular'}
                                            </button>
                                            
                                            <button className="btn btn-sm btn-outline-secondary" 
                                                    onClick={() => { setTurmaSelecionada(turma); setExibirForm(true); }}>
                                                <Edit size={16} />
                                            </button>
                                            
                                            <button className="btn btn-sm btn-outline-danger" 
                                                    onClick={() => handleExcluir(turma.id, turma.nome)}>
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {/* Modal de Vínculo de Aluno (Matrícula) */}
            {vincularTurma && (
                <VincularAlunoModal 
                    turma={vincularTurma} 
                    onClose={() => setVincularTurma(null)} 
                    onSuccess={fetchTurmas} 
                />
            )}
        </div>
    );
};

export default TurmasList;