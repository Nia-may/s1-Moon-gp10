// Feature: Promotions · owner 2418784
// Calculates subtotals and promotion discounts.

export function calculateDiscount(subtotal, promo) {
  if (!promo || !promo.active) return 0

  const percent = Number(promo.discountPercent)

  if (!Number.isFinite(percent) ||
      percent < 1 || percent > 100) {
    return 0
  }

  return Math.round(subtotal * percent) / 100
}

export function getShopSubtotal(cart, shopId) {
  return cart
    .filter((line) => line.item.vendorId === shopId)
    .reduce(
      (sum, line) => sum + line.item.price * line.qty,
      0
    )
}

export function calculateTotalDiscount(cart, promos) {
  return Object.values(promos).reduce((sum, promo) => {
    const subtotal = getShopSubtotal(cart, promo.shopId)

    return sum + calculateDiscount(subtotal, promo)
  }, 0)
}
