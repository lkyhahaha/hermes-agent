import { test, expect, Locator } from '@playwright/test';

const baseUrl = 'https://www.baidu.com';

// 自愈式步骤执行函数
async function smartStep(page: Page, selectors: string[], action: (locator: Locator) => Promise<void>) {
  for (const selector of selectors) {
    try {
      const locator = page.locator(selector).first();
      await locator.waitFor({ state: 'visible', timeout: 5000 });
      await action(locator);
      return;
    } catch {
      continue;
    }
  }
  throw new Error(`所有选择器执行失败：${selectors.join(', ')}`);
}

// 核心测试用例
test('正向流程：正常搜索Test Studio并返回首页', async ({ page }) => {
  // 1. 导航至百度首页
  await page.goto(baseUrl);
  await page.waitForLoadState('networkidle', { timeout: 10000 });
  // 断言首页加载完成：搜索框可见
  await expect(page.locator('#kw')).toBeVisible({ timeout: 5000 });

  // 2. 输入搜索关键词
  const searchInputSelectors = [
    '#kw', // 优先使用稳定ID
    '[placeholder="请输入搜索关键词"]', // 备选：占位符
    '[aria-label="搜索输入框"]' // 备选：ARIA标签
  ];
  await smartStep(page, searchInputSelectors, async (locator) => {
    await locator.fill('Test Studio');
  });
  // 断言输入内容正确
  await expect(page.locator('#kw')).toHaveValue('Test Studio');

  // 3. 触发搜索操作
  const searchBtnSelectors = [
    '#su', // 优先使用稳定ID
    '[value="百度一下"]', // 备选：按钮文本值
    '[aria-label="执行搜索"]' // 备选：ARIA标签
  ];
  await smartStep(page, searchBtnSelectors, async (locator) => {
    await locator.click();
  });
  // 等待搜索结果加载
  await page.waitForURL(/wd=Test\+Studio/, { timeout: 10000 });
  await page.waitForLoadState('networkidle', { timeout: 10000 });
  // 断言搜索结果页面加载成功
  await expect(page).toHaveURL(/wd=Test\+Studio/);

  // 4. 点击logo返回首页
  const logoSelectors = [
    '[alt="百度一下，你就知道"]', // 优先使用稳定alt属性
    '.index-logo-src' // 备选：若alt不可用（需确认稳定性）
  ];
  await smartStep(page, logoSelectors, async (locator) => {
    await locator.click();
  });
  // 等待首页加载
  await page.waitForURL(baseUrl, { timeout: 10000 });
  await page.waitForLoadState('networkidle', { timeout: 10000 });
  // 断言返回首页成功
  await expect(page.locator('#kw')).toBeVisible({ timeout: 5000 });
});