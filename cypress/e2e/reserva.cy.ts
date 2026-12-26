import { ADMIN, TEACHER } from '../support/commands'

const ROOM = 'Laboratório de Informática 1'
const MORNING = 'Matutino (07:00 às 12:00)'
const NIGHT = 'Noturno (19:00 às 22:00)'
const POSITION = 6

function startRequest(shift: string) {
  cy.visit('/solicitacoes/nova/laboratorio')
  cy.pickDate(POSITION)
  cy.choose('Turno', shift)
}

const getRoom = () =>
  cy
    .get('[role=radio], input[type=radio]')
    .filter((_, radio) =>
      (
        radio.getAttribute('aria-label') ??
        radio.parentElement?.textContent ??
        ''
      ).includes(ROOM),
    )
    .first()

describe('reserva', () => {
  it('do pedido do professor à confirmação', () => {
    cy.login(TEACHER)
    startRequest(MORNING)
    cy.field('Modalidade').type('Presencial')
    cy.field('Participantes').type('30')
    cy.chooseMany('Software', ['Office', 'XAMPP'])
    cy.choose('Item', 'Nenhum')
    getRoom().click({ force: true })
    cy.contains(`Selecionado: ${ROOM}`).should('exist')
    cy.sendRequest().then((token) => {
      cy.visit('/solicitacoes')
      cy.contains('tr', token).should('contain.text', 'Aguardando Confirmação')

      startRequest(MORNING)
      cy.contains('Já reservado').should('exist')
      getRoom().should('be.disabled')
      cy.choose('Turno', NIGHT)
      getRoom().should('be.enabled')

      cy.login(ADMIN)
      cy.visit(`/administracao/reservas?search=${token}`)
      cy.get(`button[aria-label="Ver o pedido ${token}"]`).click()
      cy.get('[role=dialog]')
        .should('contain.text', 'Matutino')
        .and('contain.text', '07:00 às 12:00')
      cy.contains('[role=dialog] button', 'Confirmar').click()
      cy.contains('tr', token).should('contain.text', 'Confirmado')
    })
  })

  it('não deixa seguir sem os campos obrigatórios', () => {
    cy.login(TEACHER)
    cy.visit('/solicitacoes/nova/equipamento')
    cy.contains('button', 'Próximo').click()
    cy.contains('label', 'Turno').should('have.class', 'text-red-500')
    cy.get('[role=dialog]').should('not.exist')
  })
})
