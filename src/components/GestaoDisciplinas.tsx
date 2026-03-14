import React, { useState, useEffect } from 'react';
import { escolaService } from '../services/escolaService';
import { BookOpen, Plus, Trash2, Save } from 'lucide-react';
import Swal from 'sweetalert2';

const GestaoDisciplinas: React.FC = () => {
    const [disciplinas, setDisciplinas] = useState<any[]>([]);
    const [nome, setNome] = useState('');

    useEffect(() => { carregar(); }, []);

    const carregar = async () => {
        const res = await escolaService.getDisciplinas();
        setDisciplinas(res.data);
    };

    const salvar = async () => {
        if (!nome) return;
        await escolaService.createDisciplina({ nome });
        setNome('');
        carregar();
    };

    return (
        <div className="container-fluid p-4">
            <div className="card border-0 shadow-sm p-4">
                <h4 className="fw-bold mb-4 d-flex align-items-center"><BookOpen className="me-2 text-primary" /> Disciplinas Cadastradas</h4>
                
                <div className="d-flex gap-3 mb-4">
                    <input className="form-control" placeholder="Nome da nova disciplina..." value={nome} onChange={e => setNome(e.target.value)} />
                    <button className="btn btn-primary" onClick={salvar}><Plus size={20} /></button>
                </div>

                <table className="table">
                    <tbody>
                        {disciplinas.map(d => (
                            <tr key={d.id}>
                                <td>{d.nome}</td>
                                <td className="text-end">
                                    <button className="btn btn-link text-danger" onClick={async () => {
                                        await escolaService.deleteDisciplina(d.id);
                                        carregar();
                                    }}><Trash2 size={18} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default GestaoDisciplinas;