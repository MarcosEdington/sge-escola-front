import React, { useEffect, useState } from 'react';
import { escolaService } from '../services/escolaService';
import type { Professor } from '../types';
import { UserPlus, Search, Edit, Trash2, Mail, Award } from 'lucide-react'; // Adicionado Loader2
import ProfessorForm from './ProfessorForm';
import Swal from 'sweetalert2';
import Skeleton from 'react-loading-skeleton';

const ProfessoresList: React.FC = () => {
    const [professores, setProfessores] = useState<Professor[]>([]);
    const [loading, setLoading] = useState(true); // Agora vamos usar!
    const [filtro, setFiltro] = useState('');
    const [exibirForm, setExibirForm] = useState(false);
    const [selecionado, setSelecionado] = useState<Professor | undefined>(undefined);

    const carregarProfessores = async () => {
        setLoading(true);
        try {
            const res = await escolaService.getProfessores();
            setProfessores(res.data);
        } catch (error) {
            console.error(error); // Usando a variável erro para o ESLint não reclamar
            Swal.fire('Erro', 'Não foi possível carregar os professores.', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { carregarProfessores(); }, []);

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: 'Remover Professor?',
            text: "Esta ação não pode ser desfeita!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Sim, remover'
        });
        
        if (result.isConfirmed) {
            try {
                await escolaService.deleteProfessor(id);
                Swal.fire('Removido!', 'Professor excluído com sucesso.', 'success');
                carregarProfessores();
            } catch (err) {
                console.error(err);
                Swal.fire('Erro', 'Falha ao deletar professor.', 'error');
            }
        }
    };

    const filtrados = professores.filter(p => p.nome.toLowerCase().includes(filtro.toLowerCase()));

    if (exibirForm) {
        return (
            <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '15px' }}>
                <h5 className="fw-bold mb-4">{selecionado ? 'Editar Professor' : 'Cadastrar Novo Professor'}</h5>
                <ProfessorForm 
                    professorParaEditar={selecionado} 
                    onClose={() => { setExibirForm(false); setSelecionado(undefined); }} 
                    onSuccess={() => { carregarProfessores(); setExibirForm(false); setSelecionado(undefined); }} 
                />
            </div>
        );
    }

    return (
        <div className="animate__animated animate__fadeIn">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold m-0" style={{ color: '#1a365d' }}>Corpo Docente</h4>
                <button className="btn btn-primary d-flex align-items-center gap-2 fw-bold" onClick={() => setExibirForm(true)}>
                    <UserPlus size={20} /> Adicionar Professor
                </button>
            </div>

            <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
                <div className="card-body p-3">
                    <div className="input-group">
                        <span className="input-group-text bg-transparent border-0"><Search size={18} /></span>
                        <input type="text" className="form-control border-0" placeholder="Buscar professor por nome..." value={filtro} onChange={e => setFiltro(e.target.value)} />
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="row g-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="col-md-4"><Skeleton height={180} borderRadius={15} /></div>
                    ))}
                </div>
            ) : (
                <div className="row g-3">
                    {filtrados.length === 0 ? (
                        <div className="col-12 text-center py-5 text-muted">Nenhum professor encontrado.</div>
                    ) : (
                        filtrados.map(prof => (
                            <div key={prof.id} className="col-md-4">
                                <div className="card border-0 shadow-sm h-100 p-3" style={{ borderRadius: '15px' }}>
                                    <div className="d-flex align-items-start justify-content-between mb-3">
                                        <div className="bg-primary-subtle p-3 rounded-circle text-primary">
                                            <Award size={24} />
                                        </div>
                                        <div className="d-flex gap-2">
                                            <button className="btn btn-sm btn-light text-primary" onClick={() => { setSelecionado(prof); setExibirForm(true); }}><Edit size={16} /></button>
                                            <button className="btn btn-sm btn-light text-danger" onClick={() => handleDelete(prof.id)}><Trash2 size={16} /></button>
                                        </div>
                                    </div>
                                    <h6 className="fw-bold mb-1">{prof.nome}</h6>
                                    <p className="text-primary small mb-2 fw-bold">{prof.especializacao}</p>
                                    <div className="d-flex align-items-center gap-2 text-muted small mb-1">
                                        <Mail size={14} /> {prof.email || 'Sem e-mail'}
                                    </div>
                                    <div className="mt-3 pt-2 border-top d-flex justify-content-between align-items-center">
                                        <span className={`badge rounded-pill ${prof.status === 'Ativo' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                                            {prof.status}
                                        </span>
                                        <span className="text-muted" style={{ fontSize: '10px' }}>CPF: {prof.cpf}</span>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default ProfessoresList;