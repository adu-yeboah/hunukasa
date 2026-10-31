const browserPluginRoot =
  process.env.ZCODE_PLUGIN_ROOT ?? process.env.CLAUDE_PLUGIN_ROOT;
if (!browserPluginRoot) throw new Error('no root');
const { join } = await import('node:path');
const { pathToFileURL } = await import('node:url');
const { setupBrowserRuntime } = await import(
  pathToFileURL(join(browserPluginRoot, 'scripts', 'browser-client.mjs')).href
);
await setupBrowserRuntime({ globals: globalThis });
const browser = await agent.browsers.getDefault();
const tab = await browser.tabs.get('iab-tab:27c67397-4f23-4f5c-b175-dac5e59a6d71');

/* UAT: play lesson twi-1-0-0 to completion via injected driver */
const driverSrc = `window.__uat = (() => {\n  const words = [\n    [\"Mã akyé\", \"Good morning\"],\n    [\"Yaa nùà\", \"Hello! (reply to a greeting)\"],\n    [\"nùà\", \"brother, sister\"],\n    [\"Wò hó tẹ sétî?\", \"How are you?\"],\n    [\"Mɛ hó yɛ\", \"I'm fine\"],\n    [\"na\", \"and, but\"],\n    [\"õṣɔ\", \"also, too\"],\n    [\"Ofíe tẹ sɛ̀n?\", \"How is everything at home?\"],\n    [\"Ofíe dɛɛ bokɔɔ\", \"Everything is fine at home\"],\n    [\"ofíe\", \"home, house\"],\n    [\"dɛɛ\", \"to be in a state of\"],\n    [\"bokɔɔ\", \"soft; fine\"],\n    [\"Medaase\", \"Thank you\"],\n  ].map(([term, gloss]) => ({ term, gloss }));\n  const shuffled = (arr) => [...arr]; // answer order in DOM equals authored order for UAT\n  return {\n    lessonAnswers(lIdx) {\n      const rotated = words.slice(lIdx).concat(words.slice(0, lIdx));\n      const n = Math.min(8, 13 + lIdx);\n      return Array.from({ length: n }, (_, i) => {\n        const w = rotated[i];\n        return i % 2 === 0 ? w.term : w.gloss;\n      });\n    },\n    checkpointAnswers() {\n      return Array.from({ length: 6 }, (_, i) => {\n        const w = words[i];\n        return i % 2 === 0 ? w.term : w.gloss;\n      });\n    },\n    clickText(t) {\n      const b = [...document.querySelectorAll(\"button\")].find(\n        (x) => (x.textContent || \"\").trim() === t\n      );\n      if (!b) return \"missing\";\n      b.click();\n      return \"ok\";\n    },\n  };\n})();\n\n`;
await tab.playwright.evaluate(driverSrc);

await tab.playwright.evaluate("location.href = '/lesson/twi-1-0-0'");
await tab.playwright.waitForTimeout(5000);
await tab.playwright.evaluate(driverSrc);

const answers = await tab.playwright.evaluate(
  "window.__uat.lessonAnswers(0).join('|')"
);
nodeRepl.write("answers: " + answers + "\n");

for (const ans of answers.split("|")) {
  const pick = await tab.playwright.evaluate(
    "window.__uat.clickText(" + JSON.stringify(ans) + ")"
  );
  await tab.playwright.waitForTimeout(250);
  const check = await tab.playwright.evaluate("window.__uat.clickText('Check')");
  await tab.playwright.waitForTimeout(400);
  const cont = await tab.playwright.evaluate("window.__uat.clickText('Continue')");
  await tab.playwright.waitForTimeout(400);
  nodeRepl.write("pick=" + pick + " check=" + check + " cont=" + cont + "\n");
}
await tab.playwright.waitForTimeout(2000);
const result = await tab.playwright.evaluate(`(() => ({
  path: location.pathname,
  ayekoo: (document.body.textContent || '').includes('Ayekoo!'),
}))()`);
result;
