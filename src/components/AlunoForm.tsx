import React, { useState } from 'react';
import { escolaService } from '../services/escolaService';
import type { Aluno } from '../types';
import { Save, X, DollarSign } from 'lucide-react';
import Swal from 'sweetalert2';

interface AlunoFormProps {
    alunoParaEditar?: Aluno;
    onClose: () => void;
    onSuccess: () => void;
    aluno?: any;
    gerarMensalidadesParaAluno?: any;
}

const AlunoForm: React.FC<AlunoFormProps> = ({ alunoParaEditar, onClose, onSuccess, aluno, gerarMensalidadesParaAluno }) => {
    const [formData, setFormData] = useState({
        nome: alunoParaEditar?.nome || '',
        registroAcademico: alunoParaEditar?.registroAcademico || '',
        cpf: alunoParaEditar?.cpf || '',
        email: alunoParaEditar?.email || '',
        senha: '',
        nomePai: alunoParaEditar?.nomePai || '',
        nomeMae: alunoParaEditar?.nomeMae || '',
        nomeResponsavel: alunoParaEditar?.nomeResponsavel || '',
        telefone1: alunoParaEditar?.telefone1 || '',
        telefone2: alunoParaEditar?.telefone2 || '',
        statusMatricula: alunoParaEditar?.statusMatricula || 'Ativo',
        possuiPendenciaDocumental: alunoParaEditar?.possuiPendenciaDocumental || false,
        documentosPendentes: alunoParaEditar?.documentosPendentes || '',
        outrosDocumentos: '' // Estado para o input de texto de "Outros"
    });

    // Função para lidar com a mudança das checkboxes
    const handleCheckboxChange = (doc: string, checked: boolean) => {
        let lista = formData.documentosPendentes.split(', ').filter(item => item !== "" && item !== "Outros");
        if (checked) {
            lista.push(doc);
        } else {
            lista = lista.filter(item => item !== doc);
        }
        setFormData({...formData, documentosPendentes: lista.join(', ') });
    };

    const handleOutrosChange = (checked: boolean, valor: string) => {
        let lista = formData.documentosPendentes.split(', ').filter(item => item !== "");
        if (checked) {
            lista.push("Outros");
            setFormData({...formData, documentosPendentes: lista.join(', '), outrosDocumentos: valor });
        } else {
            lista = lista.filter(item => item !== "Outros");
            setFormData({...formData, documentosPendentes: lista.join(', '), outrosDocumentos: '' });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Se "Outros" estiver na lista, concatena o valor do input extra
            let finalDocs = formData.documentosPendentes;
            if (finalDocs.includes("Outros") && formData.outrosDocumentos) {
                finalDocs = finalDocs.replace("Outros", formData.outrosDocumentos);
            }

            const payload = { ...formData, documentosPendentes: finalDocs };

            if (alunoParaEditar) {
                await escolaService.updateAluno(alunoParaEditar.id, { ...payload, id: alunoParaEditar.id });
            } else {
                await escolaService.createAluno(payload);
            }

            Swal.fire({
                icon: 'success',
                title: 'Sucesso',
                text: 'Dados guardados no SGE Beija-Flor!',
                confirmButtonColor: '#1a365d'
            });
            onSuccess();
        } catch (error) {
            console.error("Erro na comunicação com a API C#:", error);
            Swal.fire({
                icon: 'error',
                title: 'Erro',
                text: 'Falha ao comunicar com o servidor.',
                confirmButtonColor: '#1a365d'
            });
        }
    };

    return (
        <div className="card border-0 shadow-sm p-4 animate__animated animate__fadeIn">
            <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
                <div>
                    <h5 className="fw-bold m-0" style={{ color: '#1a365d' }}>
                        {alunoParaEditar ? `Editar Aluno: ${alunoParaEditar.nome}` : 'Cadastrar Novo Aluno'}
                    </h5>
                    <p className="text-muted small m-0">Preencha as informações operacionais abaixo</p>
                </div>
                <button className="btn btn-light btn-sm" onClick={onClose}>
                    <X size={20} />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-6">
                    <label className="form-label small fw-bold">Nome Completo</label>
                    <input type="text" className="form-control" required value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} />
                </div>
                <div className="col-md-6">
                    <label className="form-label small fw-bold">RA (Registro Acadêmico)</label>
                    <input type="text" className="form-control" required value={formData.registroAcademico} onChange={e => setFormData({...formData, registroAcademico: e.target.value})} />
                </div>
                
                {/* Linha Alinhada: Senha e Nome do Pai */}
                <div className="col-md-6">
                    <label className="form-label small fw-bold">Senha de Acesso</label>
                    <input type="password" className="form-control" onChange={e => setFormData({...formData, senha: e.target.value})} />
                </div>
                <div className="col-md-6">
                    <label className="form-label small fw-bold">Nome do Pai</label>
                    <input className="form-control" value={formData.nomePai} onChange={e => setFormData({...formData, nomePai: e.target.value})} />
                </div>

                <div className="col-md-4">
                    <label className="form-label small fw-bold">Nome da Mãe</label>
                    <input className="form-control" value={formData.nomeMae} onChange={e => setFormData({...formData, nomeMae: e.target.value})} />
                </div>
                <div className="col-md-4">
                    <label className="form-label small fw-bold">Nome do Responsável</label>
                    <input type="text" className="form-control" required value={formData.nomeResponsavel} onChange={e => setFormData({...formData, nomeResponsavel: e.target.value})} />
                </div>
                <div className="col-md-4">
                    <label className="form-label small fw-bold">CPF</label>
                    <input type="text" className="form-control" value={formData.cpf} onChange={e => setFormData({...formData, cpf: e.target.value})} />
                </div>
                
                <div className="col-md-6">
                    <label className="form-label small fw-bold">Telefone 1</label>
                    <input className="form-control" value={formData.telefone1} onChange={e => setFormData({...formData, telefone1: e.target.value})} />
                </div>
                <div className="col-md-6">
                    <label className="form-label small fw-bold">Telefone 2</label>
                    <input className="form-control" value={formData.telefone2} onChange={e => setFormData({...formData, telefone2: e.target.value})} />
                </div>

                <div className="col-md-12">
                    <label className="form-label small fw-bold">E-mail</label>
                    <input type="email" className="form-control" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>

                <div className="col-md-6">
                    <label className="form-label small fw-bold">Status</label>
                    <select className="form-select" value={formData.statusMatricula} onChange={e => setFormData({...formData, statusMatricula: e.target.value})}>
                        <option value="Ativo">Ativo</option>
                        <option value="Trancado">Trancado</option>
                        <option value="Evadido">Evadido</option>
                    </select>
                </div>
                <div className="col-md-6">
                    <label className="form-label small fw-bold">Pendência Doc.</label>
                    <select className="form-select" value={formData.possuiPendenciaDocumental.toString()} onChange={e => setFormData({...formData, possuiPendenciaDocumental: e.target.value === 'true'})}>
                        <option value="false">Não</option>
                        <option value="true">Sim</option>
                    </select>
                </div>

                {formData.possuiPendenciaDocumental && (
                    <div className="col-12 p-3 bg-light border rounded">
                        <label className="form-label small fw-bold">Quais documentos estão pendentes?</label>
                        <div className="d-flex flex-wrap gap-3 mb-2">
                            <label><input type="checkbox" checked={formData.documentosPendentes.includes("RG")} onChange={e => handleCheckboxChange("RG", e.target.checked)} /> RG</label>
                            <label><input type="checkbox" checked={formData.documentosPendentes.includes("CPF")} onChange={e => handleCheckboxChange("CPF", e.target.checked)} /> CPF</label>
                            <label><input type="checkbox" checked={formData.documentosPendentes.includes("Comprovante de Residência")} onChange={e => handleCheckboxChange("Comprovante de Residência", e.target.checked)} /> Comprovante Residência</label>
                            <label><input type="checkbox" checked={formData.documentosPendentes.includes("Outros")} onChange={e => handleOutrosChange(e.target.checked, formData.outrosDocumentos)} /> Outros</label>
                        </div>
                        {formData.documentosPendentes.includes("Outros") && (
                            <input className="form-control mt-2" placeholder="Descreva o documento..." value={formData.outrosDocumentos} onChange={e => setFormData({...formData, outrosDocumentos: e.target.value})} />
                        )}
                    </div>
                )}

                <div className="col-12 text-end mt-4 pt-3 border-top">
                    <button type="button" className="btn btn-sm btn-outline-success me-2" title="Gerar Financeiro" onClick={() => gerarMensalidadesParaAluno && gerarMensalidadesParaAluno(aluno)}>
                        <DollarSign size={16} />
                    </button>
                    <button type="button" className="btn btn-light me-2 fw-bold" onClick={onClose}>Cancelar</button>
                    <button type="submit" className="btn btn-primary px-4 fw-bold" style={{ backgroundColor: '#1a365d', border: 'none' }}>
                        <Save size={18} className="me-2" /> {alunoParaEditar ? 'Atualizar Aluno' : 'Salvar Aluno'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AlunoForm;