import { test, expect } from '@playwright/test'

// Backend'in ana sayfası yok; kök adres next.config.ts'teki redirect ile panele yönlenir.
// Bu test o yönlendirmenin bozulmadığını doğrular.
test.describe('Kök adres', () => {
  test('/ adresi yönetim paneline yönlendirir', async ({ page }) => {
    await page.goto('http://localhost:3000/')

    // Giriş yapılmamışsa panel ayrıca /admin/login'e yönlendirir; ikisi de kabul.
    await expect(page).toHaveURL(/\/admin(\/login)?$/)
    await expect(page.locator('#field-email')).toBeVisible()
  })
})
