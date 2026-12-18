import {expect, Page} from '@playwright/test';

function isMagewireRequest(url: string): boolean {
    return url.includes('/magewire/post/') || url.includes('/magewire/update');
}

/**
 * Wait until no magewire requests have fired for `quietMs` consecutive milliseconds.
 *
 * Saving the shipping address triggers a cascade of magewire component updates: Hyvä's address
 * form dispatches `shipping_address_saved`, which our RelayPicker and Hyvä's own method, payment
 * and totals components all listen for. The gaps between cascades are longer than Playwright's
 * `networkidle` (500ms), so we track the timestamp of the last magewire request and wait until
 * it has been quiet long enough. Checkout 1.3 posts to `/magewire/post/`, Checkout 3 to
 * `/magewire/update`.
 */
export async function waitForMagewireIdle(page: Page, quietMs = 1500, timeout = 20000): Promise<void> {
    let lastMagewireAt = Date.now();
    const onMagewire = (event: {url: () => string}) => {
        if (isMagewireRequest(event.url())) {
            lastMagewireAt = Date.now();
        }
    };
    page.on('request', onMagewire);
    page.on('response', onMagewire);
    try {
        await expect.poll(() => Date.now() - lastMagewireAt, {timeout}).toBeGreaterThan(quietMs);
    } finally {
        page.off('request', onMagewire);
        page.off('response', onMagewire);
    }
}
