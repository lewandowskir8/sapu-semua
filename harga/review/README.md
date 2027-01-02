# Harga Berapa? catalogue expansion, photo rights review

**Review only.** The active catalogue is unchanged at 730 items. The 270 additional products in `candidates-20270102.json` bring the prospective total to 1,000 after activation. No new photos have been downloaded into the repo or incorporated into gameplay, and no loader references this review file.

| Retailer | New candidates |
|---|---:|
| Sports Direct Malaysia | 120 |
| Nike Malaysia | 30 |
| MR.DIY Malaysia | 65 |
| ALL IT Hypermarket | 40 |
| HABIB Malaysia | 15 |
| Total | 270 |

150 sports candidates include 55 running shoes and 29 sportswear items. Nike, adidas, ASICS, New Balance, Puma, Hoka, Under Armour and other brands are represented. One Reebok apparel item has a clear original ticket price; further Reebok running shoes require an unambiguous Malaysian regular-price source. Categories across the shortlist include football, basketball, tennis, golf, training, swimming, home appliances, toys, stationery, PC components and jewellery.

Each candidate records the exact retailer product page, source photo URL, price in Malaysian sen, date of capture, and price evidence. Nike and Sports Direct use displayed initial/original ticket or regular listing prices. MR.DIY, ALL IT and HABIB use the retailer's public product listing data (higher compare-at price if shown; otherwise the listed price); a particular variant is selected where applicable. Listed prices without a compare-at value still need rechecking for any promotional conditions before activation. Jewellery prices can change quickly. No voucher or shipping charge is included. Prices are a dated snapshot, not a live feed.

## Activation gate

- Read each product page again; confirm the Malaysian regular retail price, exact pictured model and variant, availability, and category.
- Confirm reuse permission for each official retailer or brand photograph. Source URLs are citations, not reuse authorizations. Do not hotlink or copy protected photos without authorization. Use licensed or original alternatives only with approval.
- The existing bank audit found 719 retailer photos marked unverified for reuse, and 11 original illustrations. Resolve existing rights as well; do not infer permission from prior inclusion.
- Only then convert approved candidates to the active schema with stable IDs, group similar models into families, check the image, and run `node harga/test.mjs` and `node harga/audit.mjs`. Do not change the room protocol. Release only when explicitly approved.

Run `node harga/review/audit.mjs` to check candidate records and duplicate IDs, names, source pages and families. This structural check is not image licensing clearance or a second independent check of individual prices.
