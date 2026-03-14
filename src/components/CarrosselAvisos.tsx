import React, { useState, useEffect } from 'react';
import { escolaService } from '../services/escolaService';
import type { Aviso } from '../types';
import { Megaphone, Calendar, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';

const CarrosselAvisos: React.FC = () => {
    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        carregarAvisos();
    }, []);

    const carregarAvisos = async () => {
        try {
            const res = await escolaService.getAvisos();
            // Filtra apenas avisos para Dashboard ou Todos que estejam ativos
            const filtrados = res.data.filter(a => 
                (a.destino === 'Dashboard' || a.destino === 'Todos') && a.ativo
            );
            setAvisos(filtrados);
        } catch (error) {
            console.error("Erro ao carregar avisos do carrossel", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="text-center p-4"><div className="spinner-border text-primary" role="status"></div></div>;
    
    if (avisos.length === 0) return null; // Não mostra nada se não houver avisos

    return (
        <div className="card border-0 shadow-sm overflow-hidden mb-4" style={{ borderRadius: '15px', background: '#fff' }}>
            <div className="card-header bg-white border-0 py-3 d-flex align-items-center gap-2">
                <Megaphone size={20} className="text-primary" />
                <h6 className="fw-bold m-0 text-dark">Comunicados Oficiais</h6>
            </div>

            <div id="carouselAvisos" className="carousel slide" data-bs-ride="carousel">
                <div className="carousel-inner">
                    {avisos.map((aviso, index) => (
                        <div key={aviso.id} className={`carousel-item ${index === 0 ? 'active' : ''}`} data-bs-interval="5000">
                            <div className="p-4" style={{ minHeight: '160px', borderLeft: `5px solid ${aviso.prioridade === 'Alta' ? '#dc3545' : aviso.prioridade === 'Normal' ? '#0d6efd' : '#6c757d'}` }}>
                                <div className="d-flex justify-content-between align-items-start mb-2">
                                    <h5 className="fw-bold text-dark mb-1">{aviso.titulo}</h5>
                                    <span className={`badge ${aviso.prioridade === 'Alta' ? 'bg-danger' : 'bg-light text-dark border'}`}>
                                        {aviso.prioridade}
                                    </span>
                                </div>
                                <p className="text-muted mb-3" style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>
                                    {aviso.mensagem}
                                </p>
                                <div className="d-flex align-items-center gap-2 text-muted small">
                                    <Calendar size={14} />
                                    <span>Publicado em: {new Date(aviso.dataPublicacao).toLocaleDateString('pt-BR')}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Controles se houver mais de um aviso */}
                {avisos.length > 1 && (
                    <>
                        <button className="carousel-control-prev" type="button" data-bs-target="#carouselAvisos" data-bs-slide="prev" style={{ width: '5%' }}>
                            <ChevronLeft className="text-dark" size={24} />
                        </button>
                        <button className="carousel-control-next" type="button" data-bs-target="#carouselAvisos" data-bs-slide="next" style={{ width: '5%' }}>
                            <ChevronRight className="text-dark" size={24} />
                        </button>
                        
                        <div className="carousel-indicators mb-0" style={{ position: 'relative', bottom: '10px' }}>
                            {avisos.map((_, index) => (
                                <button 
                                    key={index}
                                    type="button" 
                                    data-bs-target="#carouselAvisos" 
                                    data-bs-slide-to={index} 
                                    className={`${index === 0 ? 'active' : ''} bg-secondary`}
                                    aria-current={index === 0 ? 'true' : 'false'}
                                ></button>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default CarrosselAvisos;