# Wiam's portfolio

A single-page, scroll-driven portfolio in a paper-collage style. It tells one story as you scroll: with AI writing code, what stands out is attention to detail, production experience, and making the right call.

## What's inside

- **The story**: code sheets pile up, a details card, the right call, does it work, 2:14 am in production.
- **Aiora**: a thought gets dumped, sorted, kept, then the phone falls back and zooms into the next part. Live at [aioraspace.com](https://aioraspace.com).
- **Presto**: one order (#4821) travels through seven apps (customer, partner, printer, driver, ledger, business, operators) and ends at the north star.
- **More work**: the north star becomes a constellation of earlier projects.
- **WIAM.md** and contact.

## Run it

Plain HTML, CSS and JavaScript, with no build step and nothing to install. The scripts are modules, so the page needs a small server:

```sh
python3 -m http.server
```

Then open http://localhost:8000. Any static host works (this one is on GitHub Pages).

## Where things are

| Path | What it holds |
| --- | --- |
| `index.html` | The page's structure and its fixed text |
| `css/` | One file for each part of the page; colours and fonts are in `base.css` |
| `js/content/` | The words and lists: story chapters, Aiora thoughts, Presto apps, projects, websites |
| `js/scenes/` | One file for each scroll scene |
| `js/parts/` | The smaller pieces: header, mind dump, website cards, cursor, copy button |
| `js/lib/` | What the scenes share: motion maths, measuring, and the scroller that runs them |
| `js/art/` | Drawings made in script, and their colours |
| `js/main.js` | Puts it all together |

To add a project, an app on the Presto board or a website card, add an entry to its list in `js/content/`. For a new scene, add a file in `js/scenes/` that returns `{ el, stage, layout, draw, still }` and one line in `js/main.js`.
