# The printable kit

`make.ts` makes the files in `public/kit`: for each language one PDF of five pages, a tall cover, a wide cover, a picture of the first page, twelve lock screens in two sizes, and a tall and a wide picture of the wallpaper page. It also makes a tall picture of each lock screen on a phone, for pins; those are not in this repository.
It runs inside a browser, because the site's own code draws the receipts there, with the site's own letters.

1. Bundle it: `npx esbuild scripts/kit/make.ts --bundle --format=iife --alias:@=. --outfile=make.js`
2. Open any page of the site, `/terms` for example, and run the bundle in it.
3. `await make('tr', photos, 0)` gives `{ pdf, page, cover, wide, wall, wall-wide, lock-home, lock-home-small, pin-home, ... }` in base64. `photos` maps the name of each picture in `lib/kit.ts` to a data URL. The last number picks the colour of the covers.

The words and the order of the receipts are in `lib/kit.ts`, the words of the wallpaper page in `lib/more.ts`.
