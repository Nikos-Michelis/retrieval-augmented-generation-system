import { expect, test, type Page } from '@playwright/test'
import { signIn } from './api'

/** The test browser has no PDF viewer of its own, so the app draws the pages. */
const pages = (page: Page) => page.getByRole('group', { name: /^Pages of / })

test('each document has its own history beside its PDF', async ({ page }) => {
  await signIn(page)
  await page
    .getByRole('row', { name: /work-from-home-policy/ })
    .getByText('Ready')
    .click({ force: true }) // the link of the row lies on top of the text
  await expect(page.getByRole('region', { name: 'Details' })).toContainText('2 KB')
  const conversation = page.getByRole('log')
  await expect(conversation.getByText('How many days can I work from home?')).toBeVisible()
  await expect(pages(page).getByRole('region', { name: 'Page 1' })).toBeInViewport()
  await expect(pages(page)).toContainText('Remote work is limited to two days per week.')
  await page.getByRole('button', { name: /Equipment page 2/ }).click()
  await expect(pages(page).getByRole('region', { name: 'Page 2' })).toBeInViewport({ ratio: 0.5 })

  await page.getByLabel('Question').fill('Can I choose the days?')
  await page.getByRole('button', { name: 'Send' }).click()
  // The answer arrives even though another document is open by then.
  const recent = page.getByRole('navigation', { name: 'Recents' })
  await recent.getByRole('link', { name: /information-security/ }).click()
  await expect(conversation.getByText('What do I do with a suspicious email?')).toBeVisible()
  await expect(conversation.getByText('Can I choose the days?')).toBeHidden()
  await expect(pages(page)).toHaveAccessibleName('Pages of information-security-guidelines.pdf')
  await recent.getByRole('link', { name: /Can I choose the days/ }).click()
  await expect(conversation.getByText(/up to two days per week/)).toHaveCount(2)
})

test('retries a failed document from the table until it is ready', async ({ page }) => {
  await signIn(page)
  const row = page.getByRole('row', { name: /scanned-lease-contract/ })
  const menu = row.getByRole('button', { name: 'Actions for scanned-lease-contract.pdf' })
  await menu.click()
  await page.getByRole('menuitem', { name: 'Retry' }).click()
  await expect(row).toContainText('Pending')
  await expect(page).toHaveURL('/documents')
  await menu.click()
  await expect(page.getByRole('menuitem')).toHaveText(['Change project', 'Delete'])
  await page.keyboard.press('Escape')
  await expect(row).toContainText('Ready', { timeout: 20_000 })
})

test('retries a failed document from its page', async ({ page }) => {
  await signIn(page)
  await page.getByRole('link', { name: 'scanned-lease-contract.pdf' }).click()
  await page.getByRole('region', { name: 'Details' }).getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByRole('heading', { name: 'This document is waiting to be processed' })).toBeVisible()
})

test('deletes a document from the table after a confirmation', async ({ page }) => {
  await signIn(page)
  const row = page.getByRole('row', { name: /work-from-home-policy/ })
  const menu = row.getByRole('button', { name: 'Actions for work-from-home-policy.pdf' })
  const remove = page.getByRole('menuitem', { name: 'Delete' })
  const dialog = page.getByRole('alertdialog', { name: 'Delete work-from-home-policy.pdf?' })
  await menu.click()
  await remove.click()
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(dialog).toBeHidden()
  await expect(row).toBeVisible()
  await expect(menu).toBeFocused()
  await menu.click()
  await expect(remove).toHaveClass(/text-danger/)
  await remove.click()
  await expect(dialog.getByRole('button', { name: 'Delete' })).toHaveClass(/bg-red/)
  await dialog.getByRole('button', { name: 'Delete' }).click()
  await expect(row).toBeHidden()
  await expect(page).toHaveURL('/documents')
  await expect(page.getByRole('region', { name: 'Summary' })).toContainText('Latest documents42')
  const recent = page.getByRole('navigation', { name: 'Recents' })
  await expect(recent.getByRole('link')).toHaveCount(1)
})

