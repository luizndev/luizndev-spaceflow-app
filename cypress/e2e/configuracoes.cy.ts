import { ADMIN, TEACHER } from '../support/commands'

const NAME = 'Noite longa'

describe('configurações', () => {
  beforeEach(() => {
    cy.login(ADMIN)
    cy.visit('/')
  })

  it('cria um turno, usa no formulário e exclui', () => {
    cy.openPage('Turnos')
    cy.contains('button', 'Novo turno').click()
    cy.field('Nome').type(NAME)
    cy.field('Começa às').type('21:00')
    cy.field('Termina às').type('23:00')
    cy.contains('[role=dialog] button', 'Salvar').click()
    cy.contains('[role=dialog]', 'bate com o turno Noturno').should('exist')
    cy.field('Começa às').type('22:00')
    cy.contains('[role=dialog] button', 'Salvar').click()
    cy.contains('tr', NAME).should('contain.text', '22:00 às 23:00')

    cy.login(TEACHER)
    cy.visit('/solicitacoes/nova/multidisciplinar')
    cy.choose('Turno', `${NAME} (22:00 às 23:00)`)

    cy.login(ADMIN)
    cy.visit('/administracao/turnos')
    cy.get(`button[aria-label="Excluir ${NAME}"]`).click()
    cy.contains('[role=dialog] button', /^Excluir$/).click()
    cy.contains('tr', NAME).should('not.exist')
  })

  it('monta o convite com as chaves e volta ao texto padrão', () => {
    cy.openPage('Convite da agenda')
    cy.field('Título').clear().type('Reserva ')
    cy.contains('[draggable=true]', 'Código do pedido').click()
    cy.field('Título').should('have.value', 'Reserva {{codigo}}')
    cy.get('section[aria-label="Como fica na agenda"]')
      .contains('h2', 'Reserva IT-42')
      .should('be.visible')
    cy.field('Descrição').type('{{}{{}senha}}')
    cy.contains('button', 'Salvar').click()
    cy.contains('A chave {{senha}} não existe').should('exist')

    cy.contains('button', 'Usar o texto padrão').click()
    cy.contains('button', 'Salvar').click()
    cy.contains('Convite salvo').should('exist')
  })
})
