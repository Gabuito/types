// What every page has: the tools for an agent and, in the documentation, the search.
import { offerTools } from "./agent.ts";
import { byId, stop } from "./compiler.ts";
import { search, site } from "./docs.ts";

offerTools();
byId("agent-close").addEventListener("click", () => {
  stop();
  byId("agent").hidden = true;
});

const box = document.querySelector<HTMLInputElement>("#search");
if (box) {
  const found = byId("found");
  const look = async () => {
    const wanted = box.value.trim();
    const results = (await search(wanted)).slice(0, 12);
    if (box.value.trim() !== wanted) return; // the person went on writing
    found.hidden = wanted === "";
    found.replaceChildren(...results.map(({ part, around }) => {
      const link = document.createElement("a");
      link.href = site + part.url;
      link.append(part.page === part.title ? part.page : `${part.page}: ${part.title}`);
      link.append(Object.assign(document.createElement("small"), { textContent: around }));
      return link;
    }));
    if (results.length === 0) found.append(Object.assign(document.createElement("p"), { textContent: "Nothing has all these words." }));
  };
  box.addEventListener("input", () => void look());
  box.addEventListener("focus", () => void look());
  const close = () => (found.hidden = true);
  document.addEventListener("click", (event) => {
    if (!box.parentElement!.contains(event.target as Node)) close();
  });
  box.parentElement!.addEventListener("keydown", (event) => {
    const links = [...found.querySelectorAll("a")];
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === "Escape") {
      box.focus();
      close();
    } else if (event.key === "Enter" && at < 0) links[0]?.click();
    else if (event.key === "ArrowDown") links[at + 1]?.focus();
    else if (event.key === "ArrowUp") (links[at - 1] ?? box).focus();
    else return;
    event.preventDefault();
  });
}
