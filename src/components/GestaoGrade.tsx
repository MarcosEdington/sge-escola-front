import React, { useState, useEffect } from 'react';
import { escolaService } from '../services/escolaService';
import type { Professor, Turma, GradeHoraria, ConfiguracaoHorario } from '../types';
import { Plus, Trash2, Calendar, Clock, BookOpen, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';

const DIAS_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];

const GestaoGrade: React.FC = () => {
    const [turmas, setTurmas] = useState<Turma[]>([]);
    const [professores, setProfessores] = useState<Professor[]>([]);
    const [horarios, setHorarios] = useState<ConfiguracaoHorario[]>([]);
    const [turmaSelecionada, setTurmaSelecionada] = useState<number | null>(null);
    const [gradeAtual, setGradeAtual] = useState<GradeHoraria[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        carregarDados();
    }, []);

    const carregarDados = async () => {
            try {
                const [resTurmas, resProfs, resHorarios] = await Promise.all([
                    escolaService.getTurmas(),
                    escolaService.getProfessores(),
                    escolaService.getConfigHorarios()
                ]);
                setTurmas(resTurmas.data);
                setProfessores(resProfs.data);
                setHorarios(resHorarios.data);
            } catch (error: unknown) {
                console.error(error); // Adicione isso
                Swal.fire('Erro', 'Falha ao carregar dados da grade.', 'error');
            } finally {
                setLoading(false);
            }
        };

    const fetchGrade = async (id: number) => {
        try {
            const res = await escolaService.getGradePorTurma(id);
            setGradeAtual(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleAdicionarAula = async (dia: string, horario: ConfiguracaoHorario) => {
        if (!turmaSelecionada) return;

        const { value: formValues } = await Swal.fire({
            title: 'Agendar Aula',
            html: `
                <select id="swal-prof" class="form-select mb-2">
                    <option value="">Selecione o Professor</option>
                    ${professores.map(p => `<option value="${p.id}">${p.nome} (${p.especializacao})</option>`).join('')}
                </select>
                <input id="swal-disc" class="form-control" placeholder="Disciplina">
            `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Salvar',
            preConfirm: () => {
                const profId = (document.getElementById('swal-prof') as HTMLSelectElement).value;
                const disc = (document.getElementById('swal-disc') as HTMLInputElement).value;
                if (!profId || !disc) return Swal.showValidationMessage('Preencha todos os campos');
                return { professorId: parseInt(profId), disciplina: disc };
            }
        });

        if (formValues) {
            try {
                const novaAula: Partial<GradeHoraria> = {
                    turmaId: turmaSelecionada,
                    professorId: formValues.professorId,
                    disciplina: formValues.disciplina,
                    diaSemana: dia,
                    horarioInicio: horario.inicio,
                    horarioFim: horario.fim
                };
                await escolaService.createGrade(novaAula as GradeHoraria);
                fetchGrade(turmaSelecionada);
                Swal.fire('Sucesso', 'Aula adicionada!', 'success');
            } catch (error: unknown) {
                // Tratando erro sem usar 'any' para satisfazer o ESLint
                const message = error instanceof Error ? error.message : 'Erro ao salvar aula';
                console.error(error);
                Swal.fire('Erro', message, 'error');
            }
        }
    };

    const excluirAula = async (id: number) => {
        const result = await Swal.fire({
            title: 'Excluir aula?',
            text: "Esta ação não pode ser desfeita.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33'
        });

        if (result.isConfirmed && turmaSelecionada) {
            await escolaService.deleteGrade(id);
            fetchGrade(turmaSelecionada);
        }
    };

    if (loading) return <div className="p-5 text-center"><Loader2 className="spinner-border animate-spin" /></div>;

    return (
        <div className="p-4">
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-3">
                        <Calendar className="text-primary" size={32} />
                        <div>
                            <h4 className="mb-0 fw-bold">Grade Horária</h4>
                            <p className="text-muted small mb-0">Gestão de tempos e professores por turma</p>
                        </div>
                    </div>
                    <select 
                        className="form-select w-25" 
                        onChange={(e) => {
                            const id = parseInt(e.target.value);
                            setTurmaSelecionada(id);
                            if(id) fetchGrade(id);
                        }}
                    >
                        <option value="">Selecione a Turma...</option>
                        {turmas.map(t => <option key={t.id} value={t.id}>{t.nome} - {t.turno}</option>)}
                    </select>
                </div>
            </div>

            {turmaSelecionada ? (
                <div className="card border-0 shadow-sm overflow-hidden">
                    <div className="table-responsive">
                        <table className="table table-bordered mb-0">
                            <thead>
                                <tr>
                                    <th className="bg-light text-center py-3" style={{ width: '120px' }}>
                                        <Clock size={18} className="me-1" /> Horário
                                    </th>
                                    {/* MUDANÇA AQUI: Corrigido fundo azul para cinza claro */}
                                    {DIAS_SEMANA.map(dia => (
                                        <th key={dia} className="text-center py-3 bg-light text-dark fw-bold border-bottom">
                                            {dia}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {horarios.map((h) => (
                                    <tr key={h.id}>
                                        <td className="text-center align-middle bg-light-subtle">
                                            <div className="fw-bold small">{h.label}</div>
                                            <div className="text-muted x-small">{h.inicio} - {h.fim}</div>
                                        </td>
                                        {DIAS_SEMANA.map(dia => {
                                            const aula = gradeAtual.find(g => g.diaSemana === dia && g.horarioInicio === h.inicio);
                                            const professor = professores.find(p => p.id === aula?.professorId);

                                            return (
                                                <td key={dia} className="p-2" style={{ height: '100px', width: '180px' }}>
                                                    {aula ? (
                                                        <div className="h-100 rounded p-2 d-flex flex-column justify-content-between position-relative shadow-sm border-start border-primary border-4 bg-white">
                                                            <div>
                                                                <div className="fw-bold text-primary small d-flex align-items-center gap-1">
                                                                    <BookOpen size={12} /> {aula.disciplina}
                                                                </div>
                                                                <div className="text-muted small mt-1" style={{ fontSize: '11px' }}>
                                                                    {professor?.nome}
                                                                </div>
                                                            </div>
                                                            <button 
                                                                className="btn btn-sm btn-link text-danger p-0 position-absolute top-0 end-0 me-1 mt-1"
                                                                onClick={() => excluirAula(aula.id)}
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <button 
                                                            className="btn btn-outline-dashed w-100 h-100 border-secondary opacity-50 d-flex align-items-center justify-content-center text-secondary"
                                                            onClick={() => handleAdicionarAula(dia, h)}
                                                        >
                                                            <Plus size={20} />
                                                        </button>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="text-center py-5 bg-white rounded-4 shadow-sm border">
                    <Calendar size={64} className="text-muted opacity-25 mb-3" />
                    <h5 className="text-muted">Selecione uma turma para visualizar e editar a grade horária.</h5>
                </div>
            )}
        </div>
    );
};

export default GestaoGrade;