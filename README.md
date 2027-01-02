# Paid 2027

Print the receipt before you can afford it. Live at https://paid2027.com and https://paid2027.amplify.app.

Built with Claude Code for the AWS Amplify Your Ideas competition, with the AWS Amplify skill. [How the skill was used](docs/agent-toolkit.md).

Paste a link to something you want: a course, a bike, two weeks in Japan. Paid 2027 finds the real price and prints a till receipt for it, dated 2027 and stamped PAID, with the amount to put aside each week to make it true.

No link at hand? The till has six keys (home, car, Japan, beach, wedding, laptop). One tap prints that receipt in your language and currency. The second one stands half out of its slot until you open the pack, and it prints by itself after the payment.

Or print one for a friend at https://paid2027.com/for: a name and three things they get in 2027. The link carries the receipt, their till prints it, and then it is their turn. Seven languages.

## How it works

| File | What it does |
|---|---|
| `app/till.tsx` | The till: the link, the typed form, the receipts |
| `app/receipt.ts` | Draws the receipt once, on a canvas. The screen, the download, the wallpaper and the print sheets all use that drawing |
| `app/friend.tsx` | The receipt for a friend: the form, and the page that opens from the link |
| `lib/tap.ts` | The six keys: their words in 24 languages and a round price per currency |
| `lib/gift.ts` | Packs a friend's receipt into the link, after the `#`, so it never reaches a server |
| `lib/words.ts` | Everything the friend's receipt says, in seven languages |
| `app/kit.tsx`, `lib/kit.ts` | The free vision board kit at https://paid2027.com/kit: 24 receipts that are already paid, as one PDF in each of 15 languages. `scripts/kit` makes the files |
| `lib/more.ts` | What people ask before they make a board, and the page with twelve free lock screens at https://paid2027.com/vision-board-wallpaper-2027 |
| `app/pack.ts` | Builds the pack in the browser: PNGs, wallpapers, A4 and US Letter PDFs in one zip |
| `app/api/price` | Opens the page with [Context.dev](https://context.dev) and returns name, price, currency and picture |
| `app/api/image` | Passes a product picture through, only for addresses this server signed |
| `lib/card.ts` | The pack paid by card, for Android phones and computers: the Stripe Payment Link, the way back, and the words in 24 languages |
| `app/app/page.tsx` | Support, privacy and terms for the iPhone app, which shows the same till |
| `lib/plan.ts` | The sums. Money is kept in whole pennies; payments always add up to the price |
| `lib/print.ts` | Atkinson dithering, so a product photo looks like thermal print |
| `lib/guard.ts` | Which addresses may be read, signatures, limits |

There is no database and no account. Receipts stay in the visitor's browser.

## Run it

Node 22.18 or later.

```sh
npm install
npm test
npm run dev        # http://localhost:3027
```

It runs with no keys: prices then come through Context.dev's small free allowance. To see it read a page, paste our own test shop into the till: `https://paid2027.com/demo/city-bike.html`. Copy `.env.example` to `.env.local` to set them.

## Deploy

Hosted on AWS Amplify Gen 3.

```sh
aws amplifygen3 deploy                  # preview
aws amplifygen3 deploy -e production    # live
```

MIT licence.
