async function inspect() {
  const res = await fetch("https://www.luminousindia.com/");
  const html = await res.text();

  console.log("HTML length:", html.length);

  // Extract navigation links
  const navLinks = [];
  const navMatches = html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>(.*?)<\/a>/gi);
  for (const m of navMatches) {
    const text = m[2].replace(/<[^>]+>/g, "").trim();
    if (text && text.length < 40 && !navLinks.some(l => l.text === text)) {
      navLinks.push({ href: m[1], text });
    }
  }
  console.log("\nSample Navigation / Links (first 40):");
  console.log(navLinks.slice(0, 40));

  // Extract Headings
  const headings = [];
  const hMatches = html.matchAll(/<(h[1-4])[^>]*>(.*?)<\/\1>/gi);
  for (const m of hMatches) {
    const text = m[2].replace(/<[^>]+>/g, "").trim();
    if (text) {
      headings.push({ tag: m[1], text });
    }
  }
  console.log("\nHeadings on Luminous India Homepage:");
  console.log(headings);
}

inspect().catch(console.error);
