import { expect, test, type Page } from '@playwright/test'
import { signIn } from './api'

const pdf = { name: 'cache-guide.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') }

async function chooseProject(page: Page, option: string): Promise<void> {
  await page.getByRole('combobox', { name: 'Belongs to' }).click()
  await page.getByRole('option', { name: option }).click()
}

async function chooseDepartment(page: Page, option: string): Promise<void> {
  await page.getByRole('combobox', { name: 'Department' }).click()
  await page.getByRole('option', { name: option }).click()
}

test('uploads a document only after its project is chosen', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Upload PDF' }).click()
  const dialog = page.getByRole('dialog', { name: 'Upload a PDF' })
  const upload = dialog.getByRole('button', { name: 'Upload' })
  await upload.click()
  await expect(dialog.getByRole('alert')).toHaveText('Choose a PDF.')
  await dialog.getByLabel('PDF file').setInputFiles(pdf)
  await upload.click()
  await expect(dialog.getByRole('alert')).toHaveText('Choose where this document belongs.')
  await chooseProject(page, 'Webshop')
  await upload.click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText('cache-guide.pdf was uploaded.')).toBeVisible()
  await expect(page.getByRole('row', { name: /cache-guide/ })).toContainText('Webshop')
})

test('uploads a document to a new project, whose name must be free', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Upload PDF' }).click()
  const dialog = page.getByRole('dialog')
  const upload = dialog.getByRole('button', { name: 'Upload' })
  await dialog.getByLabel('PDF file').setInputFiles(pdf)
  await chooseProject(page, 'New project…')
  await upload.click()
  await expect(dialog.getByRole('alert')).toHaveText('Enter a name for the new project.')
  await dialog.getByLabel('Name of the new project').fill(' webshop ')
  await upload.click()
  await expect(dialog.getByRole('alert')).toHaveText('Webshop already exists. Choose it from the list.')
  await dialog.getByLabel('Name of the new project').fill('Data platform')
  await upload.click()
  await expect(dialog.getByRole('alert')).toHaveText('Choose a department for the new project.')
  await chooseDepartment(page, 'IT')
  await upload.click()
  await expect(dialog).toBeHidden()

  await page.getByRole('navigation', { name: 'Projects' }).getByRole('link', { name: 'Data platform' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Data platform' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Documents' }).getByRole('listitem')).toHaveText([/cache-guide/])
  await expect(page.getByRole('region', { name: 'Documents' })).toContainText('DepartmentIT')
})

test('uploads a general document', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Upload PDF' }).click()
  await page.getByRole('dialog').getByLabel('PDF file').setInputFiles(pdf)
  await chooseProject(page, 'General (all projects)')
  await page.getByRole('dialog').getByRole('button', { name: 'Upload' }).click()
  await expect(page.getByRole('row', { name: /cache-guide/ })).toContainText('General')
})

test('filters the table by project, together with the status', async ({ page }) => {
  await signIn(page)
  await page.getByRole('combobox', { name: 'Filter by project' }).click()
  await page.getByRole('option', { name: 'Payments API' }).click()
  await expect(page).toHaveURL('/documents?project=c3f0c2de-0002-4000-8000-000000000002')
  await expect(page.getByRole('table').getByRole('link')).toHaveCount(4)
  await expect(page.getByRole('tab')).toHaveText(['All4', 'Pending0', 'Processing0', 'Ready4', 'Failed0'])
  await page.getByRole('tab', { name: 'Failed' }).click()
  await expect(page.getByRole('table')).toContainText('No documents match these filters.')
})

test('has the filters on one row on a narrow page, with nothing to scroll', async ({ page }) => {
  await signIn(page)
  const status = page.getByRole('combobox', { name: 'Filter by status' })
  const project = page.getByRole('combobox', { name: 'Filter by project' })
  const columns = page.getByRole('button', { name: 'Customize columns' })
  await expect(status).toBeHidden()
  for (const width of [320, 375, 565, 1100]) {
    await page.setViewportSize({ width, height: 740 })
    await expect(page.getByRole('tab')).toHaveCount(0)
    const boxes = await Promise.all([status, project, columns].map((filter) => filter.boundingBox()))
    expect(new Set(boxes.map((box) => box && Math.round(box.y))).size).toBe(1)
    expect(await page.locator('html').evaluate((html) => html.scrollWidth - html.clientWidth)).toBeLessThanOrEqual(0)
  }
  await status.click()
  await page.getByRole('option', { name: /^Failed/ }).click()
  await expect(page).toHaveURL('/documents?status=FAILED')
  await expect(status).toHaveText(/^Failed/)
  await columns.click()
  await page.getByRole('menuitemcheckbox', { name: 'Size' }).click()
  await expect(page.getByRole('columnheader', { name: 'Size' })).toHaveCount(0)
})

