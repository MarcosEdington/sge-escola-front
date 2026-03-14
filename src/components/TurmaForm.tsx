import React, { useState } from 'react';
import { escolaService } from '../services/escolaService';
import type { Turma } from '../types';
import { Save, X } from 'lucide-react';
import Swal from 'sweetalert2';

interface TurmaFormProps {
    turmaParaEditar?: Turma;
    onClose: () => void;
    onSuccess: () => void;
}

const TurmaForm: React.FC<TurmaFormProps> = ({ turmaParaEditar, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        nome: turmaParaEditar?.nome || '',
        anoLetivo: turmaParaEditar?.anoLetivo || '2026',
        turno: turmaParaEditar?.turno || 'Matutino',
        capacidade: turmaParaEditar?.capacidade || 30,
        alunosIds: turmaParaEditar?.alunosIds || []
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (turmaParaEditar) {
                await escolaService.updateTurma(turmaParaEditar.id, formData);
                Swal.fire('Sucesso', 'Turma atualizada!', 'success');
            } else {
                await escolaService.createTurma(formData);
                Swal.fire('Sucesso', 'Turma criada!', 'success');
            }
            onSuccess();
            onClose();
        } catch (error) {
            Swal.fire('Erro', 'Não foi possível salvar a turma.', 'error');
        }
    };

    return (
        <div className="p-4 bg-white rounded-4 shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="fw-bold m-0">{turmaParaEditar ? 'Editar Turma' : 'Nova Turma'}</h5>
                <button className="btn btn-light rounded-circle" onClick={onClose}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-6">
                    <label className="form-label small fw-bold">Nome da Turma</label>
                    <input type="text" className="form-control" placeholder="Ex: 1º Ano A" required
                        value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} />
                </div>
                <div className="col-md-3">
                    <label className="form-label small fw-bold">Ano Letivo</label>
                    <input type="text" className="form-control" value={formData.anoLetivo}
                        onChange={e => setFormData({...formData, anoLetivo: e.target.value})} />
                </div>
                <div className="col-md-3">
                    <label className="form-label small fw-bold">Capacidade (Vagas)</label>
                    <input type="number" className="form-control" required
                        value={formData.capacidade} onChange={e => setFormData({...formData, capacidade: parseInt(e.target.value)})} />
                </div>
                <div className="col-md-12">
                    <label className="form-label small fw-bold">Turno</label>
                    <select className="form-select" value={formData.turno}
                        onChange={e => setFormData({...formData, turno: e.target.value})}>
                        <option value="Matutino">Matutino</option>
                        <option value="Vespertino">Vespertino</option>
                        <option value="Noturno">Noturno</option>
                    </select>
                </div>

                <div className="col-12 text-end mt-4 pt-3 border-top">
                    <button type="submit" className="btn btn-primary px-4 fw-bold" style={{ backgroundColor: '#1a365d' }}>
                        <Save size={18} className="me-2" /> Salvar Turma
                    </button>
                </div>
            </form>
        </div>
    );
};

export default TurmaForm;