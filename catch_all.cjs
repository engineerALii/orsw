const { chromium } = require('@playwright/test');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  let apiResponses = {};
  
  page.on('response', async (response) => {
    try {
      const url = response.url();
      if (response.ok() && url.includes('/api/v1/guests/')) {
        const body = await response.json();
        apiResponses[url] = body;
        console.log("Intercepted API:", url);
      }
    } catch (e) {}
  });

  console.log("Navigating to Lista-SY...");
  await page.goto('https://app.lista-sy.com/restaurant/orshina', { waitUntil: 'networkidle' });
  
  await page.waitForTimeout(3000);
  
  fs.writeFileSync('lista_api_dump.json', JSON.stringify(apiResponses, null, 2));
  console.log(`Saved all intercepted API calls to lista_api_dump.json`);
  
  await browser.close();
})();
