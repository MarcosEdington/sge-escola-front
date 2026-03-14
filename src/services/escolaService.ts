import api from './api';
import type { 
    Aluno, 
    Turma, 
    Nota, 
    Professor, 
    GradeHoraria, 
    ConfiguracaoHorario,
    Mensalidade,
    Atividade, Disciplina, Aviso // Adicione este tipo no seu arquivo de types
} from '../types';


// Definindo interfaces para o tipo de dado da frequência
export interface RegistroFrequencia {
    alunoId: number;
    presente: boolean;
}

export interface FrequenciaRequest {
    turmaId: string;
    data: string;
    presencas: RegistroFrequencia[];
}

export const escolaService = {
    
    
    // ALUNOS
    getAlunos: () => api.get<Aluno[]>('/Alunos'),
    getAlunoById: (id: number) => api.get<Aluno>(`/Alunos/${id}`),
    createAluno: (aluno: Partial<Aluno>) => api.post('/Alunos', aluno),
    updateAluno: (id: number, aluno: Partial<Aluno>) => api.put(`/Alunos/${id}`, aluno),
    deleteAluno: (id: number) => api.delete(`/Alunos/${id}`),
    

    // TURMAS
    getTurmas: () => api.get<Turma[]>('/Turmas'),
    createTurma: (turma: Partial<Turma>) => api.post('/Turmas', turma),
    updateTurma: (id: number, turma: Partial<Turma>) => api.put(`/Turmas/${id}`, turma),
    deleteTurma: (id: number) => api.delete(`/Turmas/${id}`),

    // NOTAS
    getNotasPorTurma: (turmaId: number) => 
        api.get<Nota[]>(`/Notas/turma/${turmaId}`),
    getNotasPorAluno: (alunoId: number) => 
        api.get<Nota[]>(`/Notas/aluno/${alunoId}`),
    salvarNotasEmMassa: (notas: Nota[]) => 
        api.post('/Notas/salvar-massa', notas),

    // PROFESSOR
    getProfessores: () => 
        api.get<Professor[]>('/Professores'),
    createProfessor: (professor: Professor) => 
        api.post('/Professores', professor),
    updateProfessor: (id: number, professor: Professor) => 
        api.put(`/Professores/${id}`, professor),
    deleteProfessor: (id: number) => 
        api.delete(`/Professores/${id}`),

    // GRADE HORÁRIA
    getGradePorTurma: (turmaId: number) => 
        api.get<GradeHoraria[]>(`/GradeHoraria/turma/${turmaId}`),
    createGrade: (grade: GradeHoraria) => 
        api.post('/GradeHoraria', grade),
    deleteGrade: (id: number) => 
        api.delete(`/GradeHoraria/${id}`),

    // CONFIGURAÇÕES DE HORÁRIO
    getConfigHorarios: () => 
        api.get<ConfiguracaoHorario[]>('/Configuracoes/horarios'),
    updateConfigHorarios: (horarios: ConfiguracaoHorario[]) => 
        api.post('/Configuracoes/horarios', horarios),

    // FINANCEIRO (NOVO)
    getMensalidades: () => 
        api.get<Mensalidade[]>('/Financeiro/mensalidades'),
    
    getMensalidadesPorAluno: (alunoId: number) => 
        api.get<Mensalidade[]>(`/Financeiro/aluno/${alunoId}`),
    
    gerarMensalidade: (mensalidade: Partial<Mensalidade>) => 
        api.post('/Financeiro/gerar', mensalidade),
    
    registrarPagamento: (id: number) => 
        api.patch(`/Financeiro/pagar/${id}`),

    //FREQUENCIA
    getFrequenciaPorData: (turmaId: string, data: string) => api.get(`/Frequencia/consultar/${turmaId}/${data}`),

    
// No seu escolaService.ts
    // FREQUENCIA - Ajuste para este formato
    consultarFrequencia: (turmaId: string, data: string) => api.get(`/Frequencia/consultar/${turmaId}/${data}`),
    
    registrarFrequencia: (dados: FrequenciaRequest) => api.post('/Frequencia/registrar', dados),

    // ATIVIDADES (NOVO)
    getAtividades: () => 
        api.get<Atividade[]>('/Atividades'),
    getAtividadesPorTurma: (turmaId: number) => 
        api.get<Atividade[]>(`/Atividades/turma/${turmaId}`),
    createAtividade: (atividade: Partial<Atividade>) => 
        api.post('/Atividades', atividade),
    deleteAtividade: (id: number) => 
        api.delete(`/Atividades/${id}`),
    

    // DISCIPLINAS
    getDisciplinas: () => api.get<Disciplina[]>('/Disciplinas'),
    createDisciplina: (disc: Partial<Disciplina>) => api.post('/Disciplinas', disc),
    deleteDisciplina: (id: number) => api.delete(`/Disciplinas/${id}`),

    // AVISOS
    getAvisos: () => api.get<Aviso[]>('/Avisos'),
    createAviso: (aviso: Partial<Aviso>) => api.post('/Avisos', aviso),
    updateAviso: (id: number, aviso: Partial<Aviso>) => api.put(`/Avisos/${id}`, aviso),
    deleteAviso: (id: number) => api.delete(`/Avisos/${id}`),

    // CALENDARIO
    getCalendario: () => api.get('/Calendario'),
    saveCalendario: (dados: any) => api.post('/Calendario', dados),
    deleteCalendario: (id: number) => api.delete(`/Calendario/${id}`),
    getProvasTurma: (turmaId: number) => api.get(`/Calendario/provas/turma/${turmaId}`),

};

