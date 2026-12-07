import { test, expect } from '@playwright/test'

// Helpers to run code inside the app to open the confirm dialog
async function openConfirm(page, title: string, subtitle: string | null, message: string) {
  await page.evaluate(([title, subtitle, message]) => {
    // Wait for angular to bootstrap and then use $tgConfirm
    function withInjector(cb: (inj: any) => void) {
      const tryGet = () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const anyWin = window as any
        if (!anyWin.angular) return null
        const body = document.querySelector('body')
        if (!body) return null
        // Some angular bootstraps bind injector on body
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const inj = (anyWin.angular as any).element(body).injector()
          return inj || null
        } catch {
          return null
        }
      }
      const inj = tryGet()
      if (!inj) throw new Error('Angular injector not ready')
      cb(inj)
    }

    withInjector((inj) => {
      const $tgConfirm = inj.get('$tgConfirm')
      $tgConfirm.ask(title, subtitle, message)
    })
  }, [title, subtitle, message])
}

test('epic unlink confirmation renders bold name', async ({ page }) => {
  await page.goto('/')
  await page.waitForTimeout(1000)

  const epicName = 'Sample Epic'
  const title = 'Remove relationship with epic'
  const subtitle = 'Plain <em>not html</em>'
  const message = `Are you sure you want to remove the relationship of this user story with its epic <strong>${epicName}</strong>?`

  await openConfirm(page, title, subtitle, message)
  await page.waitForTimeout(1000)

  const strong = page.locator('.lightbox-generic-ask .message strong')
  await expect(strong).toHaveText(epicName)
  await page.waitForTimeout(1000)

  const subtitleEl = page.locator('.lightbox-generic-ask .subtitle')
  await expect(subtitleEl.locator('em')).toHaveCount(0)
  await page.waitForTimeout(1000)

  const messageText = await page.locator('.lightbox-generic-ask .message').innerText()
  expect(messageText).not.toContain('<strong>')
  await page.waitForTimeout(1000)
})
