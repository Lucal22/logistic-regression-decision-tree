import { test, expect } from '@playwright/test';

test.describe('SAD Futebol - Testes Caixa-Preta E2E', () => {
    test('E2E 1: Deve navegar da Homepage para o Painel e simular cenário de Alto Volume Ofensivo', async ({ page }) => {
        await page.goto('/');
        await page.getByTestId('btn-acessar-painel').click();
        await expect(page).toHaveURL(/\/painel/);

        await page.getByTestId('input-chutes').fill('19');
        await page.getByTestId('input-posse').fill('65');
        await page.getByTestId('input-passes').fill('520');
        await page.getByTestId('input-escanteios').fill('9');
        await page.getByTestId('btn-local-mandante').click();

        await page.getByTestId('btn-simular').click();

        await expect(page.getByTestId('card-veredito-sad')).toBeVisible({ timeout: 10000 });
        await expect(page.getByTestId('card-veredito-sad')).toContainText(/Alto volume de finalizações/i);
        await expect(page.getByTestId('card-arvore-decisao')).toBeVisible();
        await expect(page.getByTestId('card-regressao-logistica')).toBeVisible();
        await expect(page.getByTestId('card-arvore-resultado')).toBeVisible();
        await expect(page.getByTestId('card-regressao-resultado')).toBeVisible();
    });

    test('E2E 2: Deve simular cenário de Baixo Volume Ofensivo e identificar ausência de indicadores acima da média', async ({ page }) => {
        await page.goto('/painel');

        const inputChutes = page.getByTestId('input-chutes');
        await inputChutes.click();
        await inputChutes.fill('2');
        await inputChutes.blur();

        const inputPosse = page.getByTestId('input-posse');
        await inputPosse.click();
        await inputPosse.fill('28');
        await inputPosse.blur();

        await page.getByTestId('input-passes').fill('210');
        await page.getByTestId('input-escanteios').fill('1');
        await page.getByTestId('btn-local-visitante').click();

        await page.getByTestId('btn-simular').click();

        await expect(page.getByTestId('card-veredito-sad')).toBeVisible({ timeout: 10000 });
        await expect(page.getByTestId('card-veredito-sad')).toContainText(/Nenhum indicador ofensivo acima da média identificado/i);
        await expect(page.getByTestId('card-arvore-decisao')).toBeVisible();
        await expect(page.getByTestId('card-regressao-logistica')).toBeVisible();
    });

    test('E2E 3: Deve bloquear envio (botão desabilitado) ao informar valores fora de faixa (posse = 150% e chutes negativos)', async ({ page }) => {
        await page.goto('/painel');

        await page.getByTestId('input-chutes').fill('-5');
        await page.getByTestId('input-posse').fill('150');
        await page.getByTestId('input-posse').blur();

        await expect(page.getByTestId('btn-simular')).toBeDisabled();
        await expect(page.getByTestId('card-veredito-sad')).not.toBeVisible();
    });

    test('E2E 4: Deve executar o lote de 12 cenários no Teste Manual e consultar Métricas Globais', async ({ page }) => {
        await page.goto('/painel');

        await page.getByTestId('tab-teste-manual').click();
        await page.getByTestId('btn-carregar-12-cenarios').click();
        await page.getByTestId('btn-executar-lote').click();

        await expect(page.getByText(/Acurácia/i).first()).toBeVisible({ timeout: 10000 });
        await expect(page.getByText(/Verdadeiro Positivo/i).first()).toBeVisible();

        await page.getByTestId('tab-metricas').click();

        await expect(page.getByText(/Precisão/i).first()).toBeVisible({ timeout: 10000 });
        await expect(page.getByText(/Recall/i).first()).toBeVisible();
        await expect(page.getByText(/F1-Score/i).first()).toBeVisible();
    });
});