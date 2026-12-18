# DanyJ Food Market — website

A modern online storefront for DanyJ Food Market (a trading name of 88 African Foods & Grocery Ltd, Newcastle-under-Lyme): African and Caribbean groceries with free UK delivery over £60. It has a cream and green palette, a hand-drawn farm hero, rounded product cards and a slide-out basket.

It's a plain static site with no build step. Open `index.html` in a browser, or upload the folder to any static host (Netlify, Vercel, GitHub Pages, cPanel and so on).

## Pages & features

- **`index.html` (Home)**:
  - Hero with live product search and the store's delivery promises
  - Shop by category (all 8 collections)
  - Deals of the week (real sale prices, biggest saving first)
  - "Repeat & save" carousel with tabs: Customer favourites, Order again, New in store, On sale
  - "New in store" and "Order again" panels (remembers what this visitor added before)
  - Our story, recipes with "Shop the ingredients", and Nigerian snacks
  - Wholesale banner and box deals
  - How it works, delivery info, email sign-up and footer
- **`shop.html` (Shop)**: the full catalogue.
  - Filters for category, on sale, new in store and favourites, plus search and sorting.
  - Filters are kept in the URL, e.g. `shop.html?cat=wholesale`, `shop.html?filter=new` or `shop.html?recipe=jollof`.
  - On mobile, the filters open as a sheet that slides up from the bottom.
- **Product view** (on every page): tap a product's photo or name for a larger view with quantity, savings, delivery info and "More from" the same category. A pop-up on desktop, a slide-up sheet on phones.
- **Phones** use an app style: greeting, lime "Add" buttons, dark pill tabs, a dark basket strip and a lime tab-bar highlight.
- **`account.html` (Account)**: reached from the person icon in the header, the Account tab on phones, and the basket's Checkout button.
  - Create account / sign in.
  - Overview: greeting, stats, live order tracker, basket preview, default address and "Buy again".
  - Basket & checkout:
    - Edit quantities and pick a saved address.
    - Pick a delivery slot: the next 5 days, morning / afternoon / evening, respecting the 11am cut-off. There's also a cheaper all-day **Saver** slot, which lets drivers group deliveries.
    - Choose what happens if something is out of stock: swap for something similar, refund, or call me first. Any item can be marked "Don't swap this one".
    - Optionally tip the driver, then place the order.
  - My orders: status, tracking timeline, receipt, one-tap "Buy again" and cancel (while just placed).
  - Favourites, an address book (add, edit, default, remove) and payment methods (placeholder until card payments are connected).
  - Settings: profile, safe place and driver notes, notification switches, sign out.
  - **Preview only:** accounts, orders and addresses are saved in the visitor's browser. Order progress is estimated from the time since ordering. Connect a real login, payment and order system before launch.
