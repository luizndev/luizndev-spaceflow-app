const MICROSOFT = 'http://localhost:3201'
export const ADMIN = 'chefe@empresa.com.br'
export const TEACHER = 'ana.cypress@empresa.com.br'

declare global {
  namespace Cypress {
    interface Chainable {
      login(email: string): Chainable<void>
      field(label: string): Chainable<JQuery<HTMLElement>>
      choose(label: string, option: string): Chainable<void>
      chooseMany(label: string, options: string[]): Chainable<void>
      pickDate(position?: number): Chainable<void>
      openPage(name: string): Chainable<void>
      sendRequest(): Chainable<string>
    }
  }
}

Cypress.Commands.add('login', (email) => {
  cy.session(
    email,
    () => {
      cy.visit('/login')
      cy.contains('Entrar com a Microsoft').click()
      cy.origin(MICROSOFT, { args: { email } }, ({ email: account }) => {
        cy.get('input[name=account]').type(account)
        cy.contains('button', 'Avançar').click()
      })
      cy.contains('h1', 'Olá,').should('be.visible')
    },
    {
      validate: () => {
        cy.request('/api/perfil/dados').its('status').should('eq', 200)
      },
    },
  )
})

Cypress.Commands.add('field', (label) =>
  cy
    .contains('label', new RegExp(`^${label}$`))
    .invoke('attr', 'for')
    .then((id) => cy.get(`[id="${id}"]`)),
)

Cypress.Commands.add('choose', (label, option) => {
  cy.field(label).click()
  cy.contains('[role=option]', option).click()
  cy.field(label).should('contain.text', option)
})

Cypress.Commands.add('chooseMany', (label, options) => {
  cy.field(label).click()
  options.forEach((option) => cy.contains('label', option).click())
  cy.get('body').type('{esc}')
  cy.field(label).should('contain.text', options[0])
})

Cypress.Commands.add('pickDate', (position = 0) => {
  cy.field('Data da reserva').click()
  cy.get('[data-slot=calendar] button')
    .filter((_, button) =>
      /próximo mês|next month/i.test(button.getAttribute('aria-label') ?? ''),
    )
    .click()
  cy.get('[data-slot=calendar] td button:enabled').eq(position).click()
  cy.field('Data da reserva').should(($field) =>
    expect($field.text()).to.match(/\d{2}\/\d{2}\/\d{4}/),
  )
})

Cypress.Commands.add('openPage', (name) => {
  cy.get('[data-slot=sidebar]').contains('[role=link]', name).click()
  cy.contains('h1', name).should('be.visible')
})

Cypress.Commands.add('sendRequest', () => {
  cy.contains('button', 'Próximo').click()
  cy.get('[role=dialog]').within(() => {
    cy.get('[role=checkbox]').click()
    cy.contains('button', 'Enviar solicitação').click()
  })
  cy.contains('[role=dialog]', 'Recebemos seu pedido!').should('be.visible')
  return cy
    .contains('[role=dialog] button', /[A-Z]{2,6}-\d+/)
    .invoke('text')
    .then((text) => /[A-Z]{2,6}-\d+/.exec(text)?.[0] ?? '')
})
