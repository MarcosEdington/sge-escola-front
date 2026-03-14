import React, { useState, useEffect } from 'react';
import { escolaService } from '../services/escolaService';
import type { Aluno, Turma } from '../types';
import { 
    CheckCircle, 
    XCircle, 
    Users, 
    Calendar, 
    Save, 
    Search,
    Loader2,
    ClipboardCheck,
    AlertTriangle
} from 'lucide-react';
import Swal from 'sweetalert2';

interface RegistroFrequencia {
    alunoId: number;
    presente: boolean;
}


interface FrequenciaItem {
    alunoId: number;
    presente: boolean;
}

const ChamadaDigital: React.FC = () => {
    const [turmas, setTurmas] = useState<Turma[]>([]);
    const [turmaSelecionada, setTurmaSelecionada] = useState<string>('');
    const [alunos, setAlunos] = useState<Aluno[]>([]);
    const [frequencia, setFrequencia] = useState<Record<number, boolean>>({});
    const [loading, setLoading] = useState(false);
    const [dataChamada, setDataChamada] = useState(new Date().toISOString().split('T')[0]);
    const [salvando, setSalvando] = useState(false);

useEffect(() => {
        carregarTurmas();
    }, []);

    // O useEffect aqui garante que sempre que a turma ou data mudar, buscamos o que já foi salvo
    useEffect(() => {
        if (turmaSelecionada) {
            carregarDadosDaTurma();
        } else {
            setAlunos([]);
            setFrequencia({});
        }
    }, [turmaSelecionada, dataChamada]);

    const carregarTurmas = async () => {
        try {
            const res = await escolaService.getTurmas();
            setTurmas(res.data);
        } catch (error) {
            Swal.fire('Erro', 'Não foi possível carregar as turmas.', 'error');
        }
    };

    const carregarDadosDaTurma = async () => {
    setLoading(true);
    try {
        // 1. Buscamos todos os alunos e as turmas (para pegar a lista de IDs)
        // E também a frequência já salva
        const [resAlunos, resTurmas, resFreq] = await Promise.all([
            escolaService.getAlunos(),
            escolaService.getTurmas(),
            escolaService.consultarFrequencia(turmaSelecionada, dataChamada).catch(() => ({ data: [] }))
        ]);

        // 2. Encontra o objeto turma selecionado para acessar o array alunosIds
        const turmaObj = resTurmas.data.find(t => String(t.id) === String(turmaSelecionada));
        const idsDosAlunosDaTurma = turmaObj ? turmaObj.alunosIds : [];

        // 3. Filtra os alunos:
        // Pega apenas quem está na lista de IDs da turma E está Ativo
        const alunosDaTurma = resAlunos.data.filter((a: Aluno) => 
            a.statusMatricula === 'Ativo' && idsDosAlunosDaTurma.includes(a.id)
        );
        
        setAlunos(alunosDaTurma);

        // 4. Monta o mapa de presença para esses alunos filtrados
        const mapaFrequencia: Record<number, boolean> = {};
        alunosDaTurma.forEach(a => mapaFrequencia[a.id] = true); // Padrão Presente

        if (Array.isArray(resFreq.data)) {
            (resFreq.data as FrequenciaItem[]).forEach((item) => {
                mapaFrequencia[item.alunoId] = item.presente;
            });
        }

        setFrequencia(mapaFrequencia);
    } catch (error) {
        console.error("Erro ao carregar dados:", error);
    } finally {
        setLoading(false);
    }
};

    // const togglePresenca = (alunoId: number) => {
    //     setFrequencia(prev => ({ ...prev, [alunoId]: !prev[alunoId] }));
    // };

    const togglePresenca = (alunoId: number) => {
    setFrequencia(prev => {
        const novoEstado = { ...prev };
        novoEstado[alunoId] = !novoEstado[alunoId];
        return novoEstado;
    });
};

    const salvarChamada = async () => {
        setSalvando(true);
        try {
            const registros: RegistroFrequencia[] = alunos.map(a => ({
                alunoId: a.id,
                presente: frequencia[a.id]
            }));

            await escolaService.registrarFrequencia({
                turmaId: turmaSelecionada,
                data: dataChamada,
                presencas: registros
            });

            Swal.fire({ icon: 'success', title: 'Salvo!', text: 'Chamada registrada.', timer: 2000 });
        } catch (error) {
            Swal.fire('Erro', 'Falha ao salvar.', 'error');
        } finally {
            setSalvando(false);
        }
    };

    

    return (
        <div className="p-4 animate__animated animate__fadeIn">
            {/* Header */}
            <div className="d-flex align-items-center justify-content-between mb-4">
                <div className="d-flex align-items-center gap-3">
                    <div className="bg-success text-white p-3 rounded-3 shadow-sm">
                        <ClipboardCheck size={32} />
                    </div>
                    <div>
                        <h3 className="mb-0 fw-bold text-dark">Chamada Digital</h3>
                        <p className="text-muted mb-0">Controle de frequência diária por turma</p>
                    </div>
                </div>
                <div className="d-flex gap-2">
                    <input 
                        type="date" 
                        className="form-control" 
                        value={dataChamada}
                        onChange={(e) => setDataChamada(e.target.value)}
                    />
                </div>
            </div>

            {/* Seleção de Turma */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">
                    <div className="row align-items-end g-3">
                        <div className="col-md-5">
                            <label className="form-label fw-bold small text-muted text-uppercase">Selecione a Turma</label>
                            <div className="input-group">
                                <span className="input-group-text bg-white"><Users size={18} className="text-primary"/></span>
                                <select 
                                    className="form-select border-start-0"
                                    value={turmaSelecionada}
                                    onChange={(e) => setTurmaSelecionada(e.target.value)}
                                >
                                    <option value="">Escolha uma turma...</option>
                                    {turmas.map(t => (
                                        <option key={t.id} value={t.id}>{t.nome} - {t.turno}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="col-md-7 text-end">
                            {turmaSelecionada && (
                                <div className="btn-group shadow-sm">
                                    <button className="btn btn-outline-success btn-sm px-3" onClick={() => marcarTodos(true)}>Marcar Todos Presentes</button>
                                    <button className="btn btn-outline-danger btn-sm px-3" onClick={() => marcarTodos(false)}>Marcar Todos com Falta</button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Listagem de Alunos */}
            {loading ? (
                <div className="text-center py-5">
                    <Loader2 size={48} className="spinner-border text-primary animate-spin" />
                    <p className="mt-3 text-muted">Carregando lista de alunos...</p>
                </div>
            ) : turmaSelecionada ? (
                <div className="card border-0 shadow-sm">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="ps-4 py-3" style={{ width: '100px' }}>Foto</th>
                                    <th>Nome do Aluno</th>
                                    <th>Status de Matrícula</th>
                                    <th className="text-center">Frequência</th>
                                </tr>
                            </thead>
                            <tbody>
                                {alunos.length > 0 ? alunos.map((aluno) => (
                                    <tr key={aluno.id}>
                                        <td className="ps-4">
                                            <div className="bg-light rounded-circle d-flex align-items-center justify-content-center" style={{ width: 45, height: 45 }}>
                                                <span className="text-primary fw-bold small">{aluno.nome.charAt(0)}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="fw-bold">{aluno.nome}</div>
                                            <small className="text-muted">RA: {aluno.registroAcademico}</small>
                                        </td>
                                        <td>
                                            <span className="badge bg-success-subtle text-success border border-success px-2">
                                                {aluno.statusMatricula}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                        <div 
                                            className="btn-group rounded-pill overflow-hidden border"
                                            style={{ cursor: 'pointer' }}
                                        >
                                            {/* BOTÃO PRESENTE (P) */}
                                            <div 
                                                className={`px-3 py-2 ${frequencia[aluno.id] === true ? 'bg-success text-white' : 'bg-white text-muted'}`}
                                                onClick={() => togglePresenca(aluno.id)}
                                            >
                                                <CheckCircle size={16} /> <small className="fw-bold">P</small>
                                            </div>
                                            
                                            {/* BOTÃO FALTA (F) */}
                                            <div 
                                                className={`px-3 py-2 ${frequencia[aluno.id] === false ? 'bg-danger text-white' : 'bg-white text-muted'}`}
                                                onClick={() => togglePresenca(aluno.id)}
                                            >
                                                <XCircle size={16} /> <small className="fw-bold">F</small>
                                            </div>
                                        </div>
                                    </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={4} className="text-center py-5">
                                            <AlertTriangle size={32} className="text-warning mb-2" />
                                            <p className="text-muted">Nenhum aluno ativo encontrado nesta turma.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    
                    <div className="card-footer bg-white p-4 border-top-0 text-end">
                        <button 
                            className="btn btn-primary px-5 py-3 fw-bold shadow"
                            style={{ backgroundColor: '#1a365d', border: 'none' }}
                            onClick={salvarChamada}
                            disabled={salvando || alunos.length === 0}
                        >
                            {salvando ? (
                                <><Loader2 size={20} className="me-2 animate-spin" /> SALVANDO...</>
                            ) : (
                                <><Save size={20} className="me-2" /> FINALIZAR CHAMADA</>
                            )}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="text-center py-5 border-2 border-dashed rounded-3 bg-light">
                    <Users size={48} className="text-muted mb-3 opacity-25" />
                    <h5 className="text-muted">Aguardando seleção de turma para iniciar a chamada.</h5>
                </div>
            )}
        </div>
    );
};

export default ChamadaDigital;