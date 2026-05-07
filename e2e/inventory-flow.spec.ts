import { expect, test } from "@playwright/test";

function uniqueCode(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

test("商品登録からスキャン入庫して在庫一覧に反映される", async ({ page }) => {
  const sku = uniqueCode("JAN");
  const name = uniqueCode("商品");

  await page.goto("/");
  await page.locator('input[name="name"]').fill(name);
  await page.locator('input[name="sku"]').fill(sku);
  await page.locator('input[name="category"]').fill("テスト");
  await page.getByRole("button", { name: "登録" }).click();

  await page.goto("/scan");
  await page.locator('select').first().selectOption("in");
  await page.locator('input[type="number"]').first().fill("3");
  await page.locator('input[placeholder="ここにフォーカスしたままスキャン"]').fill(sku);
  await page.locator('input[placeholder="ここにフォーカスしたままスキャン"]').press("Enter");
  await expect(page.getByText("処理成功")).toBeVisible();

  await page.goto("/inventory");
  const row = page.locator("tr", { hasText: sku });
  await expect(row).toBeVisible();
  await expect(row).toContainText(name);
  await expect(row).toContainText("3");
});

test("未登録コードはスキャン失敗になる", async ({ page }) => {
  await page.goto("/scan");
  await page.locator('select').first().selectOption("out");
  await page.locator('input[type="number"]').first().fill("1");
  await page
    .locator('input[placeholder="ここにフォーカスしたままスキャン"]')
    .fill(uniqueCode("UNKNOWN"));
  await page.locator('input[placeholder="ここにフォーカスしたままスキャン"]').press("Enter");
  await expect(page.getByText("処理失敗（未登録コード/在庫不足の可能性）")).toBeVisible();
});

test("/inventory ページが表示される", async ({ page }) => {
  await page.goto("/inventory");
  await expect(page.getByRole("heading", { name: "在庫一覧" })).toBeVisible();
});
