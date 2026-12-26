# 豆仓云 (Doucangyun)

豆仓云, roughly "bean warehouse cloud", is a portfolio concept for a WeChat mini program that matches prize-winning Latin American coffee lots with specialty cafés in China, and works out what each lot costs once it lands there. In English and Chinese.

![Three phone screens: a sample chat, café matches and landed costs](docs/mockup.jpg)

| In WeChat | Two languages |
|---|---|
| ![Recent mini programs, search and service messages](docs/mockups/03-inside-wechat.jpg) | ![The same screen in English and Chinese](docs/mockups/06-two-languages.jpg) |

![Café and producer dashboards](docs/mockups/10-two-sides.jpg)

More boards are in [`docs/mockups`](docs/mockups).

## The problem
A farm's auction price says little about what a café in China will pay. Freight, insurance, duty, VAT and clearance all sit in between, and it is hard to tell which cafés would want the coffee.

## Two sides
- **Cafés** set up a profile with the origins, processing, cup score, price and monthly weight they want. Every lot then gets a fit score, and they can ask for samples or start a group order.
- **Producers** set up a farm profile, list lots, and see which cafés suit them.
- Each side has its own dashboard, showing what needs an answer, open deals and their value. Either side can start a deal.

## What it does
- **Landed cost:** takes a lot from its auction price to cost per kg and per cup in yuan, showing every step.
- **Explainable matching:** scores each café out of 100 from published facts, and shows "No data" instead of guessing.
- **Group orders:** cafés buy one lot from one farm together, so fixed freight and clearance are shared. Each pays by weight, and the shares always add up to the exact total.
- **Deal flow:** moves a practice deal from pitch to agreement, with rules on who can do what and a dated history.

## Decisions worth a look
- Splitting a bill leaves odd fen over, so they go to the largest remainders and nothing is lost or invented (`utils/group.js`).
- Money is held in whole cents and fen, never as floating-point numbers (`utils/money.js`, `utils/landed.js`).
- Deals follow a fixed set of allowed moves, and anything else is refused (`utils/dealflow.js`).
- Pitching the same lot to the same café twice returns the existing deal instead of making a second one (`utils/store.js`).
- Every café and farm lot has a source link (`utils/data.js`).

## Limits
This is a front-end concept and has not been released on WeChat. It has no accounts, server or payments, and data stays on one device, so group members are sample cafés and one person plays both sides. Freight, tax and exchange rates are samples. The cafés and farms are real, from public sources, and are not partners. It is not affiliated with WeChat.

## Run it
1. Install WeChat DevTools and choose Import Project.
2. Select this folder. It uses the test AppID, so you can try it before registering your own.

`npm test` runs the logic tests. `npm run preview` rebuilds `preview/index.html`, which runs in any browser.

## How it works
- `utils/sourcing.js`: fit score from a café's own wishes, where an empty preference means anything goes
- `utils/match.js`: fit score out of 100 from published facts only; gaps show as No data
- `utils/landed.js`, `utils/money.js`: landed cost in whole cents and fen, with no floating-point money
- `utils/dealflow.js`: which side may move a deal, and to which step, with a dated history
- `utils/store.js`: the only file that touches storage, so this is where a server plugs in
- `utils/data.js`: 18 real cafés and 12 real Cup of Excellence 2026 lots, each with its source link. None of them are partners. Cafés close and change, so recheck before you publish

## Branding
- **Name:** set it in `utils/brand.js`. It appears beside the logo.
- **Type:** Titles are Shodo by Yasuaki Yasumelt, with a comma, quotes and accents added by `tools/title_font.py` (see `fonts/ABOUT-shodo.txt`). Everything else is Familjen Grotesk, in two weights, under the SIL Open Font License. Swap the files in `fonts/` and run `npm run fonts` to change it. Chinese uses the device font.
- **Images:** `python3 tools/art.py logo.png beans.jpg` redraws the logo cut-outs, the deep green bean backdrop and the dot art. It needs numpy, opencv-python, Pillow and cairocffi.
- **Layout:** `app.wxss`. One flat glass pane, one hairline weight, cream reserved for text and the main action.

## Browser version
`index.html` opens `preview/index.html`, which runs the same source files in a phone frame with a sample chat. That framing is not part of the mini program.
