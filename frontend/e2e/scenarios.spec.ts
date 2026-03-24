/**
 * DLL Advanced Pricing Engine — 5 Demo Scenario E2E Tests
 * =========================================================
 * Mirrors the backend test_demo_scenarios.py assertions in the browser.
 *
 * Prerequisites:
 *   1. Backend running: cd backend && uvicorn app.main:app --reload --port 8064
 *   2. Frontend running: cd frontend && npm run dev
 *   3. Run tests: npm run test:e2e
 *
 * Scenario map (matches backend 24/24 verified results):
 *   S1 — Gold Standard       D003/C010/E003  Structured $2.8M  → HITL NONE, compliance PASS, 4 scenarios
 *   S2 — Edge WARN            D002/C007/E007  Structured $850K  → HITL HARD, compliance PASS, 4 scenarios
 *   S3 — All New Entities     New/New/New     Structured $1.2M  → compliance PASS, pipeline-complete
 *   S4 — High-Risk Flow       D004/New/E004   Flow $450K        → HITL HARD, no scenario-table
 *   S5 — Compliance BLOCK     D005/C005/E005  Structured $3.5M  → compliance BLOCK, HITL HARD
 */

import { test, expect, Page } from '@playwright/test';

// ── Constants ─────────────────────────────────────────────────────────────────

const PIPELINE_TIMEOUT = 150_000; // 2.5 min — LLM agents can be slow
const MODAL_TIMEOUT    =  30_000; // 30 s for ML classification to return

// ── Helper: navigate and wait for dropdowns ───────────────────────────────────

async function goToWorkbench(page: Page) {
  await page.goto('/');
  // Options inside <select> are never "visible" in the CSS sense — use 'attached'
  await page.waitForSelector(
    '[data-testid="select-dealer"] option:not([value=""])',
    { timeout: 15_000, state: 'attached' }
  );
}

// ── Helper: fill the main deal entry form ─────────────────────────────────────

async function fillForm(page: Page, opts: {
  dealerId?:     string;
  customerId?:   string;
  equipmentId?:  string;
  dealSize:      number;
  termMonths?:   number;
  dealType?:     'Flow' | 'Structured';
  advanceRate?:  number;
  residualValue?: number;
}) {
  if (opts.dealerId)    await page.selectOption('[data-testid="select-dealer"]',    opts.dealerId);
  if (opts.customerId)  await page.selectOption('[data-testid="select-customer"]',  opts.customerId);
  if (opts.equipmentId) await page.selectOption('[data-testid="select-equipment"]', opts.equipmentId);

  await page.fill('[data-testid="input-deal-size"]', String(opts.dealSize));

  if (opts.termMonths !== undefined)
    await page.selectOption('[data-testid="select-term"]', String(opts.termMonths));
  if (opts.dealType)
    await page.selectOption('[data-testid="select-deal-type"]', opts.dealType);
  if (opts.advanceRate !== undefined)
    await page.fill('[data-testid="input-advance-rate"]', String(opts.advanceRate));
  if (opts.residualValue !== undefined)
    await page.fill('[data-testid="input-residual-value"]', String(opts.residualValue));
}

// ── Helper: create a new dealer via modal ─────────────────────────────────────

async function addNewDealer(page: Page, name: string, segment: string, region = 'West') {
  await page.click('[data-testid="btn-add-dealer"]');
  await page.fill('[data-testid="modal-dealer-name"]', name);
  await page.selectOption('[data-testid="modal-dealer-segment"]', segment);
  await page.selectOption('[data-testid="modal-dealer-region"]', region);
  await page.click('[data-testid="modal-dealer-save"]');
  // Wait for ML classification result screen then click Done
  await page.waitForSelector('button:has-text("Done")', { timeout: MODAL_TIMEOUT });
  await page.click('button:has-text("Done")');
  // Wait for modal to fully close
  await expect(page.locator('[data-testid="modal-dealer-name"]')).not.toBeVisible({ timeout: 5_000 });
}

