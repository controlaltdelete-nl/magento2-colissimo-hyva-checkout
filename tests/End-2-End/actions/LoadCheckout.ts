import {expect, Locator, Page} from "@playwright/test";
import {waitForMagewireIdle} from "./WaitForMagewireIdle";

export default class LoadCheckout {
    checkout: string;

    constructor(checkout: string) {
        this.checkout = checkout;
    }

    async execute(page: Page) {
        await this.addProductToCartFromHomepage(page);
        await this.openCheckout(page);
        await this.fillEmailAddress(page);
        await this.fillShippingAddress(page);
        await this.waitForPickupRetraitShippingMethod(page);
    }

    private async addProductToCartFromHomepage(page: Page): Promise<void> {
        await page.goto(`/${this.checkout}/`, {waitUntil: 'networkidle'});

        await page.locator('form[data-sku="24-MG04"]').locator('button[data-addto="cart"]').click();
        await page.waitForSelector('.loading-mask', {state: 'hidden', timeout: 30000});
    }

    private async openCheckout(page: Page): Promise<void> {
        await page.goto(`/${this.checkout}/checkout`, {waitUntil: 'networkidle'});

        await expect(page).toHaveURL(/\/checkout/);
        await waitForMagewireIdle(page);
    }

    private getEmailAddressField(page: Page): Locator {
        return page.getByRole('group', {name: 'Informations de contact'}).getByLabel(/Adresse e-?mail/);
    }

    private async fillEmailAddress(page: Page): Promise<void> {
        const emailAddress = this.getEmailAddressField(page);

        await emailAddress.fill('piet@gmail.com');
        await emailAddress.blur();
        await waitForMagewireIdle(page, 3000, 60000);
    }

    private async fillShippingAddress(page: Page): Promise<void> {
        const shippingAddress = page.getByRole('group', {name: 'Adresse de livraison'});

        await shippingAddress.getByLabel('Prénom').fill('Piet');
        await shippingAddress.getByLabel('Nom', {exact: true}).fill('Gert');
        await shippingAddress.getByLabel('Adresse').fill('Pietenstraat 14');
        await shippingAddress.getByLabel('Pays').selectOption('FR');
        await shippingAddress.getByLabel('Code Postal').fill('75001');
        await shippingAddress.getByLabel('Ville').fill('Wipou');
        await shippingAddress.getByLabel('Numéro de téléphone').fill('08234328589');
        await shippingAddress.getByLabel('Numéro de téléphone').blur();

        await waitForMagewireIdle(page, 3000, 60000);
    }

    /**
     * Hyvä Checkout 3 does not re-collect the shipping rates when the address is saved, so the
     * Colissimo method only shows up after a page load. Reloading drops the e-mail address the
     * guest details component never persisted, which blocks the order, so fill it in again.
     */
    private async waitForPickupRetraitShippingMethod(page: Page): Promise<void> {
        const shippingMethod = page.locator('label', {hasText: 'Colissimo Pickup Retrait'});

        if (await shippingMethod.isVisible()) {
            return;
        }

        await page.reload({waitUntil: 'networkidle'});
        await waitForMagewireIdle(page, 3000, 60000);

        if (await this.getEmailAddressField(page).inputValue() === '') {
            await this.fillEmailAddress(page);
        }

        await shippingMethod.waitFor({state: 'visible', timeout: 30000});
    }
}
