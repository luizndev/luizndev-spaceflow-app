export const TODAY = '2026-03-02'

export const informaticaInput = (changes?: Record<string, unknown>) => ({
  data: '2026-03-10',
  turno: 'matutino',
  modalidade: 'Presencial',
  alunos: '30',
  ambiente: 'Laboratório de Informática 1',
  software: 'Office',
  equipamento: 'Nenhum',
  observacao: '',
  terms: true,
  ...changes,
})

export const multidisciplinarInput = (changes?: Record<string, unknown>) => ({
  data: '2026-03-10',
  modalidade: 'Presencial',
  alunos: '20',
  ambiente: 'Anatomia I',
  curso: 'Enfermagem',
  turno: 'noturno',
  semestre: '3',
  disciplina: 'Anatomia',
  tema: 'Ossos',
  roteiro: new File(['%PDF-1.7 roteiro'], 'roteiro.pdf', {
    type: 'application/pdf',
  }),
  observacao: '',
  terms: true,
  ...changes,
})

export const equipamentoInput = (changes?: Record<string, unknown>) => ({
  data: '2026-03-10',
  turno: 'vespertino',
  modalidade: 'Presencial',
  ambiente: 'Sala 12',
  equipamento: 'Notebook',
  observacao: 'Dois cabos',
  terms: true,
  ...changes,
})