// ── Helper: create a new customer via modal ───────────────────────────────────

async function addNewCustomer(
  page: Page,
  name: string,
  industry: string,
  creditRating: string
) {
  await page.click('[data-testid="btn-add-customer"]');
  await page.fill('[data-testid="modal-customer-name"]', name);
  await page.selectOption('[data-testid="modal-customer-industry"]', industry);

  // Disable ML prediction so we can set the credit rating manually
  const mlToggle = page.locator('[data-testid="modal-customer-ml-toggle"]');
  if (await mlToggle.isChecked()) await mlToggle.uncheck();

  await page.selectOption('[data-testid="modal-customer-rating"]', creditRating);
  await page.click('[data-testid="modal-customer-save"]');
  // Wait for ML classification result screen then click Done
  await page.waitForSelector('button:has-text("Done")', { timeout: MODAL_TIMEOUT });
  await page.click('button:has-text("Done")');
  await expect(page.locator('[data-testid="modal-customer-name"]')).not.toBeVisible({ timeout: 5_000 });
}

// ── Helper: create new equipment via modal ────────────────────────────────────

async function addNewEquipment(
  page: Page,
  name: string,
  manufacturer: string,
  assetClass: string
) {
  await page.click('[data-testid="btn-add-equipment"]');
  await page.fill('[data-testid="modal-equip-name"]', name);
  await page.fill('[data-testid="modal-equip-manufacturer"]', manufacturer);
  await page.selectOption('[data-testid="modal-equip-asset-class"]', assetClass);
  await page.click('[data-testid="modal-equip-save"]');
  // Equipment modal closes immediately on success (no ML result screen)
  await expect(page.locator('[data-testid="modal-equip-name"]')).not.toBeVisible({ timeout: 10_000 });
}

// ── Helper: submit form and wait for pipeline-complete badge ──────────────────

async function runPipeline(page: Page) {
  await page.click('[data-testid="btn-run"]');
  await page.waitForSelector('[data-testid="pipeline-complete"]', { timeout: PIPELINE_TIMEOUT });
}

// ── Helper: get scenario row count from the table ─────────────────────────────

