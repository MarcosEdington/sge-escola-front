import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2, Clock, BookOpen } from 'lucide-react';
import { escolaService } from '../services/escolaService';
import type { EventoCalendario, Turma, Disciplina } from '../types';
import Swal from 'sweetalert2';

const GestaoCalendario: React.FC = () => {
    const [eventos, setEventos] = useState<EventoCalendario[]>([]);
    const [turmas, setTurmas] = useState<Turma[]>([]);
    const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    
    const [novoEvento, setNovoEvento] = useState({
        titulo: '',
        descricao: '',
        dataInicio: '',
        dataFim: '',
        tipoEvento: 'Prova',
        turmaId: '',
        disciplina: ''
    });

    useEffect(() => {
        carregarDados();
    }, []);

    const carregarDados = async () => {
        setLoading(true);
        try {
            const [resEventos, resTurmas, resDisciplinas] = await Promise.all([
                escolaService.getCalendario(),
                escolaService.getTurmas(),
                escolaService.getDisciplinas()
            ]);
            setEventos(resEventos.data);
            setTurmas(resTurmas.data);
            setDisciplinas(resDisciplinas.data);
        } catch (error) {
            console.error("Erro ao carregar dados", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSalvar = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // PREPARAÇÃO DOS DADOS PARA O C#
        const payload = {
            titulo: novoEvento.titulo,
            descricao: novoEvento.descricao,
            dataInicio: novoEvento.dataInicio,
            dataFim: novoEvento.dataInicio, // Usando a mesma data de início para eventos de um dia
            tipoEvento: novoEvento.tipoEvento,
            ativo: true,
            // Só envia turma e disciplina se for Prova
            turmaId: novoEvento.tipoEvento === 'Prova' && novoEvento.turmaId ? Number(novoEvento.turmaId) : null,
            disciplina: novoEvento.tipoEvento === 'Prova' ? novoEvento.disciplina : ""
        };

        try {
            await escolaService.saveCalendario(payload);
            Swal.fire({
                icon: 'success',
                title: 'Sucesso!',
                text: 'Evento registrado no calendário.',
                timer: 2000,
                showConfirmButton: false
            });
            setShowForm(false);
            setNovoEvento({ titulo: '', descricao: '', dataInicio: '', dataFim: '', tipoEvento: 'Prova', turmaId: '', disciplina: '' });
            carregarDados();
        } catch (error: any) {
            console.error("Erro detalhado:", error.response?.data);
            Swal.fire('Erro', 'Não foi possível salvar o evento. Verifique a conexão com o servidor.', 'error');
        }
    };

    const handleExcluir = (id: number) => {
        Swal.fire({
            title: 'Excluir evento?',
            text: "Esta ação removerá o evento do calendário dos alunos.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sim, excluir',
            cancelButtonText: 'Cancelar'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await escolaService.deleteCalendario(id);
                    carregarDados();
                    Swal.fire('Excluído!', 'O evento foi removido.', 'success');
                } catch (error) {
                    Swal.fire('Erro', 'Erro ao excluir.', 'error');
                }
            }
        });
    };

    return (
        <div className="container-fluid p-4 animate__animated animate__fadeIn">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-primary mb-1">Calendário Escolar</h2>
                    <p className="text-muted small">Gerencie as datas importantes da unidade</p>
                </div>
                <button 
                    className={`btn ${showForm ? 'btn-outline-secondary' : 'btn-primary'} d-flex align-items-center gap-2 px-4 shadow-sm`}
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? 'Voltar para Lista' : <><Plus size={18} /> Novo Evento</>}
                </button>
            </div>

            {showForm ? (
                <div className="card border-0 shadow-sm p-4 rounded-4">
                    <form onSubmit={handleSalvar} className="row g-3">
                        <div className="col-md-6">
                            <label className="form-label fw-bold">Título do Evento</label>
                            <input type="text" className="form-control" required placeholder="Ex: Prova Mensal de História"
                                value={novoEvento.titulo} onChange={e => setNovoEvento({...novoEvento, titulo: e.target.value})} />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label fw-bold">Tipo</label>
                            <select className="form-select" value={novoEvento.tipoEvento} onChange={e => setNovoEvento({...novoEvento, tipoEvento: e.target.value})}>
                                <option value="Prova">Prova / Avaliação</option>
                                <option value="Feriado">Feriado</option>
                                <option value="Evento">Evento / Reunião</option>
                                <option value="Recesso">Recesso</option>
                            </select>
                        </div>
                        <div className="col-md-3">
                            <label className="form-label fw-bold">Data</label>
                            <input type="date" className="form-control" required 
                                value={novoEvento.dataInicio} onChange={e => setNovoEvento({...novoEvento, dataInicio: e.target.value})} />
                        </div>

                        {novoEvento.tipoEvento === 'Prova' && (
                            <>
                                <div className="col-md-6 animate__animated animate__fadeInDown">
                                    <label className="form-label fw-bold text-primary">Turma</label>
                                    <select className="form-select border-primary" required value={novoEvento.turmaId} onChange={e => setNovoEvento({...novoEvento, turmaId: e.target.value})}>
                                        <option value="">Selecione a Turma...</option>
                                        {turmas.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
                                    </select>
                                </div>
                                <div className="col-md-6 animate__animated animate__fadeInDown">
                                    <label className="form-label fw-bold text-primary">Disciplina</label>
                                    <select className="form-select border-primary" required value={novoEvento.disciplina} onChange={e => setNovoEvento({...novoEvento, disciplina: e.target.value})}>
                                        <option value="">Selecione a Disciplina...</option>
                                        {disciplinas.map(d => <option key={d.id} value={d.nome}>{d.nome}</option>)}
                                    </select>
                                </div>
                            </>
                        )}

                        <div className="col-12">
                            <label className="form-label fw-bold">Descrição</label>
                            <textarea className="form-control" rows={3} value={novoEvento.descricao} 
                                onChange={e => setNovoEvento({...novoEvento, descricao: e.target.value})}></textarea>
                        </div>

                        <div className="col-12 d-flex justify-content-end gap-2 mt-4">
                            <button type="button" className="btn btn-light px-4" onClick={() => setShowForm(false)}>Cancelar</button>
                            <button type="submit" className="btn btn-primary px-5 shadow-sm">Salvar Evento</button>
                        </div>
                    </form>
                </div>
            ) : (
                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="px-4 py-3">Evento</th>
                                    <th>Tipo</th>
                                    <th>Data</th>
                                    <th>Vínculo / Disciplina</th>
                                    <th className="text-end px-4">Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {eventos.length > 0 ? eventos.map(evento => (
                                    <tr key={evento.id}>
                                        <td className="px-4 py-3">
                                            <div className="fw-bold text-dark">{evento.titulo}</div>
                                            <div className="text-muted small" style={{maxWidth: '300px'}}>{evento.descricao}</div>
                                        </td>
                                        <td>
                                            <span className={`badge rounded-pill ${
                                                evento.tipoEvento === 'Prova' ? 'bg-danger-subtle text-danger' : 
                                                evento.tipoEvento === 'Feriado' ? 'bg-success-subtle text-success' : 'bg-primary-subtle text-primary'
                                            } px-3 py-2`}>
                                                {evento.tipoEvento}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="d-flex align-items-center gap-2">
                                                <Clock size={14} className="text-muted" />
                                                {new Date(evento.dataInicio).toLocaleDateString('pt-BR')}
                                            </div>
                                        </td>
                                        <td>
                                            {evento.turmaId ? (
                                                <div>
                                                    <div className="small fw-bold">{turmas.find(t => t.id === evento.turmaId)?.nome}</div>
                                                    <div className="badge bg-light text-primary border">{evento.disciplina}</div>
                                                </div>
                                            ) : (
                                                <span className="text-muted small italic">Institucional</span>
                                            )}
                                        </td>
                                        <td className="text-end px-4">
                                            <button className="btn btn-link text-danger p-0" onClick={() => handleExcluir(evento.id)}>
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={5} className="text-center py-5">
                                            <Calendar size={48} className="text-muted opacity-25 mb-3" />
                                            <p className="text-muted">Nenhum evento no calendário.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GestaoCalendario;