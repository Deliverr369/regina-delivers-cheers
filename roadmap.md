# Roadmap

- [x] Connect deliverr.ca through Web Hosting Canada DNS without AWS access
- [ ] Publish Deliverr Android app to Google Play — blocked on private upload-key signing, Android SDK packaging, and Play Console submission
- [ ] Decide charging model: single hold+capture vs deposit-then-final charge (user request 2026-09-26)
- [x] Verify checkout full-name field (spaces, corrections, pasted names) sends matching name to the order and Stripe billing


## New tasks
- [x] Add separate Deliverr and Driver phone home-screen entries, working icons and browser instructions; verified launch destinations, separate identities, phone layout, icons and both instruction panels. Physical phone installation remains user-side after publishing.
- [x] Verify latest driver purchase $74.48: Stripe received $105.42, not the $88.90 estimate; clarify final paid total, original estimate, final items, and allow viewing the final price after capture.
- [x] Add a clearly marked driver test order without a card charge; verified Keyan can sign in and see #D3E01426 and its sample items. Published /driver sign-in page is available.
- [x] Add customer name, lifetime order number, tap-to-call phone, and Google Maps address links to dashboard orders — verified with real orders, mobile layout, and a live Google Maps popup
- [x] Improve Google rankings toward #1 — added weekly-deals page + redirects for old ranked URLs; user-side: Google Business Profile & reviews
- [ ] GBP verification: waiting on user's Regina street address + postal code, then fetch options, user picks method, complete with PIN
- [x] Fix page addresses: About, Stores, Products, Privacy, Terms, How It Works and store pages now point at deliverr.ca (published 2026-10-14)
- [x] Weekly Deals flyers: Regina flyer feed now syncs automatically (daily 07:20 Regina) into public.flyers and shows under the Weekly Deals section — 7 merchants covered; Empire Offsale and Value Extra have no discoverable flyer source
- [x] Submit the current sitemap to Google Search Console — https://deliverr.ca/sitemap.xml accepted, 54 pages, 0 errors; the two stale 2017/2020 entries were removed
- [x] Re-submit the sitemap to Google automatically whenever the flyer section changes — the daily sync re-submits it whenever new flyers land
- [ ] Twilio: upgrade account so customer text messages can be delivered (trial blocks unverified numbers)
- [ ] Investigate why returning customers stopped ordering after the deliverr.ca launch — order history, repeat rate, and what old customers actually experienced (domain switch, broken customer texts, site hidden from Google until 2026-10-14)
- [x] Make ranking data even more accurate — site hours, FAQs and the business data Google reads now all say 8 AM–midnight, matching the Google listing
- [x] Add more Regina-specific delivery blog posts — 5 new posts (late-night, party, weekly flyers, delivery FAQ, Superstore), now 14 total, all in the sitemap
- [x] Blog posts: related Regina post links + prominent Order now button
- [x] Verify live product pages' titles, descriptions and canonicals pass the SEO check
- [x] Product and LocalBusiness structured data on product and store pages
- [x] Store blogs: 2 posts per store (42 new, 56 total) with how-to-order, fees, hours, age check, keywords
- [x] Focus keywords from Search Console worked into blog posts (coop liquor, alcohol delivery service, etc.)
- [x] Rewrite homepage + /liquor-stores-regina for 'liquor delivery Regina'
- [x] Create Regina cigarette delivery landing page
- [x] Add delivery pages for uncovered Regina neighbourhoods
- [x] Two blog posts targeting 'liquor delivery near me' (Regina)
- [x] Daily auto blog posts — decision made 2026-10-16: NO auto-publish. Cron writes 2 drafts nightly (blog-drafts-daily, midnight Regina); owner approves in Dashboard Blog; approving publishes and re-submits the sitemap via submit-sitemap function. Tested live — writer refuses-stub fixed with framing note + 500-word guard + one retry; two real drafts now awaiting review.
- [x] GSC noindex check (2026-10-16): inspected 8 likely URLs via URL Inspection — none noindexed; all live pages serve index,follow. The 6 reported noindex URLs are stale crawls from before the 2026-10-14 indexing fix; user should click "Validate fix" on that row.
- [x] /city/regina/* redirects verified live (2026-10-16): liquor→/liquor-delivery-regina, grocery→/grocery-delivery-regina, store/takeout/unknown→/stores. Soft 404 (66) / Not found (33) are legacy /city/* crawls from 2026-10-12; will fade on recrawl — user should click "Validate fix" in Search Console. Crawled/Discovered-not-indexed (53/45) = new pages queueing, normal for a young site.
- [x] Sitemap/internal-link audit for /city/regina/ URLs (2026-10-16): sitemaps and site links are clean — old paths exist only as intentional redirects in App.tsx; all 132 sitemap URLs return 200.
- [x] Search Console monitoring view (2026-10-16): /dashboard/search-console + gsc-index-status function + gsc_url_status table. First full run: 132 URLs — 7 indexed, 1 stale noindex (/help, crawled Sep 26, now indexable), 1 stale redirect (co-op-liquor, old www canonical), 123 in Google's queue. No fixes needed; "Validate fix" in GSC clears the stale rows.
- [x] Blog + BabyLoveGrowth articles live (2026-10-26): published to deliverr.ca; blog list shows 66 cards including every synced article; article pages checked live for heading, canonical, body, table, images and structured data with no page errors.
- [x] Blog sitemap refreshed (2026-10-26): added abv-vs-proof, free-delivery-over-50, hard-seltzer-vs-beer, mocktail-recipes-easy, party-alcohol-amounts, then republished.
- [ ] Resubmit the sitemap to Google Search Console once this publish has landed — waiting on the deploy to finish.
- [x] Driver page (2026-12-14): /driver with its own sign-in, current orders only, no prices except Pay at the door amount; driver can mark on the way/delivered and enter the purchase amount; Dashboard → Drivers creates driver logins.
- [x] Owner new-order text now reads only: Alert / Address / Items / Amount (requested 2026-12-15)
- [ ] Google Ads: connect account, then set up Regina liquor-delivery Search campaign (budget pending owner answer)
- [x] Customer name and phone list from all orders up to Dec 26 (shared in chat 2026-12-18)
