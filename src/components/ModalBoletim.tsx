import React, { useState, useEffect } from 'react';
import { GraduationCap, Loader2, X } from 'lucide-react';
import api from '../services/api';

interface ModalBoletimProps {
    isOpen: boolean;
    onClose: () => void;
}

const ModalBoletim: React.FC<ModalBoletimProps> = ({ isOpen, onClose }) => {
    const [alunos, setAlunos] = useState<any[]>([]);
    const [notas, setNotas] = useState<any[]>([]);
    const [alunoNome, setAlunoNome] = useState('');
    const [loading, setLoading] = useState(false);
    const [listaCompletaBoletins, setListaCompletaBoletins] = useState<any[]>([]);

    useEffect(() => {
        if (isOpen) {
            carregarAlunos();
        } else {
            // Limpa tudo ao fechar a modal
            setNotas([]);
            setListaCompletaBoletins([]);
            setAlunoNome('');
        }
    }, [isOpen]);

    const carregarAlunos = async () => {
        const res = await api.get('/Alunos');
        const unicos = Array.from(new Map(res.data.map((a: any) => [a.id, a])).values());
        setAlunos(unicos);
    };

    const buscarNotas = async (id: string, nome: string) => {
        setListaCompletaBoletins([]); 
        setLoading(true);
        setAlunoNome(nome);
        const res = await api.get(`/Notas/aluno/${id}`);
        setNotas(res.data);
        setLoading(false);
    };

    const carregarTodosBoletins = async () => {
        setNotas([]); 
        setLoading(true);
        const dadosCompletos = [];
        for (const aluno of alunos) {
            try {
                const res = await api.get(`/Notas/aluno/${aluno.id}`);
                dadosCompletos.push({ nome: aluno.nome, notas: res.data });
            } catch (e) {
                console.error("Erro ao buscar notas do aluno", aluno.nome);
            }
        }
        setListaCompletaBoletins(dadosCompletos);
        setLoading(false);
    };

    const handleSelectChange = (e: string) => {
        if (e === "TODOS") {
            carregarTodosBoletins();
        } else if (e === "") {
            setNotas([]);
            setListaCompletaBoletins([]);
        } else {
            const selected = alunos.find(a => a.id == e);
            if (selected) buscarNotas(selected.id, selected.nome);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
            <div className="modal-dialog modal-lg">
                <div className="modal-content shadow-lg border-0" style={{ borderRadius: '20px', overflow: 'hidden' }}>
                    <div className="modal-header d-print-none text-white" style={{ background: 'linear-gradient(135deg, #1a365d 0%, #2a4365 100%)' }}>
                        <h5 className="modal-title fw-bold d-flex align-items-center">
                            <GraduationCap className="me-2" /> Central de Boletins
                        </h5>
                        <button className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>

                    <div className="modal-body p-4 bg-light">
                        <div className="row mb-4 d-print-none">
                            <div className="col-md-12">
                                <select className="form-select form-select-lg border-primary shadow-sm" onChange={(e) => handleSelectChange(e.target.value)}>
                                    <option value="">Selecione um aluno ou Todos...</option>
                                    <option value="TODOS" className="fw-bold text-primary">-- TODOS OS ALUNOS --</option>
                                    {alunos.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}
                                </select>
                            </div>
                        </div>

                        {loading && <div className="text-center p-5"><Loader2 className="animate-spin text-primary" size={40} /></div>}

                        {/* Visualização de Aluno Único */}
                        {notas.length > 0 && (
                            <div className="boletim-premium p-5 border shadow-sm bg-white" style={{ borderRadius: '15px' }}>
                                <div className="text-center mb-4">
                                    <h1 className="fw-bold text-uppercase" style={{ color: '#1a365d' }}>SGE Beija-Flor</h1>
                                    <h4 className="text-muted">Relatório de Desempenho Acadêmico</h4>
                                    <div className="text-start mt-4 border-bottom pb-2"><strong>Aluno:</strong> {alunoNome}</div>
                                </div>
                                <table className="table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr className="text-uppercase"><th className="py-3">Disciplina</th><th className="text-center">1º</th><th className="text-center">2º</th><th className="text-center">3º</th><th className="text-center">4º</th><th className="text-center">Média</th><th className="text-center">Situação</th></tr>
                                    </thead>
                                    <tbody>
                                        {notas.map((n: any, idx: number) => (
                                            <tr key={idx}>
                                                <td className="fw-semibold">{n.disciplina}</td>
                                                <td className="text-center">{n.bimestre1}</td><td className="text-center">{n.bimestre2}</td>
                                                <td className="text-center">{n.bimestre3}</td><td className="text-center">{n.bimestre4}</td>
                                                <td className="text-center fw-bold">{n.mediaFinal}</td>
                                                <td className="text-center">
                                                    <span className={`badge rounded-pill ${n.mediaFinal >= 6 ? 'bg-success' : 'bg-warning'}`}>
                                                        {n.mediaFinal >= 6 ? 'Aprovado' : 'Recuperação'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Renderização de todos os boletins */}
                        {listaCompletaBoletins.map((item, index) => (
                            <div key={index} className="boletim-premium p-4 border shadow-sm mb-4 bg-white" style={{ borderRadius: '15px', pageBreakAfter: 'always' }}>
                                <div className="text-center mb-3">
                                    <h1 className="fw-bold text-primary">SGE Beija-Flor</h1>
                                    <p>Boletim Escolar - Aluno: {item.nome}</p>
                                </div>
                                <table className="table table-bordered">
                                    <thead className="table-light">
                                        <tr><th>Disciplina</th><th className="text-center">1º</th><th className="text-center">2º</th><th className="text-center">3º</th><th className="text-center">4º</th><th className="text-center">Média</th><th className="text-center">Situação</th></tr>
                                    </thead>
                                    <tbody>
                                        {item.notas.map((n: any, i: number) => (
                                            <tr key={i}>
                                                <td>{n.disciplina}</td>
                                                <td className="text-center">{n.bimestre1}</td>
                                                <td className="text-center">{n.bimestre2}</td>
                                                <td className="text-center">{n.bimestre3}</td>
                                                <td className="text-center">{n.bimestre4}</td>
                                                <td className="text-center">{n.mediaFinal}</td>
                                                <td className="text-center">
                                                    <span className={`badge ${n.mediaFinal >= 6 ? 'bg-success' : 'bg-warning'}`}>
                                                        {n.mediaFinal >= 6 ? 'Aprovado' : 'Recuperação'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ))}
                    </div>
                    
                    <div className="modal-footer d-print-none bg-light p-3">
                        <button className="btn btn-secondary px-4" onClick={onClose}>Fechar</button>
                        <button className="btn btn-primary px-4" onClick={() => window.print()}>Imprimir Boletim</button>
                    </div>
                </div>
            </div>
            
            <style>{`
                @media print {
                    .modal-dialog { max-width: 95% !important; margin: 10px auto !important; }
                    .d-print-none { display: none !important; }
                    body * { visibility: hidden; }
                    .modal-content, .modal-content * { visibility: visible; }
                    .modal-content { position: absolute; left: 0; top: 0; width: 100%; border: none !important; }
                }
            `}</style>
        </div>
    );
};

export default ModalBoletim;