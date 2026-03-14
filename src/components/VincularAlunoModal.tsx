import React, { useEffect, useState } from 'react';
import { escolaService } from '../services/escolaService';
import type { Aluno, Turma } from '../types';
import { UserPlus, Search, X } from 'lucide-react';
import Swal from 'sweetalert2';

interface Props {
    turma: Turma;
    onClose: () => void;
    onSuccess: () => void;
}

const VincularAlunoModal: React.FC<Props> = ({ turma, onClose, onSuccess }) => {
    const [alunos, setAlunos] = useState<Aluno[]>([]);
    const [busca, setBusca] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        carregarAlunos();
    }, []);

    const carregarAlunos = async () => {
        try {
            const [resAlunos, resTurmas] = await Promise.all([
                escolaService.getAlunos(),
                escolaService.getTurmas()
            ]);

            // Criamos um Set com todos os IDs de alunos que já possuem uma turma
            const idsAlunosEnturmados = new Set(
                resTurmas.data.flatMap(t => t.alunosIds)
            );

            // Filtramos apenas os alunos que NÃO estão em NENHUMA turma
            const disponiveis = resAlunos.data.filter(a => !idsAlunosEnturmados.has(a.id));
            
            setAlunos(disponiveis);
        } catch (error) {
            console.error("Erro ao validar duplicidade:", error);
        } finally {
            setLoading(false);
        }
    };

    const vincular = async (alunoId: number) => {
        // Validação de Capacidade
        if (turma.alunosIds.length >= turma.capacidade) {
            Swal.fire('Limite Atingido', 'Esta turma já está lotada!', 'error');
            return;
        }

        try {
            const novosAlunosIds = [...turma.alunosIds, alunoId];
            await escolaService.updateTurma(turma.id, { ...turma, alunosIds: novosAlunosIds });
            
            Swal.fire('Sucesso', 'Aluno enturmado com sucesso!', 'success');
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Erro ao vincular aluno:", error); // Resolvido: agora a variável 'error' é usada
            Swal.fire('Erro', 'Não foi possível vincular o aluno.', 'error');
        }
    };

    const alunosFiltrados = alunos.filter(a => 
        a.nome.toLowerCase().includes(busca.toLowerCase()) || 
        a.registroAcademico.includes(busca)
    );

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', zIndex: 1050
        }}>
            <div className="bg-white p-4 shadow-lg" style={{ width: '100%', maxWidth: '500px', borderRadius: '20px' }}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold m-0 text-primary">Matricular na: {turma.nome}</h5>
                    <button className="btn btn-light rounded-circle" onClick={onClose}><X size={20} /></button>
                </div>

                <div className="input-group mb-3">
                    <span className="input-group-text bg-white border-end-0"><Search size={18} /></span>
                    <input type="text" className="form-control border-start-0" placeholder="Buscar aluno..." 
                        value={busca} onChange={e => setBusca(e.target.value)} />
                </div>

                <div className="list-group overflow-auto" style={{ maxHeight: '300px' }}>
                    {loading ? <p className="text-center py-3">Carregando...</p> : 
                     alunosFiltrados.length === 0 ? <p className="text-center py-3 text-muted">Nenhum aluno disponível.</p> :
                     alunosFiltrados.map(aluno => (
                        <button key={aluno.id} onClick={() => vincular(aluno.id)}
                            className="list-group-item list-group-item-action d-flex justify-content-between align-items-center border-0 border-bottom">
                            <div>
                                <div className="fw-bold">{aluno.nome}</div>
                                <small className="text-muted">RA: {aluno.registroAcademico}</small>
                            </div>
                            <UserPlus size={18} className="text-primary" />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default VincularAlunoModal;