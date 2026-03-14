import React, { useState, useEffect } from 'react';
import { escolaService } from '../services/escolaService';
import type { Aviso } from '../types';
import { Save, Trash2, Edit2, Plus, Megaphone, X, CheckCircle } from 'lucide-react';
import Swal from 'sweetalert2';

const GestaoAvisos: React.FC = () => {
    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const [loading, setLoading] = useState(false);
    const [editando, setEditando] = useState<Aviso | null>(null);

    const [novoAviso, setNovoAviso] = useState<Partial<Aviso>>({
        titulo: '',
        mensagem: '',
        prioridade: 'Normal',
        destino: 'Todos',
        ativo: true,
        dataPublicacao: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        carregarAvisos();
    }, []);

    const carregarAvisos = async () => {
        try {
            const res = await escolaService.getAvisos();
            setAvisos(res.data);
        } catch (error) {
            console.error("Erro ao carregar avisos", error);
        }
    };

    const handleSalvar = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editando) {
                await escolaService.updateAviso(editando.id, novoAviso);
                Swal.fire('Sucesso', 'Aviso atualizado!', 'success');
            } else {
                await escolaService.createAviso(novoAviso);
                Swal.fire('Sucesso', 'Aviso publicado!', 'success');
            }
            limparFormulario();
            carregarAvisos();
        } catch (error) {
            Swal.fire('Erro', 'Falha ao salvar aviso', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleEditar = (aviso: Aviso) => {
        setEditando(aviso);
        setNovoAviso(aviso);
    };

    const handleExcluir = async (id: number) => {
        const result = await Swal.fire({
            title: 'Excluir aviso?',
            text: "Esta ação não pode ser desfeita!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Sim, excluir'
        });

        if (result.isConfirmed) {
            await escolaService.deleteAviso(id);
            carregarAvisos();
            Swal.fire('Deletado!', 'O aviso foi removido.', 'success');
        }
    };

    const limparFormulario = () => {
        setEditando(null);
        setNovoAviso({
            titulo: '', mensagem: '', prioridade: 'Normal',
            destino: 'Todos', ativo: true,
            dataPublicacao: new Date().toISOString().split('T')[0]
        });
    };

    return (
        <div className="container-fluid p-4 animate__animated animate__fadeIn">
            <div className="row">
                {/* FORMULÁRIO DE CADASTRO */}
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '15px' }}>
                        <div className="d-flex align-items-center mb-4">
                            <Megaphone className="text-primary me-2" size={24} />
                            <h5 className="fw-bold m-0">{editando ? 'Editar Mensagem' : 'Nova Mensagem Oficial'}</h5>
                        </div>

                        <form onSubmit={handleSalvar}>
                            <div className="mb-3">
                                <label className="form-label small fw-bold">Título do Aviso</label>
                                <input type="text" className="form-control" required value={novoAviso.titulo}
                                    onChange={e => setNovoAviso({ ...novoAviso, titulo: e.target.value })}
                                    placeholder="Ex: Início das Provas" />
                            </div>

                            <div className="mb-3">
                                <label className="form-label small fw-bold">Mensagem Detalhada</label>
                                <textarea className="form-control" rows={4} required value={novoAviso.mensagem}
                                    onChange={e => setNovoAviso({ ...novoAviso, mensagem: e.target.value })}
                                    placeholder="Descreva o comunicado aqui..." />
                            </div>

                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold">Prioridade</label>
                                    <select className="form-select" value={novoAviso.prioridade}
                                        onChange={e => setNovoAviso({ ...novoAviso, prioridade: e.target.value as any })}>
                                        <option value="Baixa">Baixa</option>
                                        <option value="Normal">Normal</option>
                                        <option value="Alta">Alta</option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold">Exibir em:</label>
                                    <select className="form-select" value={novoAviso.destino}
                                        onChange={e => setNovoAviso({ ...novoAviso, destino: e.target.value as any })}>
                                        <option value="Dashboard">Dashboard (Admin)</option>
                                        <option value="Portal">Portal (Aluno)</option>
                                        <option value="Todos">Ambos</option>
                                    </select>
                                </div>
                            </div>

                            <div className="d-flex gap-2">
                                <button type="submit" className="btn btn-primary flex-grow-1 fw-bold" disabled={loading}>
                                    <Save size={18} className="me-2" /> {editando ? 'Atualizar' : 'Publicar Aviso'}
                                </button>
                                {editando && (
                                    <button type="button" className="btn btn-secondary" onClick={limparFormulario}>
                                        <X size={18} />
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>

                {/* LISTAGEM DE AVISOS ATIVOS */}
                <div className="col-md-8">
                    <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '15px' }}>
                        <h5 className="fw-bold mb-4">Avisos em Exibição</h5>
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="bg-light">
                                    <tr className="small text-muted">
                                        <th>AVISO</th>
                                        <th>DESTINO</th>
                                        <th>PRIORIDADE</th>
                                        <th className="text-end">AÇÕES</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {avisos.map(aviso => (
                                        <tr key={aviso.id}>
                                            <td>
                                                <div className="fw-bold text-dark">{aviso.titulo}</div>
                                                <small className="text-muted text-truncate d-inline-block" style={{ maxWidth: '250px' }}>
                                                    {aviso.mensagem}
                                                </small>
                                            </td>
                                            <td>
                                                <span className={`badge rounded-pill ${aviso.destino === 'Portal' ? 'bg-info-subtle text-info' : aviso.destino === 'Dashboard' ? 'bg-warning-subtle text-warning' : 'bg-primary-subtle text-primary'}`}>
                                                    {aviso.destino}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`badge ${aviso.prioridade === 'Alta' ? 'bg-danger' : aviso.prioridade === 'Normal' ? 'bg-primary' : 'bg-secondary'}`}>
                                                    {aviso.prioridade}
                                                </span>
                                            </td>
                                            <td className="text-end">
                                                <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEditar(aviso)}>
                                                    <Edit2 size={14} />
                                                </button>
                                                <button className="btn btn-sm btn-outline-danger" onClick={() => handleExcluir(aviso.id)}>
                                                    <Trash2 size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GestaoAvisos;