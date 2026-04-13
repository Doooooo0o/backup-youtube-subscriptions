(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  const container =
    document.querySelector("#content") ||
    document.querySelector("ytd-browse");

  let lastHeight = -1;
  let stable = 0;

  while (stable < 5) {
    window.scrollTo(0, document.documentElement.scrollHeight);
    await sleep(1200);

    const h = document.documentElement.scrollHeight;
    if (h === lastHeight) stable++;
    else stable = 0;
    lastHeight = h;
  }

  const links = [
    ...document.querySelectorAll(
      "ytd-browse:not([hidden]) #main-link.channel-link, ytd-browse:not([hidden]) a#main-link"
    )
  ];

  const seen = new Set();
  const rows = [];

  for (const a of links) {
    const url = a.href?.trim();
    if (!url || seen.has(url)) continue;
    seen.add(url);

    const titleEl =
      a.querySelector("yt-formatted-string.ytd-channel-name") ||
      a.querySelector("yt-formatted-string#text");

    let title = titleEl?.innerText?.trim();

    if (!title) {
      const m = url.match(/youtube\.com\/(@[^/?#]+)/);
      title = m ? m[1].slice(1) : url;
    }

    const handleMatch = url.match(/youtube\.com\/(@[^/?#]+)/);
    const handle = handleMatch ? handleMatch[1] : "";

    rows.push({ title, handle, url });
  }

  const csv = [
    ["Channel Title", "Handle", "Channel URL"],
    ...rows.map(r => [
      `"${r.title.replace(/"/g, '""')}"`,
      `"${r.handle.replace(/"/g, '""')}"`,
      `"${r.url.replace(/"/g, '""')}"`
    ])
  ].map(r => r.join(",")).join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const dl = document.createElement("a");
  dl.href = URL.createObjectURL(blob);
  dl.download = "youtube_subscriptions_clean.csv";
  dl.click();

  console.log(`Exported ${rows.length} channels`);
})();