test('moves a document to another project from the table and from its page', async ({ page }) => {
  await signIn(page)
  const row = page.getByRole('row', { name: /work-from-home-policy/ })
  const menu = row.getByRole('button', { name: /^Actions for/ })
  const dialog = page.getByRole('dialog', { name: 'Change project' })
  await expect(row).toContainText('General')
  await menu.click()
  await page.getByRole('menuitem', { name: 'Change project' }).click()
  await expect(dialog.getByRole('combobox')).toHaveText('General (all projects)')
  await chooseProject(page, 'Mobile app')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(dialog).toBeHidden()
  await expect(menu).toBeFocused()
  await expect(row).toContainText('Mobile app')

  await page.getByRole('link', { name: 'work-from-home-policy.pdf', exact: true }).click()
  const details = page.getByRole('region', { name: 'Details' })
  await expect(details).toContainText('Mobile app')
  await details.getByRole('button', { name: 'Change project' }).click()
  await chooseProject(page, 'Webshop')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(details.getByRole('link', { name: 'Webshop' })).toBeVisible()
})

test('a project also searches the general documents, and each source says where it is from', async ({ page }) => {
  await signIn(page)
  const projects = page.getByRole('navigation', { name: 'Projects' })
  const sources = page.getByRole('list', { name: 'Sources' }).getByRole('listitem')
  await projects.getByRole('link', { name: 'Webshop' }).click()
  await page.getByLabel('Question').fill('How do I get access and a laptop?')
  await page.getByLabel('Question').press('Enter')
  await expect(sources).toHaveText([/webshop-developer-guide.*Webshop/, /work-from-home-policy.*General/])

  await projects.getByRole('link', { name: 'General' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'General' })).toBeVisible()
  await page.getByLabel('Question').fill('How do I get access and a laptop?')
  await page.getByLabel('Question').press('Enter')
  await expect(sources).toHaveText([/work-from-home-policy.*General/])
})

test('the home page shows the status of each project, and nothing about who it is for', async ({ page }) => {
  await signIn(page, '/')
  await expect(page.getByRole('region', { name: 'Or open your project' }).getByRole('listitem')).toHaveText([
    /^WebshopActive.*4 documents$/,
    /^Payments APIActive.*4 documents$/,
    /^Mobile appActive.*3 documents$/,
    /^Customer portalArchived.*1 document$/,
    /^GeneralActive.*31 documents$/,
  ])
})

test('the page of a project shows its department, classification and status', async ({ page }) => {
  await signIn(page)
  const projects = page.getByRole('navigation', { name: 'Projects' })
  const documents = page.getByRole('region', { name: 'Documents' })
  await projects.getByRole('link', { name: 'Payments API' }).click()
  await expect(documents).toContainText('DepartmentFinanceClassificationConfidentialStatusActive')
  await projects.getByRole('link', { name: 'General' }).click()
  await expect(documents).toContainText('DepartmentWhole companyClassificationInternalStatusActive')
})

test('the details of a document show the department and classification of its project', async ({ page }) => {
  await signIn(page)
  const details = page.getByRole('region', { name: 'Details' })
  await page.getByRole('link', { name: 'payments-api-developer-guide.pdf' }).click()
  await expect(details).toContainText('ProjectPayments APIDepartmentFinanceClassificationConfidential')

  await page.setViewportSize({ width: 375, height: 740 })
  await page.getByRole('group', { name: 'View' }).getByRole('button', { name: 'Details' }).click()
  await expect(details).toContainText('ProjectPayments APIDepartmentFinanceClassificationConfidential')

  await expect(details.getByRole('region', { name: 'Actions' }).getByRole('button')).toHaveText([
    'Re-embed',
    'Change project',
    'Delete',
  ])

  // They belong to the project, so they change with it.
  await details.getByRole('button', { name: 'Change project' }).click()
  await chooseProject(page, 'General (all projects)')
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click()
  await expect(details).toContainText('ProjectGeneralDepartmentWhole companyClassificationInternal')
})