test('deletes a document from its page and returns to the table', async ({ page }) => {
  await signIn(page)
  await page.getByRole('link', { name: 'information-security-guidelines.pdf', exact: true }).click()
  await page.getByRole('region', { name: 'Details' }).getByRole('button', { name: 'Delete' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByRole('table')).toBeVisible()
  await expect(page.getByRole('link', { name: /information-security/ })).toHaveCount(0)
})

test('re-embeds a document and keeps its conversation', async ({ page }) => {
  await signIn(page)
  await page.getByRole('link', { name: 'work-from-home-policy.pdf', exact: true }).click()
  const details = page.getByRole('region', { name: 'Details' })
  const question = page.getByRole('log').getByText('How many days can I work from home?')
  await expect(question).toBeVisible()
  await details.getByRole('button', { name: 'Re-embed' }).click()
  const dialog = page.getByRole('alertdialog', { name: 'Re-embed work-from-home-policy.pdf?' })
  await dialog.getByRole('button', { name: 'Re-embed' }).click()
  await expect(dialog).toBeHidden()
  await expect(details).toContainText('Pending')
  await expect(details).toContainText('Ready', { timeout: 20_000 })
  await expect(question).toBeVisible()
})

test('changes the selected documents together, each only where it fits', async ({ page }) => {
  await signIn(page)
  const checkbox = (name: string) => page.getByRole('checkbox', { name: `Select ${name}.pdf` })
  const bulk = page.getByRole('group', { name: 'Actions for the selected documents' })
  await checkbox('work-from-home-policy').click()
  await checkbox('scanned-lease-contract').click()
  await checkbox('travel-expenses-2027').click()
  await expect(page.getByText('3 of 43 selected')).toBeVisible()
  await expect(bulk.getByRole('button')).toHaveText(['Re-embed (1)', 'Retry (1)', 'Delete (3)', 'Clear'])

  await bulk.getByRole('button', { name: 'Retry' }).click()
  const dialog = page.getByRole('alertdialog')
  await expect(dialog).toContainText('Retry 1 document?')
  await dialog.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByRole('row', { name: /scanned-lease-contract/ })).toContainText('Pending')
  await expect(page.getByRole('row', { name: /work-from-home-policy/ })).toContainText('Ready')
  await expect(page.getByText('0 of 43 selected')).toBeVisible()

  // The selection stays while the user goes to another page.
  await page.getByRole('checkbox', { name: 'Select all rows on this page' }).click()
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page.getByText('10 of 43 selected')).toBeVisible()
  await bulk.getByRole('button', { name: 'Delete' }).click()
  await dialog.getByRole('button', { name: 'Delete' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText('0 of 33 selected')).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Recents' })).toBeHidden()
})

test('limits a question from the home page to the chosen project', async ({ page }) => {
  await signIn(page, '/')
  await page.getByRole('combobox', { name: 'Project' }).click()
  await page.getByRole('option', { name: 'Payments API' }).click()
  await page.getByRole('button', { name: 'How do we deploy?' }).click()
  await expect(page).toHaveURL('/projects/c3f0c2de-0002-4000-8000-000000000002')
  const conversation = page.getByRole('log')
  await expect(conversation.getByText(/Tuesday and Thursday/)).toBeVisible()
  await expect(conversation.getByText('How do we deploy?')).toHaveCount(1)
  await expect(conversation.getByRole('listitem')).toHaveText([/payments-api-developer-guide\.pdf.*page 2/])

  await conversation.getByRole('button', { name: /payments-api-developer-guide/ }).click()
  await expect(pages(page)).toHaveAccessibleName('Pages of payments-api-developer-guide.pdf')
  await expect(pages(page).getByRole('region', { name: 'Page 2' })).toBeInViewport({ ratio: 0.5 })
  await page.getByRole('button', { name: 'Close document' }).click()
  await expect(page.getByRole('region', { name: 'Documents' }).getByRole('listitem')).toHaveCount(4)
})

