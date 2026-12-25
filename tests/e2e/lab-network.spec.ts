/**
 * End-to-end tests for the experiment "Wire a network": connecting neurons by tapping, by pulling and with the keyboard,
 * what is told about the result, examples, links, and the same without 3D.
 */
import { expect, test, type Page } from '@playwright/test';
import { withoutWebGL } from './support/webgl.ts';

/** Drawing in software is slow, and a signal needs some seconds of the experiment's own time. */
const RESULT = { timeout: 75_000 };
test.describe.configure({ timeout: 150_000 });

/** Six neurons without any connection. */
const EMPTY = '?wires=0&brakes=0&need=1';

const neuron = (page: Page, number: number) => page.locator(`[data-cell="${number}"]`);
const outcome = (page: Page) => page.locator('[data-outcome]');
/** The number of connections, as the settings tell it. */
const count = (page: Page) => page.getByRole('region', { name: 'Settings' }).locator('output').first();

/** Opens the experiment and waits until its buttons stand on the neurons. */
async function open(page: Page, query = '') {
  await page.goto(`./#/lab/network${query}`);
  await expect(page.locator('[data-shown]')).toBeAttached({ timeout: 45_000 });
  await expect.poll(async () => (await neuron(page, 6).boundingBox())!.x).toBeGreaterThan((await page.locator('[data-shown]').boundingBox())!.x + 100);
}

/** Touches a neuron on a phone and clicks it elsewhere. */
const press = (page: Page, number: number, isMobile: boolean) => (isMobile ? neuron(page, number).tap() : neuron(page, number).click());

/** Connects two neurons, or takes their connection away. */
async function connect(page: Page, from: number, to: number, isMobile: boolean) {
  await press(page, from, isMobile);
  await expect(neuron(page, from)).toHaveAttribute('aria-pressed', 'true');
  await press(page, to, isMobile);
  await expect(neuron(page, from)).toHaveAttribute('aria-pressed', 'false');
}

test('a neuron that fires after the second signal is never said to have stayed silent', async ({ page, isMobile }) => {
  await open(page, EMPTY);
  await page.getByRole('radio', { name: '2 signals' }).check({ force: true });
  await connect(page, 1, 2, isMobile);
  await expect(outcome(page)).toHaveAttribute('data-outcome', /^(stopped|weak)$/, RESULT);
  await expect(outcome(page)).toContainText('The signal ended at neuron 2');
});

test('two taps connect neurons until the signal gets to the goal, and two more take a connection away', async ({ page, isMobile }) => {
  await open(page, EMPTY);
  await expect(count(page)).toHaveText('0/10');
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'alone', RESULT);
  for (const [from, to] of [[1, 2], [2, 4], [4, 6]] as const) await connect(page, from, to, isMobile);
  await expect(count(page)).toHaveText('3/10');
  await expect(neuron(page, 2)).toHaveAccessibleName('Neuron 2, excitatory, sends to 4');
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'arrived', RESULT);
  await expect(outcome(page)).toContainText('Connections on its way: 3');
  await expect(page.locator('[data-done="true"]')).toHaveCount(1);

  await connect(page, 2, 4, isMobile);
  await expect(count(page)).toHaveText('2/10');
  await expect(neuron(page, 2)).toHaveAccessibleName('Neuron 2, excitatory, sends to no other neuron');
  await expect(outcome(page)).toContainText('The signal ended at neuron 2', RESULT);

  // A tap beside the neurons puts the chosen one back, without stopping the picture.
  await press(page, 5, isMobile);
  await page.locator('[data-beside]').click({ position: { x: 6, y: 6 } });
  await expect(neuron(page, 5)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
});