test('an archived project can be read, but takes no uploads', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Upload PDF' }).click()
  await page.getByRole('combobox', { name: 'Belongs to' }).click()
  await expect(page.getByRole('option')).toHaveText([
    'Webshop',
    'Payments API',
    'Mobile app',
    'General (all projects)',
    'New project…',
  ])
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click()
  await page.getByRole('navigation', { name: 'Projects' }).getByRole('link', { name: 'Customer portal' }).click()
  const documents = page.getByRole('region', { name: 'Documents' })
  await expect(documents).toContainText('StatusArchived')
  await expect(documents.getByRole('listitem')).toHaveText([/customer-portal-guide/])
})

test('creates a project on the home page, and uploads its first guide', async ({ page }) => {
  await signIn(page)
  await page.getByRole('link', { name: 'Home', exact: true }).first().click()
  const list = page.getByRole('region', { name: 'Or open your project' })
  await list.getByRole('button', { name: 'New project' }).click()
  const form = page.getByRole('dialog', { name: 'New project' })
  const create = form.getByRole('button', { name: 'Create project' })
  await create.click()
  await expect(form.getByRole('alert')).toHaveText('Enter a name for the new project.')
  await form.getByLabel('Name').fill(' webshop ')
  await create.click()
  await expect(form.getByRole('alert')).toHaveText('Webshop already exists. Choose another name.')
  await form.getByLabel('Name').fill('Data platform')
  await form.getByLabel('Description (optional)').fill('Reports for every team.')
  await create.click()
  await expect(form.getByRole('alert')).toHaveText('Choose a department for the new project.')
  await chooseDepartment(page, 'Whole company')
  await form.getByRole('combobox', { name: 'Classification' }).click()
  await page.getByRole('option', { name: 'Confidential' }).click()
  // The meaning of "without a department" changed, so the user chooses again.
  await expect(form.getByRole('combobox', { name: 'Department' })).toHaveText('Choose a department')
  await chooseDepartment(page, 'No department')
  await create.click()

  await expect(page.getByRole('heading', { level: 1, name: 'Data platform' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Projects' })).toContainText('Data platform')
  const documents = page.getByRole('region', { name: 'Documents' })
  await expect(documents).toContainText('Reports for every team.')
  await expect(documents).toContainText('DepartmentNo departmentClassificationConfidentialStatusActive')
  await documents.getByRole('button', { name: 'Upload the first guide' }).click()
  const upload = page.getByRole('dialog', { name: 'Upload a PDF' })
  await expect(upload.getByRole('combobox', { name: 'Belongs to' })).toHaveText('Data platform')
  await upload.getByLabel('PDF file').setInputFiles(pdf)
  await upload.getByRole('button', { name: 'Upload' }).click()
  await expect(upload).toBeHidden()
  await expect(documents.getByRole('listitem')).toHaveText([/cache-guide/])
})

test('creates a project from the sidebar, also on a phone', async ({ page }) => {
  await signIn(page)
  const add = page.getByRole('button', { name: 'New project' })
  const form = page.getByRole('dialog', { name: 'New project' })
  await add.hover()
  await expect(page.getByRole('tooltip')).toHaveText('New project')
  await add.click()
  await form.getByLabel('Name').fill('Data platform')
  await chooseDepartment(page, 'Finance')
  await form.getByRole('button', { name: 'Create project' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Data platform' })).toBeVisible()
  await expect(form).toBeHidden()

  await page.setViewportSize({ width: 375, height: 667 })
  await page.getByRole('button', { name: 'Toggle Sidebar' }).first().click()
  await add.click()
  await form.getByLabel('Name').fill('Search')
  await chooseDepartment(page, 'IT')
  await form.getByRole('button', { name: 'Create project' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Search' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
