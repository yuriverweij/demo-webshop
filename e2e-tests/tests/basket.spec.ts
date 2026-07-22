import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
});

test("should add a product to the basket", async ({ page }) => {
  await test.step("Given the shopper is viewing Apple", async () => {
    await page.goto("/product-apple.html");
  });

  await test.step("When the shopper adds Apple to the basket", async () => {
    await page.getByRole("button", { name: "Add Apple to basket" }).click();
    await page.getByRole("link", { name: "View shopping basket" }).click();
  });

  await test.step("Then Apple is in the basket", async () => {
    await expect(page.getByRole("list", { name: "Shopping basket items" })).toContainText("Apple");
    await expect(page.getByRole("button", { name: "Clear all items from basket" })).toBeVisible();
  });
});

test("should combine identical line items", async ({ page }) => {
  await test.step("Given the shopper adds Apple twice", async () => {
    await page.goto("/product-apple.html");
    await page.getByRole("button", { name: "Add Apple to basket" }).click();
    await page.getByRole("button", { name: "Add Apple to basket" }).click();
  });

  await test.step("When the shopper views the basket", async () => {
    await page.getByRole("link", { name: "View shopping basket" }).click();
  });

  await test.step("Then Apple appears as a single line item with quantity 2", async () => {
    const basket = page.getByRole("list", { name: "Shopping basket items" });
    await expect(basket).toContainText("Apple (2)");
    await expect(basket.getByRole("listitem")).toHaveCount(1);
  });
});

test("should combine addMultiple and addToBasket", async ({ page }) => {
  await test.step("Given the shopper adds 5 Apples then 1 more", async () => {
    await page.goto("/product-apple.html");
    await page.getByRole("button", { name: "Add 5 Apples to basket" }).click();
    await page.getByRole("button", { name: "Add Apple to basket" }).click();
  });

  await test.step("When the shopper views the basket", async () => {
    await page.getByRole("link", { name: "View shopping basket" }).click();
  });

  await test.step("Then Apple appears as a single line item with quantity 6", async () => {
    const basket = page.getByRole("list", { name: "Shopping basket items" });
    await expect(basket).toContainText("Apple (6)");
    await expect(basket.getByRole("listitem")).toHaveCount(1);
  });
});

test("should show separate line items for different products", async ({ page }) => {
  await test.step("Given the shopper adds Apple and Banana", async () => {
    await page.goto("/product-apple.html");
    await page.getByRole("button", { name: "Add Apple to basket" }).click();
    await page.goto("/product-banana.html");
    await page.getByRole("button", { name: "Add Banana to basket" }).click();
  });

  await test.step("When the shopper views the basket", async () => {
    await page.getByRole("link", { name: "View shopping basket" }).click();
  });

  await test.step("Then each product appears as a separate line item with quantity 1", async () => {
    const basket = page.getByRole("list", { name: "Shopping basket items" });
    await expect(basket).toContainText("Apple (1)");
    await expect(basket).toContainText("Banana (1)");
    await expect(basket.getByRole("listitem")).toHaveCount(2);
  });
});

test("should update badge with total quantity", async ({ page }) => {
  await test.step("Given the shopper adds 2 Apples and 3 Bananas", async () => {
    await page.goto("/product-apple.html");
    await page.getByRole("button", { name: "Add Apple to basket" }).click();
    await page.getByRole("button", { name: "Add Apple to basket" }).click();
    await page.goto("/product-banana.html");
    await page.getByRole("button", { name: "Add Banana to basket" }).click();
    await page.getByRole("button", { name: "Add Banana to basket" }).click();
    await page.getByRole("button", { name: "Add Banana to basket" }).click();
  });

  await test.step("When the shopper views the basket", async () => {
    await page.getByRole("link", { name: "View shopping basket" }).click();
  });

  await test.step("Then the badge shows the total count of 5", async () => {
    await expect(page.getByText("5")).toBeVisible();
  });
});