async function getScenarioRowCount(page: Page): Promise<number> {
  const table = page.locator('[data-testid="scenario-table"]');
  const visible = await table.isVisible().catch(() => false);
  if (!visible) return 0;
  return table.locator('tbody tr').count();
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEST SUITE
// ═══════════════════════════════════════════════════════════════════════════════

test.describe('DLL 5 Demo Scenario E2E', () => {

  // ── S1: Gold Standard ───────────────────────────────────────────────────────
  test('S1 — Gold Standard: HITL NONE, compliance PASS, 4 scenarios', async ({ page }) => {
    await goToWorkbench(page);

    await fillForm(page, {
      dealerId:     'D003',
      customerId:   'C010',
      equipmentId:  'E003',
      dealSize:     2_800_000,
      termMonths:   60,
      dealType:     'Structured',
      advanceRate:  0.78,
      residualValue: 0.25,
    });

    await runPipeline(page);

    // HITL banner must NOT be present (confidence ≥ 85% → HITL NONE)
    await expect(page.locator('[data-testid="hitl-banner"]')).not.toBeVisible();

    // Compliance must be PASS
    const badge = page.locator('[data-testid="compliance-status"]');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveAttribute('data-status', 'PASS');

    // 4 scenario rows
    const rowCount = await getScenarioRowCount(page);
    expect(rowCount).toBe(4);
  });

  // ── S2: Edge WARN ───────────────────────────────────────────────────────────
  test('S2 — Edge WARN: HITL HARD, 4 scenarios (BB customer, AR 82%)', async ({ page }) => {
    await goToWorkbench(page);

    await fillForm(page, {
      dealerId:     'D002',
      customerId:   'C007',
      equipmentId:  'E007',
      dealSize:     850_000,
      termMonths:   72,
      dealType:     'Structured',
      advanceRate:  0.82,
      residualValue: 0.20,
    });

    await runPipeline(page);

    // HITL banner must be present with flag=HARD
    const banner = page.locator('[data-testid="hitl-banner"]');
    await expect(banner).toBeVisible();
    await expect(banner).toHaveAttribute('data-flag', 'HARD');

    // 4 scenario rows (Structured deal — Agent 4 runs)
    const rowCount = await getScenarioRowCount(page);
    expect(rowCount).toBe(4);
  });

  // ── S3: All New Entities ─────────────────────────────────────────────────────
  test('S3 — All New Entities: compliance PASS, pipeline completes', async ({ page }) => {
    await goToWorkbench(page);

    // Create new dealer via modal
    await addNewDealer(page, 'NovaTech Capital', 'Technology');

    // Create new customer via modal (disable ML, use manual A rating)
    await addNewCustomer(page, 'BrightWave Robotics', 'Technology', 'A');

    // Create new equipment via modal
    await addNewEquipment(page, 'FANUC Robot Arm Series', 'FANUC', 'Manufacturing Equipment');

    // The modals auto-select the new entities, just fill deal parameters
    await fillForm(page, {
      dealSize:      1_200_000,
      termMonths:    48,
      dealType:      'Structured',
      advanceRate:   0.78,
      residualValue: 0.28,
    });

    await runPipeline(page);

    // Pipeline-complete badge already confirmed by runPipeline()
    await expect(page.locator('[data-testid="pipeline-complete"]')).toBeVisible();

    // Compliance must be PASS (new A-rated customer, reasonable parameters)
    const badge = page.locator('[data-testid="compliance-status"]');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveAttribute('data-status', 'PASS');
  });

  // ── S4: High-Risk Flow ───────────────────────────────────────────────────────
  test('S4 — High-Risk Flow: HITL HARD, no scenario table (Flow deal)', async ({ page }) => {
    await goToWorkbench(page);

    // Select existing dealer & equipment, create new BB-rated customer
    await page.selectOption('[data-testid="select-dealer"]', 'D004');
    await page.selectOption('[data-testid="select-equipment"]', 'E004');
    await addNewCustomer(page, 'RapidScale Startups LLC', 'Technology', 'BB');

    await fillForm(page, {
      dealSize:      450_000,
      termMonths:    60,
      dealType:      'Flow',
      advanceRate:   0.78,
      residualValue: 0.20,
    });

    await runPipeline(page);

    // HITL must be HARD (BB new customer, low confidence)
    const banner = page.locator('[data-testid="hitl-banner"]');
    await expect(banner).toBeVisible();
    await expect(banner).toHaveAttribute('data-flag', 'HARD');

    // No scenario table (Flow deals skip Agent 4)
    await expect(page.locator('[data-testid="scenario-table"]')).not.toBeVisible();
  });

  // ── S5: Compliance BLOCK ─────────────────────────────────────────────────────
  test('S5 — Compliance BLOCK: AR 92% blocked, HITL HARD', async ({ page }) => {
    await goToWorkbench(page);

    await fillForm(page, {
      dealerId:     'D005',
      customerId:   'C005',
      equipmentId:  'E005',
      dealSize:     3_500_000,
      termMonths:   84,
      dealType:     'Structured',
      advanceRate:  0.92,
      residualValue: 0.10,
    });

    await runPipeline(page);

    // Compliance badge must be BLOCK (AR = 92% > 90% cap)
    const badge = page.locator('[data-testid="compliance-status"]');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveAttribute('data-status', 'BLOCK');

    // Compliance BLOCK forces HITL HARD regardless of confidence
    const banner = page.locator('[data-testid="hitl-banner"]');
    await expect(banner).toBeVisible();
    await expect(banner).toHaveAttribute('data-flag', 'HARD');
  });

});
