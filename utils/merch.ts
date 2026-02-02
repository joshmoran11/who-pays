
/**
 * WHO PAYS MERCH REDEMPTION RULES
 * Tickets: 12 tickets = $1 (whole dollars only)
 * Tokens: 1 token = $1
 */
export function calculateMerchCosts(priceUsd: number) {
  // Convert USD to cents for the requested formula
  const priceCents = Math.round(priceUsd * 100);
  // Round UP to whole dollars (tickets cannot be broken)
  const priceDollars = Math.ceil(priceCents / 100);

  return {
    priceDollars,
    ticketCost: priceDollars * 12, // 12 tickets per $1
    tokenCost: priceDollars,       // 1 token per $1
  };
}

/**
 * Validates if a product can be paid for with the selected method.
 * Note: Token payments strictly use "Unlocked Tokens" as per business rules.
 */
export function validatePaymentEligibility(product: { category: string }, paymentMethod: string, userBalance: number, costValue: number) {
  if (paymentMethod === "TICKETS") {
    // Only merch category is allowed for ticket redemption (physical merchandise)
    if (product.category !== "merch") {
      return { eligible: false, error: "Tickets can only be used for physical merchandise." };
    }

    if (userBalance < costValue) {
      return { eligible: false, error: "Insufficient stacked tickets for this purchase." };
    }
  }

  if (paymentMethod === "tokens") {
    if (userBalance < costValue) {
      return { eligible: false, error: "Insufficient unlocked tokens for this purchase." };
    }
  }

  return { eligible: true };
}
