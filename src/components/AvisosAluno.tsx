import React, { useState, useEffect, useRef } from 'react';
import { escolaService } from '../services/escolaService';
import type { Aviso } from '../types';
import { Carousel } from 'bootstrap';
import { Bell } from 'lucide-react';

const AvisosAluno: React.FC = () => {
    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const carouselRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        carregarAvisos();
    }, []);

    useEffect(() => {
        if (avisos.length > 0 && carouselRef.current) {
            new Carousel(carouselRef.current, { interval: 5000, ride: 'carousel' });
        }
    }, [avisos]);

    const carregarAvisos = async () => {
        try {
            const res = await escolaService.getAvisos();
            const filtrados = res.data.filter((a: any) => 
                (a.destino === 'Aluno' || a.destino === 'Todos' || a.destino === 'Portal') && a.ativo
            );
            setAvisos(filtrados);
        } catch (error) {
            console.error("Erro ao carregar avisos do aluno", error);
        }
    };

    if (avisos.length === 0) return null;

    // Função auxiliar para definir cores baseada na prioridade
    const getColors = (prioridade: string) => {
        if (prioridade === 'Alta') return { border: '#dc3545', bg: '#fdf2f2' };
        if (prioridade === 'Informativo') return { border: '#6c757d', bg: '#f8f9fa' };
        return { border: '#1a365d', bg: '#ebf4ff' }; // Azul padrão
    };

    return (
        <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px', overflow: 'hidden' }}>
            <div className="card-body p-0 d-flex align-items-center">
                
                <div className="d-flex align-items-center w-100 p-3" style={{ minHeight: '100px' }}>
                    <Bell className="ms-2 me-3 text-primary flex-shrink-0" size={24} />
                    
                    <div className="w-100 px-2 position-relative">
                        <div ref={carouselRef} id="carouselAvisosPortal" className="carousel slide carousel-fade" data-bs-ride="carousel">
                            
                            <div className="carousel-indicators" style={{ marginBottom: '-10px' }}>
                                {avisos.map((_, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        data-bs-target="#carouselAvisosPortal"
                                        data-bs-slide-to={index}
                                        className={index === 0 ? 'active bg-primary' : 'bg-secondary'}
                                        aria-current={index === 0 ? 'true' : 'false'}
                                        aria-label={`Slide ${index + 1}`}
                                        style={{ width: '8px', height: '8px', borderRadius: '50%' }}
                                    ></button>
                                ))}
                            </div>

                            <div className="carousel-inner">
                                {avisos.map((aviso: any, index: number) => {
                                    const colors = getColors(aviso.prioridade);
                                    return (
                                        <div key={aviso.id} className={`carousel-item ${index === 0 ? 'active' : ''}`}>
                                            <div className="d-flex align-items-center p-2 rounded" style={{ 
                                                textAlign: 'left', 
                                                backgroundColor: colors.bg,
                                                minHeight: '60px' 
                                            }}>
                                                {/* Borda lateral */}
                                                <div style={{ 
                                                    width: '4px', 
                                                    height: '40px', 
                                                    backgroundColor: colors.border,
                                                    marginRight: '15px',
                                                    borderRadius: '2px',
                                                    flexShrink: 0
                                                }}></div>
                                                
                                                <div>
                                                    <strong style={{ color: colors.border }}>{aviso.titulo}:</strong> 
                                                    <span className="text-dark ms-1">{aviso.mensagem}</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AvisosAluno;