test('pulling from one neuron to another connects them, and letting go beside them does nothing', async ({ page, isMobile }) => {
  await open(page, EMPTY);
  /** The middle of a neuron on the screen. */
  const middle = async (number: number) => {
    const { x, y, width, height } = (await neuron(page, number).boundingBox())!;
    return { x: x + width / 2, y: y + height / 2 };
  };
  /** Pulls with a finger on a phone and with the mouse elsewhere, in several moves as a hand does. */
  const pull = async (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const way = Array.from({ length: 6 }, (_, step) => ({ x: from.x + ((to.x - from.x) * (step + 1)) / 6, y: from.y + ((to.y - from.y) * (step + 1)) / 6 }));
    if (isMobile) {
      const session = await page.context().newCDPSession(page);
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
      for (const point of way) await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      return;
    }
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    for (const { x, y } of way) await page.mouse.move(x, y);
    await page.mouse.up();
  };
  await pull(await middle(1), await middle(3));
  await expect(neuron(page, 1)).toHaveAccessibleName('Neuron 1, excitatory, sends to 3');
  await pull(await middle(3), await middle(5));
  await expect(count(page)).toHaveText('2/10');
  await expect(neuron(page, 3)).toHaveAttribute('aria-pressed', 'false');

  // Halfway between the lower and the upper row there is no neuron.
  const [upper, lower] = [await middle(4), await middle(5)];
  await pull(await middle(1), { x: (upper.x + lower.x) / 2, y: (upper.y + lower.y) / 2 });
  await expect(neuron(page, 1)).toHaveAttribute('aria-pressed', 'false');
  await expect(count(page)).toHaveText('2/10');

  // The same pull again takes the connection away.
  await pull(await middle(1), await middle(3));
  await expect(count(page)).toHaveText('1/10');
});

test('the keyboard alone connects, takes back and changes the kind of a neuron', async ({ page }) => {
  await open(page, EMPTY);
  await neuron(page, 1).focus();
  await page.keyboard.press('Enter');
  await expect(neuron(page, 1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Now tap the neuron that 1 should send to')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(neuron(page, 2)).toBeFocused();
  await page.keyboard.press('Space');
  await expect(neuron(page, 1)).toHaveAccessibleName('Neuron 1, excitatory, sends to 2');

  await page.keyboard.press('Enter');
  await expect(neuron(page, 2)).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(neuron(page, 2)).toHaveAttribute('aria-pressed', 'false');
  await expect(count(page)).toHaveText('1/10');

  await page.getByRole('checkbox', { name: 'Neuron 1 inhibits' }).press('Space');
  await expect(neuron(page, 1)).toHaveAccessibleName('Neuron 1, inhibitory, sends to 2');
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'inhibits', RESULT);
});

test('the loop keeps going until an inhibitory neuron silences it, and Reset brings back the start', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Loop' }).click();
  await expect(count(page)).toHaveText('5/10');
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'loop', RESULT);
  await page.getByRole('checkbox', { name: 'Neuron 5 inhibits' }).check({ force: true });
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'calmed', RESULT);
  await expect(page.locator('[data-done="true"]')).toHaveCount(2);

  // Also from a standstill, so that the change can be seen.
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(count(page)).toHaveText('3/10');
  await expect(page.getByRole('checkbox', { name: 'Neuron 5 inhibits' })).not.toBeChecked();
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
});

test('says so when there are as many connections as fit', async ({ page, isMobile }) => {
  await open(page, '?wires=1023&brakes=0&need=1');
  await expect(count(page)).toHaveText('10/10');
  await connect(page, 6, 1, isMobile);
  await expect(page.getByText('10 connections is the most here')).toBeVisible();
  await expect(count(page)).toHaveText('10/10');
});

test('a copied link opens the same network, and a broken one opens the usual', async ({ page, context, isMobile }) => {
  if (!isMobile) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, EMPTY);
  await connect(page, 1, 5, isMobile);
  await connect(page, 5, 6, isMobile);
  await page.getByRole('radio', { name: '2 signals' }).check({ force: true });
  await page.getByRole('checkbox', { name: 'Neuron 3 inhibits' }).check({ force: true });
  await expect(page).toHaveURL(/#\/lab\/network\?wires=\d+&brakes=4&need=2$/);
  let link = page.url();
  if (!isMobile) {
    await page.getByRole('button', { name: 'Copy link' }).click();
    await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link);
    link = await page.evaluate(() => navigator.clipboard.readText());
  }
  const visitor = await context.newPage();
  await visitor.goto(link);
  await expect(neuron(visitor, 1)).toHaveAccessibleName('Neuron 1, excitatory, sends to 5', { timeout: 45_000 });
  await expect(neuron(visitor, 5)).toHaveAccessibleName('Neuron 5, excitatory, sends to 6');
  await expect(neuron(visitor, 3)).toHaveAccessibleName('Neuron 3, inhibitory, sends to no other neuron');
  await expect(visitor.getByRole('radio', { name: '2 signals' })).toBeChecked();
  await visitor.close();

  // More connections than allowed, a number that is none, and a missing one.
  await page.evaluate(() => (window.location.hash = '#/lab/network?wires=1073741823&brakes=abc'));
  await expect(count(page)).toHaveText('3/10');
  await expect(neuron(page, 1)).toHaveAccessibleName('Neuron 1, excitatory, sends to 2, 3');
  await expect(page.getByRole('radio', { name: '1 signal' })).toBeChecked();
});

test('without 3D the flat drawing can be wired in the same way, and Three.js is never fetched', async ({ page, isMobile }) => {
  const scripts: string[] = [];
  page.on('request', (request) => scripts.push(request.url()));
  await withoutWebGL(page);
  await page.goto(`./#/lab/network${EMPTY}`);
  await expect(page.getByText('This browser can’t show 3D here')).toBeVisible();
  await connect(page, 1, 4, isMobile);
  await neuron(page, 4).focus();
  await page.keyboard.press('Enter');
  await neuron(page, 6).focus();
  await page.keyboard.press('Enter');
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'arrived', RESULT);
  expect(scripts.filter((url) => /three|Stage/i.test(url))).toEqual([]);
});

for (const locale of ['en-US', 'vi-VN']) {
  test.describe(`in ${locale}`, () => {
    test.use({ locale });
    test('all buttons of the experiment stand in one row, and nothing runs over the edge', async ({ page }) => {
      await open(page);
      const row = page.getByRole('button', { name: /^(Send a signal|Gửi tín hiệu)$/ });
      const share = page.getByRole('button', { name: /^(Copy link|Sao chép link)$/ });
      const [first, last] = [(await row.boundingBox())!, (await share.boundingBox())!];
      expect(Math.abs(first.y + first.height / 2 - last.y - last.height / 2)).toBeLessThan(2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });

    for (const [width, height] of [[740, 360], [844, 390], [667, 375]] as const) {
      test(`on a phone held sideways (${width}x${height}), all buttons stay in one row with 44px targets`, async ({ page, isMobile }) => {
        test.skip(!isMobile, 'Landscape phone sizes are tested on the mobile project');
        await page.setViewportSize({ width, height });
        await open(page);
        const send = page.getByRole('button', { name: /^(Send a signal|Gửi tín hiệu)$/ });
        const buttons = send.locator('..').getByRole('button');
        const countButtons = await buttons.count();
        expect(countButtons).toBe(4);
        const boxes = [];
        for (let i = 0; i < countButtons; i += 1) {
          const box = (await buttons.nth(i).boundingBox())!;
          expect(box.height).toBeGreaterThanOrEqual(44);
          expect(box.width).toBeGreaterThanOrEqual(44);
          boxes.push(box);
        }
        const firstCenter = boxes[0]!.y + boxes[0]!.height / 2;
        for (const box of boxes) {
          expect(Math.abs(box.y + box.height / 2 - firstCenter)).toBeLessThan(2);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      });
    }
  });
}
