import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, Settings, Loader2 } from 'lucide-react';
import { escolaService } from '../services/escolaService';
import type { ConfiguracaoHorario } from '../types';
import Swal from 'sweetalert2';

const ConfiguracoesUnidade: React.FC = () => {
    const [horarios, setHorarios] = useState<ConfiguracaoHorario[]>([]);
    const [loading, setLoading] = useState(true);
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        carregarConfigs();
    }, []);

    const carregarConfigs = async () => {
        try {
            const res = await escolaService.getConfigHorarios();
            setHorarios(res.data);
        } catch (error) {
            console.error(error);
            Swal.fire('Erro', 'Não foi possível carregar as configurações.', 'error');
        } finally {
            setLoading(false);
        }
    };

            const adicionarHorario = () => {
            const novo: ConfiguracaoHorario = {
                id: 0, // Mude de Date.now() para 0
                label: `${horarios.length + 1}ª Aula`,
                inicio: '00:00',
                fim: '00:00',
                ativo: true
            };
            setHorarios([...horarios, novo]);
        };

    const removerHorario = (id: number) => {
        setHorarios(horarios.filter(h => h.id !== id));
    };

    const salvar = async () => {
    setSalvando(true);
    try {
        // O nome aqui deve ser igual ao criado no escolaService.ts
        await escolaService.updateConfigHorarios(horarios); 
        Swal.fire('Sucesso', 'Configurações salvas!', 'success');
    } catch (error) {
        console.error(error);
        Swal.fire('Erro', 'Falha ao salvar configurações.', 'error');
    } finally {
        setSalvando(false);
    }
};

    if (loading) return <div className="p-5 text-center"><Loader2 className="spinner-border" /> Carregando...</div>;

    return (
        <div className="card border-0 shadow-sm animate__animated animate__fadeIn">
            <div className="card-header bg-white border-bottom-0 pt-4 px-4 d-flex align-items-center gap-2">
                <Settings className="text-primary" />
                <h5 className="mb-0 fw-bold">Configurações de Horários (Tempos)</h5>
            </div>
            <div className="card-body p-4">
                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-light">
                            <tr>
                                <th>Rótulo (Ex: 1ª Aula)</th>
                                <th>Início</th>
                                <th>Fim</th>
                                <th className="text-end">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {horarios.map((h, index) => (
                                <tr key={h.id}>
                                    <td>
                                        <input 
                                            type="text" className="form-control form-control-sm" 
                                            value={h.label} 
                                            onChange={e => {
                                                const newArr = [...horarios];
                                                newArr[index].label = e.target.value;
                                                setHorarios(newArr);
                                            }}
                                        />
                                    </td>
                                    <td>
                                        <input 
                                            type="time" className="form-control form-control-sm" 
                                            value={h.inicio} 
                                            onChange={e => {
                                                const newArr = [...horarios];
                                                newArr[index].inicio = e.target.value;
                                                setHorarios(newArr);
                                            }}
                                        />
                                    </td>
                                    <td>
                                        <input 
                                            type="time" className="form-control form-control-sm" 
                                            value={h.fim} 
                                            onChange={e => {
                                                const newArr = [...horarios];
                                                newArr[index].fim = e.target.value;
                                                setHorarios(newArr);
                                            }}
                                        />
                                    </td>
                                    <td className="text-end">
                                        <button className="btn btn-link text-danger p-0" onClick={() => removerHorario(h.id)}>
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="d-flex justify-content-between mt-4">
                    <button className="btn btn-outline-primary fw-bold px-4" onClick={adicionarHorario}>
                        <Plus size={18} /> Adicionar Tempo
                    </button>
                    <button 
                        className="btn btn-primary fw-bold px-5" 
                        onClick={salvar} 
                        disabled={salvando}
                        style={{ backgroundColor: '#1a365d' }}
                    >
                        {salvando ? <Loader2 className="me-2 animate-spin" size={18} /> : <Save size={18} className="me-2" />}
                        Salvar Alterações
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfiguracoesUnidade;