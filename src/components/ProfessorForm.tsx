import React, { useState, useEffect } from 'react';
import { Save, X } from 'lucide-react';
import type { Professor } from '../types';
import { escolaService } from '../services/escolaService';
import Swal from 'sweetalert2';

interface Props {
    professorParaEditar?: Professor;
    onClose: () => void;
    onSuccess: () => void;
}

const ProfessorForm: React.FC<Props> = ({ professorParaEditar, onClose, onSuccess }) => {
    const [disciplinas, setDisciplinas] = useState<any[]>([]);
    const [loadingDisciplinas, setLoadingDisciplinas] = useState(true);

    const [formData, setFormData] = useState<Partial<Professor>>(
        professorParaEditar ?? {
            nome: '', 
            cpf: '', 
            email: '', 
            telefone: '',
            especializacao: '', 
            dataContratacao: new Date().toISOString().split('T')[0],
            status: 'Ativo'
        }
    );

    useEffect(() => {
        carregarDisciplinas();
    }, []);

    const carregarDisciplinas = async () => {
        try {
            // Supondo que você criou este método no seu escolaService
            const res = await escolaService.getDisciplinas(); 
            setDisciplinas(res.data || res);
        } catch (error) {
            console.error("Erro ao carregar disciplinas:", error);
        } finally {
            setLoadingDisciplinas(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (professorParaEditar?.id) {
                await escolaService.updateProfessor(professorParaEditar.id, formData as Professor);
            } else {
                await escolaService.createProfessor(formData as Professor);
            }
            Swal.fire({
                icon: 'success',
                title: 'Sucesso!',
                text: 'Dados do professor salvos com sucesso.',
                timer: 2000,
                showConfirmButton: false
            });
            onSuccess();
        } catch (error) {
            console.error("Erro ao salvar professor:", error);
            Swal.fire('Erro', 'Falha ao salvar professor. Verifique a conexão com a API.', 'error');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="row g-3 animate__animated animate__fadeIn">
            <div className="col-md-6">
                <label className="form-label small fw-bold text-secondary">Nome Completo</label>
                <input 
                    type="text" 
                    className="form-control" 
                    value={formData.nome} 
                    onChange={e => setFormData({...formData, nome: e.target.value})} 
                    required 
                    placeholder="Ex: João da Silva"
                />
            </div>
            <div className="col-md-3">
                <label className="form-label small fw-bold text-secondary">CPF</label>
                <input 
                    type="text" 
                    className="form-control" 
                    value={formData.cpf} 
                    onChange={e => setFormData({...formData, cpf: e.target.value})} 
                    required 
                    placeholder="000.000.000-00"
                />
            </div>
            <div className="col-md-3">
                <label className="form-label small fw-bold text-secondary">Especialização</label>
                <select 
                    className="form-select" 
                    value={formData.especializacao} 
                    onChange={e => setFormData({...formData, especializacao: e.target.value})} 
                    required
                    disabled={loadingDisciplinas}
                >
                    <option value="">{loadingDisciplinas ? 'Carregando...' : 'Selecione...'}</option>
                    {disciplinas.map((disc) => (
                        <option key={disc.id} value={disc.nome}>
                            {disc.nome}
                        </option>
                    ))}
                </select>
            </div>
            <div className="col-md-4">
                <label className="form-label small fw-bold text-secondary">E-mail Institucional</label>
                <input 
                    type="email" 
                    className="form-control" 
                    value={formData.email} 
                    onChange={e => setFormData({...formData, email: e.target.value})} 
                    placeholder="professor@beijaflor.com"
                />
            </div>
            <div className="col-md-4">
                <label className="form-label small fw-bold text-secondary">Telefone / WhatsApp</label>
                <input 
                    type="text" 
                    className="form-control" 
                    value={formData.telefone} 
                    onChange={e => setFormData({...formData, telefone: e.target.value})} 
                    placeholder="(00) 00000-0000"
                />
            </div>
            <div className="col-md-4">
                <label className="form-label small fw-bold text-secondary">Status Administrativo</label>
                <select 
                    className="form-select" 
                    value={formData.status} 
                    onChange={e => setFormData({...formData, status: e.target.value as any})}
                >
                    <option value="Ativo">Ativo</option>
                    <option value="Afastado">Afastado</option>
                    <option value="Desligado">Desligado</option>
                </select>
            </div>
            <div className="col-12 d-flex justify-content-end gap-2 mt-4 border-top pt-3">
                <button type="button" className="btn btn-light px-4 fw-bold" onClick={onClose}>
                    <X size={18} className="me-2" /> Cancelar
                </button>
                <button type="submit" className="btn btn-primary px-4 fw-bold" style={{ backgroundColor: '#1a365d', border: 'none' }}>
                    <Save size={18} className="me-2" /> Salvar Professor
                </button>
            </div>
        </form>
    );
};

export default ProfessorForm;