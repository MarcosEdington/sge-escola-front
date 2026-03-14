import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Aluno, Nota } from '../types';

export const gerarPDFBoletim = (aluno: Aluno, notas: Nota[]) => {
    const doc = new jsPDF();
    const dataEmissao = new Date().toLocaleDateString();

    // Cabeçalho Estilizado
    doc.setFillColor(26, 54, 93); 
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('SGE BEIJA-FLOR', 15, 20);
    doc.setFontSize(10);
    doc.text('Sistema de Gestão Escolar - Boletim Oficial', 15, 28);
    doc.text(`Data de Emissão: ${dataEmissao}`, 160, 28);

    // Informações do Aluno
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`ALUNO: ${aluno.nome.toUpperCase()}`, 15, 55);
    doc.setFont('helvetica', 'normal');
    doc.text(`RA: ${aluno.registroAcademico}`, 15, 62);
    doc.text(`CPF: ${aluno.cpf}`, 80, 62);
    doc.text(`Status: ${aluno.statusMatricula}`, 150, 62);

    // Tabela de Notas
    const tableData = notas.map(n => {
        const media = (n.bimestre1 + n.bimestre2 + n.bimestre3 + n.bimestre4) / 4;
        return [
            n.disciplina,
            n.bimestre1.toFixed(1),
            n.bimestre2.toFixed(1),
            n.bimestre3.toFixed(1),
            n.bimestre4.toFixed(1),
            n.faltas,
            media.toFixed(1),
            media >= 6 ? 'APROVADO' : 'RECUPERAÇÃO'
        ];
    });

    autoTable(doc, {
        startY: 75,
        head: [['Disciplina', '1º Bim', '2º Bim', '3º Bim', '4º Bim', 'Faltas', 'Média', 'Situação']],
        body: tableData,
        headStyles: { fillColor: [26, 54, 93], halign: 'center' },
        columnStyles: {
            0: { fontStyle: 'bold', cellWidth: 40 },
            1: { halign: 'center' },
            2: { halign: 'center' },
            3: { halign: 'center' },
            4: { halign: 'center' },
            5: { halign: 'center' },
            6: { halign: 'center', fontStyle: 'bold' },
            7: { halign: 'center' },
        },
        alternateRowStyles: { fillColor: [245, 247, 250] },
    });

    // CORREÇÃO: Usando o hook de posição da própria biblioteca em vez de 'any'
    const finalY = (doc as any).lastAutoTable.finalY + 20;
    doc.setFontSize(10);
    doc.text('__________________________________________', 105, finalY + 10, { align: 'center' });
    doc.text('Assinatura da Secretaria Escolar', 105, finalY + 16, { align: 'center' });

    doc.save(`Boletim_${aluno.nome.replace(/\s+/g, '_')}.pdf`);
};