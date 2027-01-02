# Paid 2027

**Print the receipt before you can afford it.** Tap something you want in 2027 and the till prints its receipt: the photo, the price, a date in 2027, a red PAID stamp, and at the bottom what it takes each week.

Live at https://paid2027.amplify.app and https://paid2027.com. No account, and the first receipt is free.

![Four phone screens: the till with its six keys, the receipt of two weeks in Japan, a receipt from a friend, and lock screens with receipts](docs/phones.jpg)

## Why a receipt

Every January people pin photos of beaches to a vision board. A photo says "I wish". A receipt says "done", and it has a number at the bottom. Some wishes get closer when you see that number. Some get silly.

## What you can do with it

- **Tap a key**: home, car, Japan, beach, wedding, laptop. The receipt comes in your language and currency.
- **Paste a link** from a shop. The till reads the name, the price and the photo.
- **Use your own photo.** It never leaves your device.
- **Print one for a friend** at [/for](https://paid2027.com/for): a name and three things they get in 2027. Their till prints it, and then it is their turn.
- **Keep it**: as a lock screen, as a picture, or on A4 and US Letter. [A free kit](https://paid2027.com/vision-board-2027) has 24 receipts for a paper board.

## What is unusual about it

- **The link is the database.** A friend's receipt travels after the `#` of the link. Browsers never send that part to a server, so names and wishes stay between two people (`lib/gift.ts`).
- **One drawing for everything.** About 200 lines draw the paper once. The screen, the lock screen, the print sheets and the free kit all use that drawing (`app/receipt.ts`).
- **The same words always print the same paper.** The receipt number, the pale lines of the print head and the worn spots of the stamp come from a seed made of the text.
- **It knows when it does not know.** A page that lists several things is a shelf, not a product. Then the till asks for the price (`lib/page.ts`).
- **The sums are right.** Money is kept in whole pennies, and the weekly payments always add up to the price (`lib/plan.ts`).
- **24 languages**, each with its own capitals, dates, amounts and line breaks, and a round price for each key in every currency.

Built with Claude Code for the AWS Amplify Your Ideas competition, with the AWS Amplify skill. [How the skill was used](docs/agent-toolkit.md).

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

`npm test` runs 31 tests: the sums, the prices it reads from shop pages, the links it must refuse, and every sentence in every language that has to fit on the paper.

It runs with no keys: prices then come through Context.dev's small free allowance. To see it read a page, paste our own test shop into the till: `https://paid2027.com/demo/city-bike.html`. Copy `.env.example` to `.env.local` to set them.

## Deploy

Hosted on AWS Amplify Gen 3.

```sh
aws amplifygen3 deploy                  # preview
aws amplifygen3 deploy -e production    # live
```

MIT licence.