- **`admin.html` (Admin dashboard)**: not linked from the shop; open `/admin.html` directly. Protected by a passcode set on first visit (preview lock only).
  - Overview: revenue, average order, live products, stock alerts, 7-day sales chart, recent orders, top sellers.
  - Products: search and filter; edit price, sale ("was") price and stock right in the table; show/hide; add or edit products with photo upload and allergen info; bulk % off, end sale, set stock, hide/show; import a CSV (this dashboard's export or a Shopify product export) with a review step; export CSV.
  - Inventory: out of stock / low / in stock / not tracked, quick adjust and restock. Stock drops automatically when orders are placed; the shop shows "Only X left" and "Sold out" and won't let customers add more than is in stock.
  - Discounts: discount codes (percentage, fixed amount, free delivery; minimum spend; end date; usage count) that customers enter at checkout, plus category-wide sales.
  - Orders: fulfil orders and change their status; customers see the new status in their account. Each order shows the customer's out-of-stock choice, any "don't swap" items and the driver tip. Tips are left out of revenue because they're passed to drivers.
  - Settings: free-delivery threshold, delivery fee, Saver slot fee, cut-off time, low-stock level, contact details, backup/restore and reset.
- **Top bar:** shows the next delivery day and a live countdown to the order cut-off.
- **Product view extras:** a "Goes well with" row (other ingredients from the recipes the product is used in) with quick add, and allergen information (set per product in Admin, otherwise a "check the pack" note).
- **Basket drawer** (on every page):
  - Quantity steppers
  - Free-delivery progress bar
  - Subtotal and total (delivery free over £60)
  - A "Don't forget" row suggests ingredients often cooked with what's in the basket.
  - The basket is saved in the visitor's browser.
- **Micro-interactions** (`js/motion.js`):
  - Products fly into the basket in an arc; the basket catches them, and the count pops with a "+1".
  - Quantities roll up and down, and the + button stretches into a quantity stepper.
  - Buttons press down, hearts burst, and cards tilt towards the cursor with a light sheen.
  - Carousels can be dragged and thrown with a mouse.
  - Basket items slide in when the basket opens, and removed items swipe away.
  - Confetti fires when the basket reaches free delivery.
  - The shop grid animates when filters change, sections rise into view on scroll, and the search hint types itself.
  - Phones give a light vibration when you add an item.
  - Everything is toned down for visitors who have reduced motion turned on.
- **Fully responsive**: desktop, tablet and phone.

## Editing content

**All products, prices, categories, recipes and store details are in `js/data.js`.** That is the only file you need to edit.

The catalogue was transcribed from screenshots of the previous shop (farmlinkfoodmarket.co.uk). It has **191 products in 8 collections**: Grains & Legumes, Swallow, Fish Meat & Poultry, Fresh Veg & Fruits, Oils & Seasoning, Drinks & Beverages, Nigerian Snacks and Wholesale Box Deals. Prices, sale prices, "New in store" and "Customer favourites" all match the screenshots.

A few products were left out because their price wasn't visible in the screenshots. Add them to `js/data.js` when you have the prices:

- Carnation Evaporated Milk 410g (photo ready: `carnation-evaporated-milk-410g`)
- Rajah All Purpose Seasoning 400g (photo ready: `rajah-all-purpose-seasoning-400g`)
- Tropical Sun Pink Skin Peanuts 500g (photo ready: `tropical-sun-pink-skin-peanuts-500g`)
- Ola-Ola Pounded Iyan (photo ready: `ola-ola-pounded-iyan`)
- Titus Sardines (photo ready: `titus-sardines`)
- Ripe plantain (photo ready: `ripe-plantain`)
- Two unnamed items in Fish, Meat & Poultry

### Product photos

190 of 191 products have photos, saved as transparent cut-out WebP files in `assets/img/products/` (600×600, white backgrounds removed). Most come from the original product images uploaded to `screenshots/`; a few were cropped from screenshots of the old shop. Still showing an emoji: Golden Morn 300g.

Photos are also ready for six products that aren't in the catalogue yet because their prices are unknown: Carnation Evaporated Milk 410g, Ola-Ola Pounded Iyan, Rajah All Purpose Seasoning 400g, Titus Sardines, ripe plantain and Tropical Sun Pink Skin Peanuts 500g. Add each one to `js/data.js` with its price and `img:` set to its file name.

Every other product shows an emoji tile until a photo is added. To add one:

1. Save the photo in `assets/img/products/` as a `.webp` file.
2. In `js/data.js`, add `img: "file-name"` to that product (leave off the `.webp`).

Higher-resolution originals exported from Shopify (Products → Export, or each product's image) will look sharper than screenshot crops.

### Recipes

The four recipes (Jollof Rice, Egusi Soup, Ewa Agoyin, Peppered Goat Meat) each list their ingredients in `js/data.js`. "Shop the ingredients" opens the shop filtered to just those products.

## Store and driver apps

Two web apps, separate from the shop, for the partner stores and the drivers. Like the Deliveroo and Uber Eats tablets, they need no app store: open them in a browser and add them to the home screen.

- **`store.html`, DanyJ Store (tablet at each partner store):**
  - New orders arrive with a chime that repeats until someone deals with them. The tab flashes and a 5-minute reply timer counts down.
  - Staff tap each item **In stock / Out of stock**. The card shows the customer's choice for missing items (swap, refund or call me), and any "don't swap" items.
  - **Accept** with a prep time (10–45 min), or **Decline** with a reason.
  - While packing, staff tick items off, then press **Ready for pickup**.
  - "Ready for pickup" offers the order to the **nearest online driver who isn't already on a job**. The tablet shows who it's offered to, their distance and the countdown, then "Driver is on the way" and "Out for delivery".
- **`driver.html`, DanyJ Driver (each driver's phone):**
  - **Go online** shares the phone's location. A delivery offer fills the screen with a 60-second countdown and chime, showing the store, distance, drop-off area and pay (£3.50 pickup + 75p a mile + any tip).
  - **Decline**, or letting the countdown run out, passes the offer to the next-nearest driver.
  - Once accepted: *Navigate to store* (Google Maps) → **I've collected it** → *Navigate* / *Call* the customer → **Delivered**. The home screen shows today's deliveries and earnings.
- **How it ties into the shop:**
  - Every product has a supplying store, which you can set in Admin → Products → Supplied by. Checkout splits an order into one job per store.
  - The customer's order page follows each step, e.g. "Driver 2 is on the way to you" or "Out of stock, refunded: Palm Oil". Admin → Orders shows each store's progress and driver.
- **Partner stores:** the five stores in `js/data.js` (`stores`) are **placeholders**. Put in each real store's name, area and map position, the latitude and longitude, which you get by right-clicking the shop in Google Maps. `storeByCategory` sets which store supplies each category by default.
- **Try it on one computer (preview mode, with `supabaseUrl` set to `""`):** open `store.html` in one tab (pick Partner Store 1, then *Start taking orders*) and `driver.html` in another. Pick a driver, set *Location* to *Testing: near Partner Store 1* and tap *Go online*. Then place an order in the shop. Tabs update each other live.

**Devices for the stores**
- Any Android tablet, 8 to 11 inches, works: for example a Samsung Galaxy Tab A9 or a Lenovo Tab M11, around £100–£180 each.
- Use the shop's Wi-Fi, or a tablet with a 4G SIM if the Wi-Fi is unreliable.
- Add a stand, and keep it plugged in.
- On each tablet:
  1. Open the store app link in Chrome.
  2. Menu → *Add to Home screen*.
  3. Open it from the home-screen icon, pick the store, and tap *Start taking orders*.
  4. Turn the volume up.
  5. Turn on *Screen pinning* (Android Settings → Security) so staff can't wander off the app.
- Drivers use their own phones the same way.

## Hosting (GitHub Pages)

`.github/workflows/pages.yml` publishes the site to **https://neyofissie.github.io/DanyJ-Food-Market/** on every push to the main branch. It uploads only the site files.

- Shop: `…/DanyJ-Food-Market/`
- Store tablet app: `…/DanyJ-Food-Market/store.html`
- Driver app: `…/DanyJ-Food-Market/driver.html`

**One-time setup:**
1. In the repo, go to Settings → Pages → *Build and deployment* → Source, and choose **GitHub Actions**.
2. In Actions, re-run *Deploy site*.
3. In Supabase → Authentication → URL Configuration, set the **Site URL** to the address above. Also add `https://neyofissie.github.io/DanyJ-Food-Market/**` under **Redirect URLs**, so confirmation emails come back to the site.

GitHub Pages can't send the extra security headers in `_headers`. The Content-Security-Policy in each page still applies, and github.io already forces HTTPS. If you move to Netlify or Cloudflare Pages later, `_headers` is used as it is. A custom domain such as danyjfoodmarket.co.uk can be added in Settings → Pages.

## Live database (Supabase)

The shop, store and driver apps share one live database: the Supabase project **danyj-food-market**, hosted in London on the free plan. The address and publishable key are in `js/config.js`. Both are meant to be public, because row-level security decides who can see what. Setting `supabaseUrl` to `""` switches everything back to the one-browser preview.

- **What's live:**
  - **Customer accounts:** passwords are checked by Supabase, and new accounts confirm their email.
  - **Checkout:** sends the basket to the server. The server prices it from its own product list, works out the delivery fee, and splits it into one job per partner store. It never trusts prices from the browser.
  - **Store and driver apps:** staff and drivers sign in on their own devices, and orders, offers and status changes appear on every screen within a second or two.
  - **Nearest-driver dispatch:** runs on the server. A background job re-checks every minute, so expired offers still move on when nobody has an app open.
- **Who sees what (row-level security):**
  - a store sees only its own orders;
  - a driver sees only the job offered or assigned to them;
  - a customer sees only their own orders.
  - Every change goes through a server function that checks who is asking. Supabase's own security checks were run, and the one real warning was fixed.
- **Files:** the database structure is in `supabase/migrations/`. The stores and product prices are in `supabase/seed.sql`, generated from `js/data.js`.

**Adding people.** Until there's an admin screen for this, send DanyJ's developer the emails, or run these in Supabase → SQL Editor:
1. **You as admin:** create an account in the shop, then run
   `insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';`
2. **Store staff:**
   - Each store creates an account (the shop's *Create account* works) and confirms their email.
   - Then link it to the store:
     `insert into public.store_staff (user_id, store_id) select id, 's1' from auth.users where email = 'store@example.com';`
     The store ids are `s1`–`s5`: see `public.stores`.
   - They then sign in on the tablet's store app.
3. **Drivers:**
   - They sign up in the driver app (*New driver*) and confirm their email.
   - Check their licence, right to work and courier insurance, then approve them:
     `update public.drivers set approved = true where id = (select id from auth.users where email = 'driver@example.com');`
   - The app moves on by itself once they're approved.
4. **Real store details:** update the 5 placeholder stores in both places:
   - `js/data.js`;
   - `public.stores`, via the Table Editor or by re-running `supabase/seed.sql`.

**To do in the Supabase dashboard before launch**
- *Authentication → URL Configuration → Site URL:* set it to the shop's real address. Confirmation emails link back to it.
- *Authentication → Emails:* the built-in sender only allows a few emails an hour. Add your own SMTP, for example your email provider or Resend, before customers sign up in numbers.
- **Free plan:** projects pause after a week with no activity. Move to the Pro plan before real customers depend on it.

**Not on the database yet**
- **Product and price edits in `admin.html`:** they still save to that browser only. Keep `js/data.js` and the database in step by regenerating `supabase/seed.sql` and running it. The server charges its own prices, so the two must match.
- **Discount codes:** the server doesn't apply them yet, so its order total ignores them.
- **Payments:** not taken yet (Stripe is next).
- **Store opening hours** and a pause switch.
- **Notifications when an app is closed** (Web Push). Today alerts only sound while the app is open, which is why the tablet stays on.
- **Batching** several orders into one driver trip.
- **Proof-of-delivery photos.**

## Security

A security pass was done on 4 December 2026. This is a static site with no server yet: accounts, orders and the admin dashboard only save to the visitor's own browser. So its main risks were in the browser itself, and the real risks arrive with the backend.

**In place now**
- **Content-Security-Policy** in every page, so only this site's own scripts can run, and a strict referrer policy. `_headers` adds HSTS, `nosniff`, clickjacking protection and the rest on Netlify or Cloudflare Pages. On another host, copy those headers into its config.
- **Data from browser storage or a restored backup is cleaned before use.** Product ids, emoji, images, discount codes, settings and orders are reduced to the shapes the shop expects. A doctored backup file can no longer inject script.
- **Admin passcode:**
  - stored as a salted PBKDF2-SHA256 hash, not as text;
  - new passcodes need at least 8 characters;
  - after 5 wrong tries there's a 30-second wait, which doubles each time.
- **CSV export** prefixes cells that start with `=`, `+`, `-` or `@` so spreadsheets don't run them as formulas.
- **Admin photo uploads** are redrawn through a canvas and saved as WebP/JPEG, so only real images are kept.

**Before going live (needs a server)**
- Real accounts and admin login on a server, e.g. Supabase Auth or Shopify:
  - password hashing, session cookies and admin roles checked server-side;
  - today's account "sign in" does not check the password, and the admin lock is a preview lock that anyone with the browser's developer tools can get past.
- Store orders, addresses and the catalogue in a database with row-level security, so each customer can only read their own orders.
- Take payments with Stripe Checkout or Payment Element (card details never touch this site), and verify Stripe webhook signatures.
- Rate-limit sign-in, sign-up, password reset, the newsletter form and checkout on the server.
- Keep API keys in the host's environment settings, never in `js/`. Anything in `js/` is public.

**Deploy only the site files:** `index.html`, `shop.html`, `account.html`, `admin.html`, `store.html`, `driver.html`, the two `.webmanifest` files, `css/`, `js/` (including `js/vendor/`), `assets/` and `_headers`. Leave out:
- `.git/`, `screenshots/` (source photos from other shops);
- `docs/`, `marketing/`, `supabase/` (database set-up files) and `README.md`.

## Still to connect before going live

- **Checkout / payments**: the Checkout button is a placeholder. Hook it up to Stripe, Shopify Buy Button, Square, etc.
- **Delivery fee**: £4.99 under £60 is a placeholder. Set the real fee in Admin → Settings.
- **Contact details**: add your email and phone number to `store` in `js/data.js` and they'll appear in the footer.
- **Newsletter**: connect the form to Mailchimp, Klaviyo or similar.
- **Admin, accounts and orders**: the dashboard, accounts and orders currently save to the browser (`localStorage`). Replace this in `js/account.js` with a real login, payments and order system (e.g. Shopify customer accounts, Stripe + Supabase).
- **FAQs, policies and social links**: these are currently `#` links.

## Structure

```
index.html        Home page
shop.html         Shop / catalogue page
account.html      Customer account and checkout
admin.html        Admin dashboard (css/admin.css)
_headers          Security headers for Netlify / Cloudflare Pages
store.html        Store tablet app (js/store.js, css/ops.css)
driver.html       Driver phone app (js/driver.js, css/ops.css)
js/live.js        Orders per store, drivers and dispatch (preview in-browser, or live via Supabase)
js/config.js      Supabase project address and publishable key
js/vendor/        Supabase client 2.119.0 (MIT)
supabase/         Database migrations and seed data
css/styles.css    All styling (design tokens at the top)
js/data.js        Catalogue, recipes + store details  ← edit this
js/app.js         Shared header, footer, basket, product cards
js/home.js        Home page sections
js/shop.js        Shop filters, search and sorting
js/admin.js       Admin dashboard (products, inventory, discounts, orders, settings)
js/account.js     Account area: sign in, overview, checkout, orders, addresses, settings
js/motion.js      Micro-interactions and animations
js/category-icons.js  Illustrated icons for the 8 categories
assets/img/products/  Product photos (WebP)
```
