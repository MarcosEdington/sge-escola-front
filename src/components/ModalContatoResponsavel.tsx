import React, { useState, useEffect } from 'react';
import { Search, Users, Phone, X, ChevronRight, User, Mail, Smartphone } from 'lucide-react';
import { escolaService } from '../services/escolaService';
import type { Aluno } from '../types';

interface ModalContatoResponsavelProps {
    isOpen: boolean;
    onClose: () => void;
}

const ModalContatoResponsavel: React.FC<ModalContatoResponsavelProps> = ({ isOpen, onClose }) => {
    const [alunos, setAlunos] = useState<Aluno[]>([]);
    const [filtro, setFiltro] = useState('');
    const [alunoSelecionado, setAlunoSelecionado] = useState<Aluno | null>(null);

    useEffect(() => {
        if (isOpen) {
            carregarAlunos();
        } else {
            // Limpa os estados quando a modal é fechada
            setFiltro('');
            setAlunoSelecionado(null);
        }
    }, [isOpen]);

    const carregarAlunos = async () => {
        try {
            const res = await escolaService.getAlunos();
            setAlunos(res.data);
        } catch (error) {
            console.error("Erro ao carregar alunos", error);
        }
    };

    const alunosFiltrados = alunos.filter(a => 
        a.nome?.toLowerCase().includes(filtro.toLowerCase()) ||
        a.registroAcademico?.toLowerCase().includes(filtro.toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', zIndex: 1055 }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content border-0 shadow-2xl" style={{ borderRadius: '24px', overflow: 'hidden' }}>
                    {/* Header Premium */}
                    <div className="modal-header border-0 p-4 align-items-center" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' }}>
                        <div className="d-flex align-items-center text-white">
                            <div className="p-2 rounded-circle bg-primary bg-opacity-25 me-3">
                                <Users size={24} className="text-primary" />
                            </div>
                            <div>
                                <h5 className="modal-title fw-bold m-0">Lista de Contatos</h5>
                                <small className="text-white text-opacity-50">Gestão de responsáveis e telefones</small>
                            </div>
                        </div>
                        <button className="btn btn-link text-white text-opacity-50 p-0" onClick={onClose}><X size={24} /></button>
                    </div>
                    
                    <div className="modal-body p-4">
                        {!alunoSelecionado ? (
                            <>
                                <div className="input-group mb-4 shadow-sm border rounded-pill overflow-hidden">
                                    <span className="input-group-text bg-white border-0 ps-3"><Search size={20} className="text-muted" /></span>
                                    <input 
                                        type="text" 
                                        className="form-control border-0 py-3"
                                        placeholder="Buscar aluno por nome ou RA..." 
                                        value={filtro}
                                        onChange={(e) => setFiltro(e.target.value)}
                                    />
                                </div>

                                <div style={{ maxHeight: '350px', overflowY: 'auto' }} className="pe-2">
                                    {alunosFiltrados.map(aluno => (
                                        <div key={aluno.id} 
                                            className="d-flex align-items-center justify-content-between p-3 mb-2 rounded-4 border hover-shadow transition-all"
                                            onClick={() => setAlunoSelecionado(aluno)}
                                            style={{ cursor: 'pointer', transition: '0.3s' }}>
                                            <div className="d-flex align-items-center">
                                                <div className="bg-primary bg-opacity-10 text-primary rounded-circle p-2 me-3">
                                                    <User size={18} />
                                                </div>
                                                <div>
                                                    <div className="fw-bold text-dark">{aluno.nome}</div>
                                                    <small className="text-muted">RA: {aluno.registroAcademico}</small>
                                                </div>
                                            </div>
                                            <ChevronRight size={20} className="text-muted" />
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="animate__animated animate__fadeIn">
                                <button className="btn btn-sm btn-outline-secondary rounded-pill mb-4" onClick={() => setAlunoSelecionado(null)}>
                                    ← Voltar à lista
                                </button>
                                
                                <div className="card border-0 bg-light p-4 rounded-4">
                                    <h4 className="fw-bold mb-4" style={{ color: '#0f172a' }}>{alunoSelecionado.nome}</h4>
                                    
                                    <div className="row g-4">
                                        {[
                                            { label: 'Responsável', val: alunoSelecionado.nomeResponsavel, icon: User },
                                            { label: 'Telefone', val: alunoSelecionado.telefone1, icon: Smartphone, color: 'text-success' },
                                            { label: 'Pai', val: alunoSelecionado.nomePai, icon: User },
                                            { label: 'Mãe', val: alunoSelecionado.nomeMae, icon: User }
                                        ].map((item, i) => (
                                            <div key={i} className="col-md-6">
                                                <label className="text-uppercase text-muted" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>{item.label}</label>
                                                <div className={`fw-bold ${item.color || 'text-dark'}`}>{item.val || 'Não informado'}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ModalContatoResponsavel;