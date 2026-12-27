import { ADMIN, TEACHER } from '../support/commands'

describe('acesso', () => {
  it('sem login, qualquer página leva para a tela de acesso', () => {
    for (const path of ['/', '/solicitacoes', '/administracao/turnos']) {
      cy.visit(path)
      cy.location('pathname').should('eq', '/login')
    }
  })

  it('o professor entra e não vê nem alcança a administração', () => {
    cy.login(TEACHER)
    cy.visit('/')
    cy.contains('h1', 'Olá, Ana').should('be.visible')
    cy.get('[data-slot=sidebar]').should('not.contain.text', 'Configurações')
    for (const page of ['turnos', 'convite', 'usuarios', 'webhooks']) {
      cy.visit(`/administracao/${page}`)
      cy.location('pathname').should('eq', '/')
    }
  })

  it('o administrador vê o menu separado por assunto', () => {
    cy.login(ADMIN)
    cy.visit('/')
    for (const group of [
      'Reservas',
      'Comunicação',
      'Controle',
      'Configurações',
    ])
      cy.get('[data-slot=sidebar]').contains(group).should('exist')
  })

  it('endereço que não existe mostra a página 404 e leva ao início', () => {
    cy.login(TEACHER)
    cy.visit('/sala-que-nao-existe', { failOnStatusCode: false })
    cy.contains('h1', 'Esse espaço não existe').should('be.visible')
    cy.contains('Ir para o início').click()
    cy.location('pathname').should('eq', '/')
  })
})
