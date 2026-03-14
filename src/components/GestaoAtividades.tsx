import React, { useState, useEffect } from 'react';
import { escolaService } from '../services/escolaService';
import type { Turma, Atividade, Disciplina } from '../types';
import { Plus, Trash2, Calendar, BookOpen, ClipboardList, Save, Edit2, X } from 'lucide-react';
import Swal from 'sweetalert2';

const GestaoAtividades: React.FC = () => {
    const [turmas, setTurmas] = useState<Turma[]>([]);
    const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
    const [atividades, setAtividades] = useState<Atividade[]>([]);
    const [loading, setLoading] = useState(false);
    const [editando, setEditando] = useState<Atividade | null>(null);

    const [novaAtiv, setNovaAtiv] = useState<Partial<Atividade>>({
        turmaId: 0,
        disciplina: '',
        titulo: '',
        descricao: '',
        dataEntrega: '',
        status: 'Pendente'
    });

    useEffect(() => {
        carregarDados();
    }, []);

    const carregarDados = async () => {
        try {
            const [resTurmas, resAtiv, resDisc] = await Promise.all([
                escolaService.getTurmas(),
                escolaService.getAtividades(),
                escolaService.getDisciplinas()
            ]);
            setTurmas(resTurmas.data);
            setAtividades(resAtiv.data);
            setDisciplinas(resDisc.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSalvar = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editando) {
                await escolaService.updateAtividade({ ...editando, ...novaAtiv });
                Swal.fire('Sucesso', 'Atividade atualizada!', 'success');
            } else {
                await escolaService.createAtividade(novaAtiv);
                Swal.fire('Sucesso', 'Atividade cadastrada!', 'success');
            }
            limparFormulario();
            carregarDados();
        } catch (error) {
            Swal.fire('Erro', 'Falha ao salvar atividade', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleEditar = (ativ: Atividade) => {
        setEditando(ativ);
        setNovaAtiv({
            turmaId: ativ.turmaId,
            disciplina: ativ.disciplina,
            titulo: ativ.titulo,
            descricao: ativ.descricao,
            dataEntrega: ativ.dataEntrega,
            status: ativ.status
        });
    };

    const handleExcluir = async (id: number, titulo: string) => {
        const result = await Swal.fire({
            title: 'Excluir atividade?',
            text: `Deseja realmente excluir "${titulo}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Sim, excluir!'
        });

        if (result.isConfirmed) {
            try {
                await escolaService.deleteAtividade(id);
                Swal.fire('Excluído!', 'Atividade removida.', 'success');
                carregarDados();
            } catch (error) {
                Swal.fire('Erro', 'Não foi possível excluir a atividade.', 'error');
            }
        }
    };

    const limparFormulario = () => {
        setEditando(null);
        setNovaAtiv({ turmaId: 0, disciplina: '', titulo: '', descricao: '', dataEntrega: '', status: 'Pendente' });
    };

    return (
        <div className="container-fluid p-4">
            <div className="row">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-4">
                        <h5 className="fw-bold mb-4">{editando ? 'Editar Atividade' : 'Nova Atividade'}</h5>
                        <form onSubmit={handleSalvar}>
                            <div className="mb-3">
                                <label className="form-label small fw-bold">Turma</label>
                                <select className="form-select" value={novaAtiv.turmaId} onChange={e => setNovaAtiv({...novaAtiv, turmaId: Number(e.target.value)})}>
                                    <option value={0}>Selecione</option>
                                    {turmas.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
                                </select>
                            </div>
                            <div className="mb-3">
                                <label className="form-label small fw-bold">Disciplina</label>
                                <select className="form-select" value={novaAtiv.disciplina} onChange={e => setNovaAtiv({...novaAtiv, disciplina: e.target.value})}>
                                    <option value="">Selecione a Disciplina</option>
                                    {disciplinas.map(d => <option key={d.id} value={d.nome}>{d.nome}</option>)}
                                </select>
                            </div>
                            <div className="mb-3">
                                <label className="form-label small fw-bold">Título</label>
                                <input type="text" className="form-control" value={novaAtiv.titulo} onChange={e => setNovaAtiv({...novaAtiv, titulo: e.target.value})} />
                            </div>
                            <div className="mb-3">
                                <label className="form-label small fw-bold">Data Entrega</label>
                                <input type="date" className="form-control" value={novaAtiv.dataEntrega} onChange={e => setNovaAtiv({...novaAtiv, dataEntrega: e.target.value})} />
                            </div>
                            <div className="d-flex gap-2">
                                <button type="submit" className="btn btn-primary flex-grow-1"><Save size={18} /> Salvar</button>
                                {editando && <button type="button" className="btn btn-secondary" onClick={limparFormulario}><X size={18} /></button>}
                            </div>
                        </form>
                    </div>
                </div>

                <div className="col-md-8">
                    <div className="card border-0 shadow-sm p-4">
                        <h5 className="fw-bold mb-3">Atividades Lançadas</h5>
                        {atividades.map(ativ => (
                            <div key={ativ.id} className="card border-0 mb-2 p-3 bg-light d-flex flex-row justify-content-between align-items-center">
                                <div>
                                    <h6 className="fw-bold m-0">{ativ.titulo}</h6>
                                    <small className="text-muted">{ativ.disciplina} | Entrega: {ativ.dataEntrega}</small>
                                </div>
                                <div className="d-flex gap-2">
                                    <button className="btn btn-outline-primary btn-sm" onClick={() => handleEditar(ativ)}><Edit2 size={16} /></button>
                                    <button className="btn btn-outline-danger btn-sm" onClick={() => handleExcluir(ativ.id, ativ.titulo)}><Trash2 size={16} /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GestaoAtividades;