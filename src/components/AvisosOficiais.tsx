import React, { useState, useEffect, useRef } from 'react';
import { escolaService } from '../services/escolaService';
import type { Aviso } from '../types';
// Importa apenas o Carousel do Bootstrap de forma modular
import { Carousel } from 'bootstrap';

const AvisosOficiais: React.FC = () => {
    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const carouselRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        carregarAvisos();
    }, []);

    // Efeito para inicializar o carrossel manualmente quando os dados carregarem
    useEffect(() => {
        if (avisos.length > 0 && carouselRef.current) {
            new Carousel(carouselRef.current, {
                interval: 5000,
                ride: 'carousel'
            });
        }
    }, [avisos]);

    const carregarAvisos = async () => {
        try {
            const res = await escolaService.getAvisos();
            const filtrados = res.data.filter(a => 
                (a.destino === 'Dashboard' || a.destino === 'Todos') && a.ativo
            );
            setAvisos(filtrados);
        } catch (error) {
            console.error("Erro ao carregar avisos", error);
        }
    };

    const cardStyle = { borderRadius: '20px', border: '1px solid rgba(0,0,0,0.1)', boxShadow: '0 10px 30px rgba(0,0,0,0.15)' };

    return (
        <div className="col-md-7">
            <div className="card border-0 shadow-lg p-4 h-100" style={cardStyle}>
                <h5 className="fw-bold mb-4">Avisos e Notificações Oficiais</h5>
                
                {avisos.length > 0 ? (
                    <div ref={carouselRef} className="carousel slide carousel-fade" data-bs-ride="carousel">
                        <div className="carousel-inner">
                            {avisos.map((aviso, index) => (
                                <div key={aviso.id} className={`carousel-item ${index === 0 ? 'active' : ''}`}>
                                    <div className="list-group list-group-flush">
                                        <div className="list-group-item px-0 py-3 border-0">
                                            <h6 className="fw-bold mb-1" style={{ color: aviso.prioridade === 'Alta' ? '#dc3545' : '#1a365d' }}>
                                                {aviso.titulo}
                                            </h6>
                                            <p className="mb-0 text-muted small">{aviso.mensagem}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <p className="text-muted small">Nenhum aviso no momento.</p>
                )}
            </div>
        </div>
    );
};

export default AvisosOficiais;