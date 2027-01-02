# Harga Berapa? expanded catalogue provenance

Activated per owner instruction on 2 January 2027. The catalogue now has 1,000 items: the original 730 plus 270 additional products. All 270 have locally packed WebP versions of official retailer photographs, preserving their source URLs and marking reuse permission **unverified**. Permission to reuse the photographs has not been established; this is not a claim of license or endorsement.

| Retailer | New products |
|---|---:|
| Sports Direct Malaysia | 120 |
| Nike Malaysia | 30 |
| MR.DIY Malaysia | 65 |
| ALL IT Hypermarket | 40 |
| HABIB Malaysia | 15 |
| Total | 270 |

150 sports products include 55 running shoes and 29 sportswear items. Nike, adidas, Reebok apparel, ASICS, New Balance, Puma, Hoka and Under Armour are represented. Additional Reebok running shoes still need a clear Malaysian regular-price listing. The sports quick theme is available in solo play. Product names and original IDs remain stable, and new IDs are distinct. The catalogue generation identifies new rooms to prevent cached old clients from receiving unknown item IDs; saved legacy rooms can resume using their original pool and version.

The manifest retains each retailer product page, photo source, price in Malaysian sen, date of capture, and listed/regular-price evidence. Nike and Sports Direct use displayed initial/original ticket or regular listing prices. MR.DIY, ALL IT and HABIB use public retailer product listing data (higher compare-at price when shown; otherwise the listed price) with particular variants where applicable. Prices are a dated snapshot and may change; listed prices without a higher compare-at value may be promotional. No shipping or voucher adjustment is included.

Run `node harga/review/audit.mjs`, `node harga/test.mjs` and `node harga/audit.mjs` to validate the activated records, local photo slices and game engine, not licensing clearance or independent price verification.
