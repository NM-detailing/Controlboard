# Control Board website

The customer website for the Control Board: 14 pages, no framework, nothing to install. A visitor picks a plan, answers four short questions, tries a demo shaped by the answers, and lands on a checkout page that is ready for Stripe but switched off.

**To look at it, open `public/index.html`.** Everything works straight from the folder.

## The path a customer takes

```
index ──► get-started ──► survey ──► demo ──► checkout ──► (later) app.yourdomain.com/buy ──► Stripe
             plan         4 questions   try it    the order
```

The answers travel in the page address (`demo.html?plan=crew&kind=mobile`). There are no cookies, no trackers, and nothing is saved or sent. That is why there is no cookie banner.

| Page | What it is for |
|---|---|
| `index` | What the board does, for whom, prices, and what it won't do |
| `showroom` | All six tools, working, with made-up data |
| `mobile`, `stationary` | The same board for businesses that drive to the work, and for those the work comes to |
| `get-started` | Plans, build your own, side-by-side table |
| `survey` | Mobile or fixed location, team size, what hurts most, and what they call their work |
| `demo` | The board, shaped by plan and answers. General on purpose: "job", "visit", never "lawns" |
| `checkout` | Today's price, the monthly price, the terms, and what happens next |
| `how-it-works` | From payment to first booking |
| `security` | How records are protected and what a release goes through |
| `questions`, `terms`, `privacy`, `404` | The rest |

## Changing things

| You want to change | Edit | 
|---|---|
| Name, web addresses, prices, plans, refund rule | `site.config.json` |
| Words on a page | `src/pages/<page>.html` |
| Words about the six tools | `src/content.mjs` |
| Colors and layout | `src/assets/site.css` |
| Drawings | `src/art.mjs` |
| The demo | `src/assets/demo.js` |

Then, with [Node.js](https://nodejs.org) 22 or newer:

```bash
node build.mjs          # writes public/
node tests/check.mjs    # broken links, leftover placeholders, outside requests, claims you can't back up
```

To show the site to somebody by email, `node tools/one-file.mjs` packs all pages into one HTML file. It is a preview, not something to put online.

Never edit `public/` by hand. The next build overwrites it.

## Before you show it to customers

1. **Name and addresses.** "Control Board" and `yourdomain.com` are placeholders in `site.config.json`. Search for the name at the US trademark office before you print it on anything.
2. **Prices.** They match the starting prices in the platform (Solo $79, Crew $129, Company $199). When you change one, change it here **and** under Admin > Pricing. The app always charges its own price, so a mismatch shows the customer two numbers.
3. **`contactEmail`.** Empty now. Fill it in, so people can reach you.
4. **Terms and privacy.** Written in plain words by a programmer, not a lawyer. Have a lawyer read both.
5. **The security page.** It lists five release checks that the platform has today. Three more are written but hidden (`"on": false` in `site.config.json`). Switch each one on after you really do it. The security plan says how.

## Putting it on GitHub

1. Make a **private** repository called `control-board-website`, with no README and no license.
2. In this folder:

   ```bash
   git init -b main
   git add .
   git commit -m "Customer website"
   git remote add origin git@github.com:YOUR-NAME/control-board-website.git
   git push -u origin main
   ```

3. Open the **Actions** tab. "check" should turn green. It builds the site and looks for problems on every push.

Keep the website and the platform in two repositories. They change at different speeds, and somebody who helps with the website doesn't need the platform's code.

**Why not GitHub Pages?** GitHub's rules say Pages isn't for running an online business, and it can't send the security headers in `deploy/website.caddy`. You already need a server for the app, and the website fits on it at no extra cost.

## Putting it on your server

Do this after the platform runs on `app.yourdomain.com`.

1. Point `yourdomain.com` and `www.yourdomain.com` at the server's address (two A records at your domain company).
2. Build with the real addresses in `site.config.json`, then copy the pages over:

   ```bash
   node build.mjs && node tests/check.mjs
   rsync -av --delete public/ YOU@YOUR-SERVER:platform/deploy/website/
   ```

3. Copy `deploy/docker-compose.override.yml` into the platform's `deploy` folder.
4. Replace `yourdomain.com` in `deploy/website.caddy`, and add its contents to the end of the platform's `deploy/caddy/Caddyfile`.
5. On the server, check the file first and only then start:

   ```bash
   cd ~/platform/deploy
   sudo docker compose run --rm --no-deps caddy caddy validate --config /etc/caddy/Caddyfile
   sudo docker compose up -d --force-recreate caddy
   ```

6. Open the site on your phone and on a computer, and click the whole path once.

For later changes, only step 2 is needed.

## Switching the checkout on

`checkoutLive` is `false`, so the pay button explains that payments aren't open yet and charges nothing. **Leave it off** until the steps in *How a customer pays* are done. In short: the platform runs, Stripe's test purchases passed, `AUTO_HANDOVER=on` is set on the server, and your prices are ticked "For sale". Then set `checkoutLive` to `true`, build, and copy. The button then opens `app.yourdomain.com/buy` with the customer's plan already filled in.

No Stripe key belongs in this repository. The build stops if it finds one.

## What was checked, and what wasn't

- Checked: every link; every button on every page in a simulated browser, for both business types and all four plans; pictures of the pages at phone, tablet and computer width.
- Checked: the web server file, tried with Caddy together with the platform's own file. It is valid, serves the pages and the error page, and sends the headers.
- Not checked: a real phone or a real browser, a real server with real certificates, and a real payment. Do those three yourself before you share the address.

## License of the lettering

Archivo, by Omnibus-Type, under the SIL Open Font License. The license is in `src/assets/archivo-license.txt` and has to stay with the font.
