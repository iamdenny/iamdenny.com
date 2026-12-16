// IndexNow submission for iamdenny.com (Bing/Yandex/Naver participating engines).
// Run after the key file is live: npm run search:submit
const host = "iamdenny.com";
const key = "ae636bc1b203cab50ab0f7b1ddbca91a";
const base = "https://" + host;

const keyRes = await fetch(`${base}/${key}.txt`, { signal: AbortSignal.timeout(20000) });
if (!keyRes.ok || (await keyRes.text()).trim() !== key) {
  throw new Error("Public IndexNow key file is missing or mismatched; deploy first.");
}
const xml = await (await fetch(`${base}/sitemap.xml`, { signal: AbortSignal.timeout(20000) })).text();
const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (urlList.length === 0) throw new Error("No URLs found in sitemap.xml");
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ host, key, keyLocation: `${base}/${key}.txt`, urlList }),
  signal: AbortSignal.timeout(20000),
});
console.log(JSON.stringify({ provider: "IndexNow", status: res.status, urls: urlList.length, note: "Submission receipt does not prove indexing or ranking." }));
if (!res.ok) process.exitCode = 1;
