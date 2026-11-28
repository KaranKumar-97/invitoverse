import { chromium } from "@playwright/test";
const slugs = [
  "royal-heritage",
  "minimal-luxury",
  "deepam",
  "meenakshi",
  "mandir",
  "kashi",
  "deepotsav",
  "mangalam",
];
const b = await chromium.launch();
for (const s of slugs) {
  const p = await b.newPage({
    viewport: { width: 390, height: 780 },
    reducedMotion: "reduce",
    deviceScaleFactor: 1,
  });
  await p.goto(`http://localhost:3000/templates/${s}/preview?embed=1`, { timeout: 90000 });
  await p.waitForTimeout(1200);
  await p
    .getByRole("button", { name: /open invitation/i })
    .first()
    .click()
    .catch(() => {});
  await p.waitForTimeout(1500);
  await p.evaluate(() => window.scrollTo(0, window.innerHeight * 1.9));
  await p.waitForTimeout(1500);
  await p.addStyleTag({
    content:
      "nextjs-portal,[aria-label*=music i],button[aria-label*=Pause]{display:none!important}",
  });
  await p.screenshot({ path: `public/templates/${s}/screen.jpg`, type: "jpeg", quality: 70 });
  await p.close();
}
await b.close();
