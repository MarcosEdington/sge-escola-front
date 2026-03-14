import React, { useState, useEffect } from 'react';
import { escolaService } from '../services/escolaService';
import type { Aluno, Turma, Nota, Disciplina } from '../types';
import { Save, Search, BookOpen, Calculator } from 'lucide-react';
import Swal from 'sweetalert2';

const LancamentoNotas: React.FC = () => {
    const [turmas, setTurmas] = useState<Turma[]>([]);
    const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
    const [turmaId, setTurmaId] = useState<number>(0);
    const [disciplina, setDisciplina] = useState('');
    const [alunos, setAlunos] = useState<Aluno[]>([]);
    const [notas, setNotas] = useState<Partial<Nota>[]>([]);
    const [loading, setLoading] = useState(false);
    const [jaBuscou, setJaBuscou] = useState(false);

    useEffect(() => {
        Promise.all([
            escolaService.getTurmas(),
            escolaService.getDisciplinas()
        ]).then(([resTurmas, resDisc]) => {
            setTurmas(resTurmas.data);
            setDisciplinas(resDisc.data);
        });
    }, []);

    // FUNÇÃO PARA LIMPAR A TABELA
    // Chamada sempre que o usuário troca Turma ou Disciplina para evitar confusão
    const limparTabela = () => {
        setAlunos([]);
        setNotas([]);
        setJaBuscou(false);
    };

    const carregarDiario = async () => {
        if (!turmaId || !disciplina) {
            Swal.fire('Atenção', 'Selecione a turma e a disciplina', 'warning');
            return;
        }

        setLoading(true);
        try {
            const [resAlunos, resNotas] = await Promise.all([
                escolaService.getAlunos(),
                escolaService.getNotasPorTurma(turmaId)
            ]);

            const alunosDaTurma = resAlunos.data.filter(a => 
                turmas.find(t => t.id === turmaId)?.alunosIds.includes(a.id)
            );
            setAlunos(alunosDaTurma);

            // Substitua o map dentro do carregarDiario por este:
            const notasEstado = alunosDaTurma.map(aluno => {
                const notaExistente = resNotas.data.find(n => n.alunoId === aluno.id && n.disciplina === disciplina);
                return notaExistente || {
                    alunoId: aluno.id, // GARANTIDO: puxa o ID real do objeto aluno
                    turmaId: turmaId,
                    disciplina: disciplina,
                    bimestre1: 0, bimestre2: 0, bimestre3: 0, bimestre4: 0, faltas: 0
                };
            });
            
            setNotas(notasEstado);
            setJaBuscou(true);
        } catch (error) {
            console.error("Erro ao carregar dados do diário:", error);
            Swal.fire('Erro', 'Não foi possível carregar os dados do diário.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleNotaChange = (index: number, campo: keyof Nota, valor: string) => {
        const novasNotas = [...notas];
        let valorNumerico = parseFloat(valor) || 0;
        if (valorNumerico < 0) valorNumerico = 0;
        if (campo !== 'faltas' && valorNumerico > 10) valorNumerico = 10;

        novasNotas[index] = { ...novasNotas[index], [campo]: valorNumerico };
        setNotas(novasNotas);
    };

    const salvarTudo = async () => {
        setLoading(true);
        try {
            await escolaService.salvarNotasEmMassa(notas as Nota[]);
            Swal.fire('Sucesso', 'Notas e faltas salvas com sucesso!', 'success');
        } catch (error) {
            console.error("Erro ao salvar notas:", error);
            Swal.fire('Erro', 'Falha ao salvar notas. Verifique a conexão.', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate__animated animate__fadeIn">
            <div className="card border-0 shadow-sm p-4 mb-4" style={{ borderRadius: '15px' }}>
                <div className="d-flex align-items-center mb-4">
                    <BookOpen className="text-primary me-3" size={28} />
                    <h4 className="fw-bold m-0" style={{ color: '#1a365d' }}>Diário de Classe: Notas e Frequência</h4>
                </div>
                
                <div className="row g-3">
                    <div className="col-md-4">
                        <label className="form-label small fw-bold">Selecione a Turma</label>
                        <select 
                            className="form-select" 
                            value={turmaId} 
                            onChange={(e) => { 
                                setTurmaId(Number(e.target.value)); 
                                limparTabela(); // Limpa ao trocar turma
                            }}
                        >
                            <option value={0}>Escolha a turma...</option>
                            {turmas.map(t => <option key={t.id} value={t.id}>{t.nome} ({t.turno})</option>)}
                        </select>
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small fw-bold">Disciplina</label>
                        <select 
                            className="form-select" 
                            value={disciplina} 
                            onChange={(e) => { 
                                setDisciplina(e.target.value); 
                                limparTabela(); // Limpa ao trocar disciplina
                            }}
                        >
                            <option value="">Escolha a disciplina...</option>
                            {disciplinas.map(d => (
                                <option key={d.id} value={d.nome}>{d.nome}</option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-4 d-flex align-items-end">
                        <button 
                            className="btn btn-primary w-100 fw-bold d-flex align-items-center justify-content-center gap-2" 
                            onClick={carregarDiario} 
                            style={{ backgroundColor: '#1a365d' }}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                    Carregando...
                                </>
                            ) : (
                                <>
                                    <Search size={18} /> Carregar Diário
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {alunos.length > 0 && (
                <div className="card border-0 shadow-sm overflow-hidden" style={{ borderRadius: '15px' }}>
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="bg-light">
                                <tr className="text-muted small">
                                    <th className="ps-4 py-3">ALUNO</th>
                                    <th className="text-center" style={{ width: '90px' }}>1º BIM</th>
                                    <th className="text-center" style={{ width: '90px' }}>2º BIM</th>
                                    <th className="text-center" style={{ width: '90px' }}>3º BIM</th>
                                    <th className="text-center" style={{ width: '90px' }}>4º BIM</th>
                                    <th className="text-center" style={{ width: '90px' }}>FALTAS</th>
                                    <th className="text-center" style={{ width: '100px' }}>
                                        <Calculator size={16} className="me-1 text-primary" />
                                        MÉDIA
                                    </th>
                                    <th className="text-center" style={{ width: '130px' }}>SITUAÇÃO</th>
                                </tr>
                            </thead>
                            <tbody>
                                {notas.map((nota, idx) => {
                                    const m1 = nota.bimestre1 || 0;
                                    const m2 = nota.bimestre2 || 0;
                                    const m3 = nota.bimestre3 || 0;
                                    const m4 = nota.bimestre4 || 0;
                                    const media = (m1 + m2 + m3 + m4) / 4;
                                    
                                    return (
                                        <tr key={idx}>
                                            <td className="ps-4 fw-bold text-dark">{alunos[idx]?.nome}</td>
                                            <td><input type="number" min="0" max="10" step="0.1" className="form-control form-control-sm text-center" value={nota.bimestre1} onChange={e => handleNotaChange(idx, 'bimestre1', e.target.value)} /></td>
                                            <td><input type="number" min="0" max="10" step="0.1" className="form-control form-control-sm text-center" value={nota.bimestre2} onChange={e => handleNotaChange(idx, 'bimestre2', e.target.value)} /></td>
                                            <td><input type="number" min="0" max="10" step="0.1" className="form-control form-control-sm text-center" value={nota.bimestre3} onChange={e => handleNotaChange(idx, 'bimestre3', e.target.value)} /></td>
                                            <td><input type="number" min="0" max="10" step="0.1" className="form-control form-control-sm text-center" value={nota.bimestre4} onChange={e => handleNotaChange(idx, 'bimestre4', e.target.value)} /></td>
                                            <td><input type="number" min="0" className="form-control form-control-sm text-center" value={nota.faltas} onChange={e => handleNotaChange(idx, 'faltas', e.target.value)} /></td>
                                            <td className={`text-center fw-bold ${media >= 6 ? 'text-success' : 'text-danger'}`}>
                                                {media.toFixed(1)}
                                            </td>
                                            <td className="text-center">
                                                <span className={`badge rounded-pill px-3 py-2 ${media >= 6 ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                                                    {media >= 6 ? 'Aprovado' : 'Em Recuperação'}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-3 bg-light text-end border-top">
                        <button 
                            className="btn btn-success px-5 fw-bold d-flex align-items-center gap-2 ms-auto" 
                            onClick={salvarTudo}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                    Salvando...
                                </>
                            ) : (
                                <>
                                    <Save size={18} /> SALVAR TODAS AS NOTAS
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}
            
            {jaBuscou && alunos.length === 0 && !loading && (
                <div className="alert alert-info text-center mt-4" role="alert">
                    Não há alunos matriculados na turma selecionada.
                </div>
            )}
        </div>
    );
};

export default LancamentoNotas;