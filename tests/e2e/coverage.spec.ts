import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test('桌面 · 覆盖：配置与作用域 API', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await expect(page.locator('#lab-title')).toBeVisible();
  await captureStep(page, testInfo, '01-entry', { selector: '#lab-title', kind: 'focus' });

  await page.locator('#run-persist').click();
  await expect(page.locator('#result-persist')).toHaveText(
    'dark|dark|dark|dark|dark|null|light|light|null',
  );
  await page.locator('#run-persist-throw').click();
  await expect(page.locator('#result-persist-throw')).toHaveText('ok|null|light');
  await page.locator('#run-snapshot').click();
  await expect(page.locator('#result-snapshot')).toHaveText(
    'light|acme|scoped|9px|true|dark|dark|host-brand|global|2px|true',
  );
  await page.locator('#run-reset-branches').click();
  await expect(page.locator('#result-reset-branches')).toHaveText(
    'dark|acme|global|4px|true|false|false|false|empty|8px|true|8px|2px|true',
  );
  await page.locator('#run-subscribe').click();
  await expect(page.locator('#result-subscribe')).toHaveText('sm|sm->lg');
  await page.locator('#run-merge-config').click();
  await expect(page.locator('#result-merge-config')).toHaveText(
    'sm|8px|no-tokens|Previous page|前一页|上一页|8px|removed|undefined',
  );
  await page.locator('#run-merge-defaults').click();
  await expect(page.locator('#result-merge-defaults')).toHaveText(
    'primary|true|danger|primary|primary|true|function|function|function|function|primary|true|function',
  );
  await page.locator('#result-merge-defaults').scrollIntoViewIfNeeded();
  await captureStep(page, testInfo, '02-result', {
    selector: '#result-merge-defaults',
    kind: 'after',
  });

  expect(errors).toEqual([]);
});

test('桌面 · 覆盖：组件 hooks 与 Provider', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await expect(page.locator('#lab-title')).toBeVisible();
  await captureStep(page, testInfo, '01-entry', { selector: '#lab-title', kind: 'focus' });

  await page.locator('#run-locale-mobile').click();
  await expect(page.locator('#result-locale-mobile')).toHaveText(
    'zh-CN|关闭|上一页|auto|zh-CN|关闭|上一页|sheet|zh-CN|关闭|上一页|popover',
  );
  await page.locator('#run-size-hooks').click();
  await expect(page.locator('#result-size-hooks')).toHaveText('lg|lg|md|sm');
  await page.locator('#run-props-hooks').click();
  await expect(page.locator('#result-props-hooks')).toHaveText(
    'secondary|top|no-event|no-slot|danger|top|event|默认内容|danger|left|no-event|no-slot',
  );
  await page.locator('#run-provider').click();
  await expect(page.locator('#result-provider')).toHaveText(
    'zh-CN|关闭|md|en-US|Close|sm|zh-CN|关闭|lg',
  );
  await page.locator('#run-install').click();
  await expect(page.locator('#result-install')).toHaveText('lg|scoped|false');
  await page.locator('#result-install').scrollIntoViewIfNeeded();
  await captureStep(page, testInfo, '02-result', { selector: '#result-install', kind: 'after' });

  expect(errors).toEqual([]);
});

test('桌面 · 覆盖：输入模式回退与响应', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await expect(page.locator('#lab-title')).toBeVisible();
  await captureStep(page, testInfo, '01-entry', { selector: '#lab-title', kind: 'focus' });

  const idle = '{"coarsePointer":false,"noHover":false,"compactTouch":false}';
  const touched = '{"coarsePointer":true,"noHover":true,"compactTouch":false}';
  await page.locator('#run-input-ssr').click();
  await expect(page.locator('#result-input-ssr')).toHaveText(idle);
  await page.locator('#run-input-live').click();
  await expect(page.locator('#result-input-live')).toHaveText(`${idle}|${touched}|${idle}`);
  await page.locator('#result-input-live').scrollIntoViewIfNeeded();
  await captureStep(page, testInfo, '02-result', {
    selector: '#result-input-live',
    kind: 'after',
  });

  expect(errors).toEqual([]);
});