test('answers for each project when the question is about all of them', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByLabel('Question').fill('How do I run it locally?')
  await page.getByRole('button', { name: 'Send' }).click()
  const conversation = page.getByRole('log')
  await expect(conversation.getByText(/It depends on the project.*Webshop:.*Payments API:.*Mobile app:/s)).toBeVisible()
  await expect(conversation.getByRole('listitem')).toHaveCount(3)
})

test('opens a project, its documents, and goes back to the project', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page
    .getByRole('main')
    .getByRole('link', { name: /Webshop/ })
    .click()
  await expect(page.getByRole('heading', { level: 1, name: 'Webshop' })).toBeVisible()
  await page.getByRole('button', { name: 'How do I get access?' }).click()
  await expect(page.getByRole('log').getByText(/webshop-developers/)).toBeVisible()
  await page
    .getByRole('region', { name: 'Documents' })
    .getByRole('link', { name: /webshop-architecture/ })
    .click()
  await page.getByRole('region', { name: 'Details' }).getByRole('link', { name: 'Webshop' }).click()
  await expect(page.getByRole('log').getByText(/webshop-developers/)).toBeVisible()
  // The conversation of a project is not listed as a document.
  await expect(page.getByRole('navigation', { name: 'Recents' }).getByRole('link')).toHaveCount(2)
})

test('opens a page at its top, and returns to the old position on Back', async ({ page }) => {
  await signIn(page)
  const position = () => page.evaluate('Math.round(window.scrollY)')
  await expect(page.getByRole('table')).toBeVisible()
  await page.evaluate('window.scrollTo(0, 300)')
  await page.getByRole('link', { name: 'Home', exact: true }).first().click()
  await expect(page.getByRole('heading', { name: 'Or open your project' })).toBeVisible()
  await expect.poll(position).toBe(0)
  await page.goBack()
  await expect(page.getByRole('table')).toBeVisible()
  await expect.poll(position).toBe(300)
})

test('the scrollbars follow the theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await signIn(page)
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await page.getByRole('button', { name: 'Switch to light theme' }).click()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
})

test('the logo and name open the home page', async ({ page }) => {
  const logo = page.getByRole('link', { name: 'DocQuest', exact: true })
  await page.goto('/login')
  await logo.click()
  await expect(page).toHaveURL('/')
  await page.goto('/login')
  await page.getByRole('link', { name: 'DocQuest home page' }).click()
  await expect(page).toHaveURL('/')

  await signIn(page)
  await expect(page.getByRole('table')).toBeVisible()
  await logo.click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { name: 'Or open your project' })).toBeVisible()

  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('/documents')
  await page.getByRole('button', { name: 'Toggle Sidebar' }).first().click()
  await logo.click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('on a phone a bar changes between the chat, the document and its details', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signIn(page)
  await page.getByRole('link', { name: 'work-from-home-policy.pdf' }).click()
  const bar = page.getByRole('group', { name: 'View' })
  const tab = (name: string) => bar.getByRole('button', { name })
  const active = bar.locator('[aria-pressed="true"]')
  const question = page.getByLabel('Question')
  const pdf = pages(page)
  const pageTwo = pdf.getByRole('region', { name: 'Page 2' })
  const details = page.getByRole('region', { name: 'Details' })
  await expect(bar.getByRole('button')).toHaveText(['Chat', 'Document', 'Details'])
  await expect(bar).toBeInViewport({ ratio: 1 })
  await expect(active).toHaveText('Chat')
  await expect(question).toBeVisible()
  await expect(pdf).toHaveCount(0) // not downloaded yet
  await expect(details).toBeHidden()

  await tab('Document').click()
  await expect(pdf).toBeVisible()
  await expect(question).toBeHidden()
  await tab('Chat').click()
  // A source opens the document at its page.
  await page.getByRole('button', { name: /Equipment page 2/ }).click()
  await expect(active).toHaveText('Document')
  await expect(pageTwo).toBeInViewport({ ratio: 0.5 })
  // The same source again, after scrolling away from its page.
  await pdf.evaluate((list) => list.scrollTo(0, 0))
  await expect(pageTwo).not.toBeInViewport({ ratio: 0.5 })
  await tab('Chat').click()
  await page.getByRole('button', { name: /Equipment page 2/ }).click()
  await expect(pageTwo).toBeInViewport({ ratio: 0.5 })

  await tab('Details').click()
  await expect(details).toContainText('Ready')
  await expect(details).toContainText('Document ID')
  // The tiles stand beside each other and are as tall as their content.
  const tiles = details.getByRole('region', { name: 'Actions' }).getByRole('button')
  await expect(tiles).toHaveCount(3)
  const boxes = await tiles.evaluateAll((all) => all.map((tile) => tile.getBoundingClientRect().toJSON()))
  expect(new Set(boxes.map(({ y }) => y)).size).toBe(1)
  expect(Math.max(...boxes.map(({ height }) => height))).toBeLessThan(120)
  await expect(pdf).toBeHidden()
  await expect(question).toBeHidden()
  await details.getByRole('button', { name: 'Change project' }).click()
  await page.getByRole('combobox', { name: 'Belongs to' }).click()
  await page.getByRole('option', { name: 'Webshop' }).click()
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(details.getByRole('link', { name: 'Webshop' })).toBeVisible()

  // A large screen shows all three, and needs no bar.
  await page.setViewportSize({ width: 1280, height: 740 })
  await expect(bar).toBeHidden()
  await expect(details).toBeVisible()
  await expect(pdf).toBeVisible()
  await expect(question).toBeVisible()

  await page.setViewportSize({ width: 360, height: 740 })
  await details.getByRole('button', { name: 'Delete' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click()
  await expect(page).toHaveURL('/documents')
  await expect(bar).toHaveCount(0)
})

test('on a phone the bar of a document makes room for the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 })
  await signIn(page)
  await page.getByRole('link', { name: 'work-from-home-policy.pdf' }).click()
  const bar = page.getByRole('group', { name: 'View' })
  const question = page.getByLabel('Question')
  await question.click()
  await expect(bar).toBeVisible()
  await page.setViewportSize({ width: 375, height: 400 }) // as if the keyboard opens
  await expect(bar).toBeHidden()
  await question.fill('Can I choose the days?')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByRole('log')).toContainText('Can I choose the days?')
  await page.setViewportSize({ width: 375, height: 740 })
  await expect(bar).toBeInViewport({ ratio: 1 })
})

for (const [device, width] of [
  ['a desktop', 1280],
  ['a phone', 375],
] as const) {
  test(`on ${device} each recent opens its document, also from another document`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 })
    await signIn(page)
    for (const name of ['work-from-home-policy', 'information-security-guidelines', 'work-from-home-policy']) {
      if (width < 768) await page.getByRole('button', { name: 'Toggle Sidebar' }).first().click()
      await page.getByRole('navigation', { name: 'Recents' }).getByRole('link', { name }).click()
      await expect(page.getByRole('heading', { level: 1, name: `${name}.pdf` })).toBeVisible()
      await expect(page.getByRole('log')).toBeVisible()
      if (width < 1024)
        await page.getByRole('group', { name: 'View' }).getByRole('button', { name: 'Document' }).click()
      await expect(pages(page)).toHaveAccessibleName(`Pages of ${name}.pdf`)
    }
  })
}

test('on a phone a project has the same bar as a document, and the menu has the theme', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signIn(page)
  const header = page.locator('header')
  await header.getByRole('button', { name: 'Toggle Sidebar' }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^Switch to .* theme$/ })
    .click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByRole('dialog').getByRole('link', { name: 'Payments API' }).click()
  await expect(header.getByRole('button', { name: /theme$/ })).toBeHidden()

  const documents = page.getByRole('region', { name: 'Documents' })
  await expect(documents).toBeHidden()
  const question = page.getByLabel('Question')
  const details = page.getByRole('region', { name: 'Details' })
  const bar = page.getByRole('group', { name: 'View' })
  await expect(bar.getByRole('button')).toHaveText(['Chat', 'Documents', 'Details'])
  await expect(bar).toBeInViewport({ ratio: 1 })
  await expect(question).toBeVisible()
  await bar.getByRole('button', { name: 'Documents' }).click()
  await expect(documents.getByRole('listitem')).toHaveCount(4)
  await expect(documents.getByText('Classification')).toBeHidden()
  await expect(question).toBeHidden()
  await bar.getByRole('button', { name: 'Details' }).click()
  await expect(details).toContainText('StatusActiveDocuments4DepartmentFinanceClassificationConfidential')
  await expect(documents).toBeHidden()

  // A source opens its PDF in place of the list, and closing it brings the list back.
  await bar.getByRole('button', { name: 'Chat' }).click()
  await page.getByRole('button', { name: 'How do I run it locally?' }).click()
  await page
    .getByRole('log')
    .getByRole('button', { name: /payments-api-developer-guide/ })
    .first()
    .click()
  await expect(bar.locator('[aria-pressed="true"]')).toHaveText('Documents')
  await expect(pages(page)).toHaveAccessibleName('Pages of payments-api-developer-guide.pdf')
  await page.getByRole('button', { name: 'Close document' }).click()
  await expect(documents.getByRole('listitem')).toHaveCount(4)

  await page.setViewportSize({ width: 1280, height: 740 })
  await expect(bar).toBeHidden()
  await expect(details).toBeHidden()
  await expect(documents.getByText('Classification')).toBeVisible()
})

test('the sections of the sidebar open and close, and stay that way after a reload', async ({ page }) => {
  await signIn(page)
  const heading = page.getByRole('button', { name: 'Projects', exact: true })
  const projects = page.getByRole('navigation', { name: 'Projects' })
  const recent = page.getByRole('navigation', { name: 'Recents' })
  await expect(heading).toHaveAttribute('aria-expanded', 'true')
  await expect(projects).toBeVisible()
  await heading.click()
  await expect(projects).toBeHidden()
  await expect(recent).toBeVisible()
  await page.reload()
  await expect(heading).toHaveAttribute('aria-expanded', 'false')
  await expect(projects).toBeHidden()

  // The "+" opens the form, and leaves the section as it is.
  await page.getByRole('button', { name: 'New project' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click()
  await expect(heading).toHaveAttribute('aria-expanded', 'false')

  await heading.press('Enter')
  await expect(projects).toBeVisible()
  await page.getByRole('button', { name: 'Recents' }).press('Space')
  await expect(recent).toBeHidden()
})

test('a computer shows the PDF in the viewer of its browser', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'pdfViewerEnabled', { value: true }))
  await signIn(page)
  await page.getByRole('link', { name: 'work-from-home-policy.pdf', exact: true }).click()
  await expect(page.locator('iframe')).toHaveAttribute('src', /work-from-home-policy.*#page=1&/)
  await page.getByRole('button', { name: /Equipment page 2/ }).click()
  await expect(page.locator('iframe')).toHaveAttribute('src', /#page=2&/)
  await expect(pages(page)).toHaveCount(0)
})

test('on a phone the documents table scrolls in its own box, and the page does not', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await signIn(page)
  await expect(page).toHaveTitle('Documents · DocQuest')
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(11)
  expect(await page.locator('html').evaluate((html) => html.scrollWidth)).toBe(320)
  await page.getByRole('button', { name: 'Actions for webshop-developer-guide.pdf' }).click()
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeInViewport()
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'webshop-developer-guide.pdf', exact: true }).click()
  await expect(page).toHaveTitle('webshop-developer-guide.pdf · DocQuest')
})
