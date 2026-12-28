(() => {
  const form = document.querySelector(".search[data-index]");
  if (!form) return;
  const input = form.querySelector("input");
  const hits = form.querySelector(".hits");
  const fold = (text) => text.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/\p{M}/gu, "");
  let pages = null;

  const load = async () => {
    if (pages) return pages;
    const answer = await fetch(form.dataset.index);
    pages = (await answer.json()).map((page) => ({
      ...page,
      title: fold(page.t),
      heads: fold(page.h.join(" ")),
      body: fold(page.b),
    }));
    return pages;
  };

  const mark = (text, terms) => {
    const line = document.createElement("small");
    const folded = fold(text);
    if (folded.length !== text.length) {
      line.textContent = text;
      return line;
    }
    let at = 0;
    while (at < text.length) {
      const found = terms.map((term) => [folded.indexOf(term, at), term.length]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0])[0];
      if (!found) break;
      line.append(text.slice(at, found[0]));
      const hit = document.createElement("mark");
      hit.textContent = text.slice(found[0], found[0] + found[1]);
      line.append(hit);
      at = found[0] + found[1];
    }
    line.append(text.slice(at));
    return line;
  };

  const excerpt = (page, terms) => {
    const at = Math.max(0, page.body.indexOf(terms.find((term) => page.body.includes(term)) || ""));
    const from = at < 50 ? 0 : page.b.indexOf(" ", at - 45) + 1;
    return (from ? "… " : "") + page.b.slice(from, from + 130).trim() + " …";
  };

  const search = async () => {
    const terms = fold(input.value).split(/\s+/).filter((term) => term.length > 1);
    if (!terms.length) {
      hits.replaceChildren();
      return;
    }
    const all = await load();
    const found = all
      .map((page) => ({
        page,
        score: terms.every((term) => (page.title + " " + page.heads + " " + page.body).includes(term))
          ? terms.reduce((sum, term) => sum + (page.title.includes(term) ? 10 : 0) + (page.heads.includes(term) ? 4 : 0)
            + Math.min(3, page.body.split(term).length - 1), 0)
          : 0,
      }))
      .filter((entry) => entry.score)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
    if (!found.length) {
      const none = document.createElement("p");
      none.textContent = form.dataset.none;
      hits.replaceChildren(none);
      return;
    }
    hits.replaceChildren(...found.map(({ page }) => {
      const link = document.createElement("a");
      link.href = form.dataset.base + page.u;
      const title = document.createElement("b");
      title.textContent = page.t;
      link.append(title, mark(excerpt(page, terms), terms));
      return link;
    }));
  };

  input.addEventListener("input", search);
  input.addEventListener("focus", load, { once: true });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await search();
    const first = hits.querySelector("a");
    if (first) location.href = first.href;
  });
  form.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      input.value = "";
      hits.replaceChildren();
      input.focus();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const stops = [input, ...hits.querySelectorAll("a")];
    const at = stops.indexOf(document.activeElement);
    const next = stops[at + (event.key === "ArrowDown" ? 1 : -1)];
    if (next) {
      event.preventDefault();
      next.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!form.contains(event.target) && !form.classList.contains("search-side")) hits.replaceChildren();
  });

  const asked = new URLSearchParams(location.search).get("q");
  if (asked) {
    input.value = asked;
    search();
    input.focus();
  }
})();
