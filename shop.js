const PRODUCTS = {
  apple: { name: "Apple", emoji: "🍏" },
  banana: { name: "Banana", emoji: "🍌" },
  lemon: { name: "Lemon", emoji: "🍋" },
  strawberry: { name: "Strawberry", emoji: "🍓" },
};

function getBasket() {
  try {
    const raw = localStorage.getItem("basket");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Migrate old format (flat array of product strings) to new format
    if (parsed.length > 0 && typeof parsed[0] === "string") {
      const migrated = [];
      const seen = {};
      for (const product of parsed) {
        if (!seen[product]) {
          seen[product] = 0;
          migrated.push({ product, quantity: 0 });
        }
        seen[product]++;
      }
      localStorage.setItem("basket", JSON.stringify(migrated));
      return migrated;
    }
    return parsed;
  } catch (error) {
    console.warn("Error parsing basket from localStorage:", error);
    return [];
  }
}

function getBasketTotal() {
  const basket = getBasket();
  return basket.reduce((sum, item) => sum + item.quantity, 0);
}

function canAddProduct(product) {
  const basket = getBasket();
  const hasStrawberry = basket.some(item => item.product === "strawberry");
  const hasBanana = basket.some(item => item.product === "banana");

  if (product === "strawberry" && hasBanana) {
    return { allowed: false, message: "Strawberries and bananas cannot be combined." };
  }
  if (product === "banana" && hasStrawberry) {
    return { allowed: false, message: "Strawberries and bananas cannot be combined." };
  }
  return { allowed: true };
}

function addToBasket(product) {
  const check = canAddProduct(product);
  if (!check.allowed) {
    alert(check.message);
    return false;
  }
  const basket = getBasket();
  const existing = basket.find(item => item.product === product);
  if (existing) {
    existing.quantity += 1;
  } else {
    basket.push({ product, quantity: 1 });
  }
  localStorage.setItem("basket", JSON.stringify(basket));
  return true;
}

function addMultipleToBasket(product, count) {
  const check = canAddProduct(product);
  if (!check.allowed) {
    alert(check.message);
    return false;
  }
  const basket = getBasket();
  const existing = basket.find(item => item.product === product);
  if (existing) {
    existing.quantity += count;
  } else {
    basket.push({ product, quantity: count });
  }
  localStorage.setItem("basket", JSON.stringify(basket));
  return true;
}

function clearBasket() {
  localStorage.removeItem("basket");
}

function renderBasket() {
  const basket = getBasket();
  const basketList = document.getElementById("basketList");
  const cartButtonsRow = document.querySelector(".cart-buttons-row");
  if (!basketList) return;
  basketList.innerHTML = "";
  if (basket.length === 0) {
    basketList.innerHTML = "<li>No products in basket.</li>";
    if (cartButtonsRow) cartButtonsRow.style.display = "none";
    return;
  }
  basket.forEach((entry) => {
    const item = PRODUCTS[entry.product];
    if (item) {
      const li = document.createElement("li");
      li.innerHTML = `<span class='basket-emoji'>${item.emoji}</span> <span>${item.name}</span> <span class='basket-quantity'>(${entry.quantity})</span>`;
      basketList.appendChild(li);
    }
  });
  if (cartButtonsRow) cartButtonsRow.style.display = "flex";
}

function renderBasketIndicator() {
  const total = getBasketTotal();
  let indicator = document.querySelector(".basket-indicator");
  if (!indicator) {
    const basketLink = document.querySelector(".basket-link");
    if (!basketLink) return;
    indicator = document.createElement("span");
    indicator.className = "basket-indicator";
    basketLink.appendChild(indicator);
  }
  if (total > 0) {
    indicator.textContent = total;
    indicator.style.display = "flex";
  } else {
    indicator.style.display = "none";
  }
}

// Call this on page load and after basket changes
if (document.readyState !== "loading") {
  renderBasketIndicator();
} else {
  document.addEventListener("DOMContentLoaded", renderBasketIndicator);
}

// Patch basket functions to update indicator
const origAddToBasket = window.addToBasket;
window.addToBasket = function (product) {
  origAddToBasket(product);
  renderBasketIndicator();
};
const origAddMultipleToBasket = window.addMultipleToBasket;
window.addMultipleToBasket = function (product, count) {
  origAddMultipleToBasket(product, count);
  renderBasketIndicator();
};
const origClearBasket = window.clearBasket;
window.clearBasket = function () {
  origClearBasket();
  renderBasketIndicator();
};
