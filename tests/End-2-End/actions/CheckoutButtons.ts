import {Locator, Page} from '@playwright/test';

/**
 * The French language packs disagree on these labels: community-engineering/language-fr_fr
 * renders "Valider la Commande" and "Vérification et paiement" where older packs render
 * "Passez la commande" and "Vérification & Paiement".
 */
export function placeOrderButton(page: Page): Locator {
    return page.getByRole('button', {name: /Passez la commande|Valider la Commande/i});
}

export function proceedToPaymentButton(page: Page): Locator {
    return page.getByRole('button', {name: /Proceed to V\u00e9rification/i});
}
