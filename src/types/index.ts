// src/types/index.ts
export interface Aluno {
    id: number;
    nome: string;
    email: string; 
    cpf: string;   
    registroAcademico: string;
    nomeResponsavel: string;
    statusMatricula: string;
    possuiPendenciaDocumental: boolean;
}

export interface Turma {
    id: number;
    nome: string;
    anoLetivo: string;
    turno: string;
    capacidade: number;
    alunosIds: number[]; // Array com os IDs dos alunos matriculados
}

export interface Nota {
    id: number;
    alunoId: number;
    turmaId: number;
    disciplina: string;
    bimestre1: number;
    bimestre2: number;
    bimestre3: number;
    bimestre4: number;
    faltas: number;
    mediaFinal?: number; // Opcional pois o C# calcula, mas o TS pode ler
    situacao?: string;   // Opcional
}

export interface Professor {
    id: number;
    nome: string;
    cpf: string;
    email: string;
    telefone: string;
    especializacao: string;
    dataContratacao: string;
    status: 'Ativo' | 'Afastado' | 'Desligado';
}

export interface GradeHoraria {
    id: number;
    turmaId: number;
    professorId: number;
    disciplina: string;
    diaSemana: string;
    horarioInicio: string;
    horarioFim: string;
}

export interface ConfiguracaoHorario {
    id: number;
    label: string;
    inicio: string;
    fim: string;
    ativo: boolean;
}

export interface Mensalidade {
    id: number;
    alunoId: number;
    nomeAluno: string;
    valor: number;
    dataVencimento: string; // No JSON datas costumam vir como string
    dataPagamento?: string | null;
    status: 'Pendente' | 'Pago' | 'Atrasado';
    mesReferencia: string;
}

// Adicione ao final do seu src/types/index.ts
export interface Atividade {
    id: number;
    turmaId: number;
    disciplina: string;
    titulo: string;
    descricao: string;
    dataEntrega: string;
    status: 'Pendente' | 'Concluída' | 'Atrasada';
}

export interface Disciplina {
    id: number;
    nome: string;
}

export interface Turma {
    id: number;
    nome: string;
    anoLetivo: string;
    turno: string;
    capacidade: number;
    alunosIds: number[];
    disciplinas: { nome: string, professorId: number }[]; // Nova estrutura
}

export interface Aviso {
    id: number;
    titulo: string;
    mensagem: string;
    dataPublicacao: string;
    prioridade: 'Baixa' | 'Normal' | 'Alta';
    destino: 'Dashboard' | 'Portal' | 'Todos';
    ativo: boolean;
}


export interface EventoCalendario {
    id: number;
    titulo: string;
    descricao: string;
    dataInicio: string; // ISO string vinda do C#
    dataFim: string;    // ISO string vinda do C#
    tipoEvento: 'Prova' | 'Feriado' | 'Evento' | 'Recesso';
    turmaId?: number | null;
    disciplina?: string;
    ativo: boolean;
}