test("should remove a product from the basket", async ({ page }) => {
  await test.step("Given Apple is in the shopper's basket", async () => {
    await page.goto("/product-apple.html");
    await page.getByRole("button", { name: "Add Apple to basket" }).click();
    await page.goto("/basket.html");
    await expect(page.getByRole("list", { name: "Shopping basket items" })).toContainText("Apple");
  });

  await test.step("When the shopper clears the basket", async () => {
    await page.getByRole("button", { name: "Clear all items from basket" }).click();
  });

  await test.step("Then the basket is empty", async () => {
    await expect(page.getByRole("list", { name: "Shopping basket items" })).toHaveText("No products in basket.");
    await expect(page.getByRole("button", { name: "Clear all items from basket" })).toBeHidden();
  });
});

test("should add Strawberry to the basket", async ({ page }) => {
  await test.step("Given the shopper is viewing Strawberry", async () => {
    await page.goto("/product-strawberry.html");
  });

  await test.step("When the shopper adds Strawberry to the basket", async () => {
    await page.getByRole("button", { name: "Add Strawberry to basket" }).click();
    await page.getByRole("link", { name: "View shopping basket" }).click();
  });

  await test.step("Then Strawberry is in the basket", async () => {
    await expect(page.getByRole("list", { name: "Shopping basket items" })).toContainText("Strawberry");
    await expect(page.getByRole("button", { name: "Clear all items from basket" })).toBeVisible();
  });
});

test("should prevent adding Strawberry when Banana is in basket", async ({ page }) => {
  await test.step("Given Banana is in the shopper's basket", async () => {
    await page.goto("/product-banana.html");
    await page.getByRole("button", { name: "Add Banana to basket" }).click();
  });

  await test.step("When the shopper tries to add Strawberry", async () => {
    await page.goto("/product-strawberry.html");
    page.on("dialog", dialog => {
      expect(dialog.message()).toContain("Strawberries and bananas cannot be combined.");
      dialog.dismiss();
    });
    await page.getByRole("button", { name: "Add Strawberry to basket" }).click();
  });

  await test.step("Then Banana remains in basket and Strawberry is not added", async () => {
    await page.getByRole("link", { name: "View shopping basket" }).click();
    await expect(page.getByRole("list", { name: "Shopping basket items" })).toContainText("Banana");
    await expect(page.getByRole("list", { name: "Shopping basket items" })).not.toContainText("Strawberry");
  });
});

test("should prevent adding Banana when Strawberry is in basket", async ({ page }) => {
  await test.step("Given Strawberry is in the shopper's basket", async () => {
    await page.goto("/product-strawberry.html");
    await page.getByRole("button", { name: "Add Strawberry to basket" }).click();
  });

  await test.step("When the shopper tries to add Banana", async () => {
    await page.goto("/product-banana.html");
    page.on("dialog", dialog => {
      expect(dialog.message()).toContain("Strawberries and bananas cannot be combined.");
      dialog.dismiss();
    });
    await page.getByRole("button", { name: "Add Banana to basket" }).click();
  });

  await test.step("Then Strawberry remains in basket and Banana is not added", async () => {
    await page.getByRole("link", { name: "View shopping basket" }).click();
    await expect(page.getByRole("list", { name: "Shopping basket items" })).toContainText("Strawberry");
    await expect(page.getByRole("list", { name: "Shopping basket items" })).not.toContainText("Banana");
  });
});

test("should allow Strawberry and other fruits together", async ({ page }) => {
  await test.step("Given the shopper adds Strawberry and Apple", async () => {
    await page.goto("/product-strawberry.html");
    await page.getByRole("button", { name: "Add Strawberry to basket" }).click();
    await page.goto("/product-apple.html");
    await page.getByRole("button", { name: "Add Apple to basket" }).click();
  });

  await test.step("When the shopper views the basket", async () => {
    await page.getByRole("link", { name: "View shopping basket" }).click();
  });

  await test.step("Then both Strawberry and Apple are in the basket", async () => {
    const basket = page.getByRole("list", { name: "Shopping basket items" });
    await expect(basket).toContainText("Strawberry");
    await expect(basket).toContainText("Apple");
    await expect(basket.getByRole("listitem")).toHaveCount(2);
  });
});
