import { test, expect } from '@playwright/test';

test.describe('Ficha de estación', () => {
  test('muestra los datos técnicos, el estado sin confirmar y la verificación', async ({ page }) => {
    await page.goto('/estaciones/rosario');
    await expect(page.getByRole('heading', { level: 1, name: 'Rosario' })).toBeVisible();
    await expect(page.getByText('Estado sin confirmar').first()).toBeVisible();
    await expect(page.getByText('Reportado por la comunidad').first()).toBeVisible();
    await expect(page.getByText('ISDB-T').first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ver en el mapa' })).toHaveAttribute(
      'href',
      '/mapa?estacion=arg-rosario',
    );
  });

  test('las señales muestran su frecuencia y los campos sin dato muestran un texto explícito', async ({ page }) => {
    await page.goto('/estaciones/rosario');
    await expect(page.getByText('521.143 MHz').first()).toBeVisible();
    await expect(page.getByText('Sin información verificada').first()).toBeVisible();
  });

  test('una estación con señales locales de ARSAT las lista junto a las nacionales', async ({ page }) => {
    await page.goto('/estaciones/ushuaia');
    await expect(page.getByText('TVP Fueguina').first()).toBeVisible();
    await expect(page.getByText('Encuentro').first()).toBeVisible();
  });

  test('el listado de estaciones enlaza correctamente a cada ficha', async ({ page }) => {
    await page.goto('/estaciones');
    await page.getByPlaceholder('Buscar por estación o localidad').fill('Rosario');
    await page.getByRole('link', { name: 'Rosario', exact: true }).click();
    await expect(page).toHaveURL(/\/estaciones\/rosario/);
    await expect(page.getByRole('heading', { level: 1, name: 'Rosario' })).toBeVisible();
  });
});
