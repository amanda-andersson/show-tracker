describe('Show Tracker', () => {
  const testApi = 'https://shelf-api-mu.vercel.app/api/amanda-andersson-test/items'
  let showId: string | undefined
  let secondShowId: string | undefined

  beforeEach(() => {
    cy.intercept('https://shelf-api-mu.vercel.app/**', (req) => {
      if (req.url !== testApi && !req.url.startsWith(`${testApi}/`)) {
        req.destroy()
        throw new Error('Only the test collection is allowed')
      }
    })
  })

  afterEach(() => {
    if (showId) {
      cy.request('DELETE', `${testApi}/${showId}`)
      showId = undefined
    }

    if (secondShowId) {
      cy.request('DELETE', `${testApi}/${secondShowId}`)
      secondShowId = undefined
    }
  })

  it('loads the home page', () => {
    cy.visit('/')
    cy.location('pathname').should('eq', '/')
  })

  it('adds a show', () => {
    const title = `Cypress Test Show ${Date.now()}`
    cy.intercept('POST', testApi).as('addShow')

    cy.visit('/')
    cy.get("[data-cy='add-show-link']").click()
    cy.location('pathname').should('eq', '/add')
    cy.get("[data-cy='title']").type(title)
    cy.get("[data-cy='total-seasons']").clear().type('3')
    cy.get("[data-cy='add-show-submit']").click()

    cy.wait('@addShow').then(({ response }) => {
      showId = response?.body.id
      expect(showId).to.be.a('string')
    })
    cy.location('pathname').should('eq', '/')
    cy.contains("[data-cy='show-title']", title).should('be.visible')
  })

  it('edits a show', () => {
    const timestamp = Date.now()
    const title = `Cypress Edit Show ${timestamp}`
    const updatedTitle = `Cypress Updated Show ${timestamp}`

    cy.request('POST', testApi, {
      title,
      category: 'Comedy',
      status: 'Want to Watch',
      subtitle: '0/3',
    }).then(({ body }) => {
      showId = body.id
      expect(showId).to.be.a('string')

      cy.visit('/')
      cy.contains("[data-cy='show-title']", title).click()
      cy.get("[data-cy='edit-show-link']").click()
      cy.get("[data-cy='title']").should('have.value', title)
      cy.get("[data-cy='title']").clear().type(updatedTitle)
      cy.get("[data-cy='title']").should('have.value', updatedTitle)
      cy.get("[data-cy='edit-show-submit']").click()

      cy.location('pathname').should('eq', `/shows/${showId}`)
      cy.contains("[data-cy='show-details-title']", updatedTitle).should('be.visible')
    })
  })

  it('deletes a show', () => {
    const title = `Cypress Delete Show ${Date.now()}`

    cy.request('POST', testApi, {
      title,
      category: 'Comedy',
      status: 'Want to Watch',
      subtitle: '0/3',
    }).then(({ body }) => {
      showId = body.id
      expect(showId).to.be.a('string')
      cy.intercept('DELETE', `${testApi}/${showId}`).as('deleteShow')

      cy.visit('/')
      cy.contains("[data-cy='show-title']", title).click()
      cy.contains("[data-cy='show-details-title']", title).should('be.visible')
      cy.get("[data-cy='delete-show-button']").click()

      cy.wait('@deleteShow').then(({ response }) => {
        expect(response?.statusCode).to.eq(200)
        showId = undefined
      })

      cy.location('pathname').should('eq', '/')
      cy.get('#filter').should('be.visible').and('have.value', 'All')
      cy.contains("[data-cy='show-title']", title).should('not.exist')
      cy.get('@deleteShow.all').should('have.length', 1)
    })
  })

  it('filters shows by status', () => {
    const timestamp = Date.now()
    const watchingTitle = `Cypress Watching ${timestamp}`
    const completedTitle = `Cypress Completed ${timestamp}`

    cy.request('POST', testApi, {
      title: watchingTitle,
      category: 'Comedy',
      status: 'Watching',
      subtitle: '1/3',
    }).then(({ body }) => {
      showId = body.id
      expect(showId).to.be.a('string')
    })

    cy.request('POST', testApi, {
      title: completedTitle,
      category: 'Comedy',
      status: 'Completed',
      subtitle: '3/3',
    }).then(({ body }) => {
      secondShowId = body.id
      expect(secondShowId).to.be.a('string')
    })

    cy.visit('/')
    cy.get("[data-cy='status-filter']").select('All')
    cy.contains("[data-cy='show-title']", watchingTitle).should('be.visible')
    cy.contains("[data-cy='show-title']", completedTitle).should('be.visible')

    cy.get("[data-cy='status-filter']").select('Watching')
    cy.contains("[data-cy='show-title']", watchingTitle).should('be.visible')
    cy.contains("[data-cy='show-title']", completedTitle).should('not.exist')
  })

  it('shows an error when watched seasons exceed total seasons', () => {
    const title = `Cypress Invalid Show ${Date.now()}`

    cy.intercept('POST', testApi, (req) => {
      req.on('response', (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          showId = res.body.id
        }
      })
    }).as('addShow')

    cy.visit('/')
    cy.get("[data-cy='add-show-link']").click()
    cy.get("[data-cy='title']").type(title)
    cy.get("[data-cy='watched-seasons']").clear().type('4')
    cy.get("[data-cy='total-seasons']").clear().type('3')
    cy.get("[data-cy='add-show-submit']").click()

    cy.get("[data-cy='error-message']")
      .should('be.visible')
      .and('have.text', 'Watched seasons cannot exceed total seasons.')
    cy.location('pathname').should('eq', '/add')
    cy.get("[data-cy='title']").should('be.visible').and('have.value', title)
    cy.get('@addShow.all').should('have.length', 0)
  })
})
