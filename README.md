# s1-Moon-gp10 · Section 1 · Group 10

| Matric | Role | Shop | Feature | Branch | Folder |
|---|---|---|---|---|---|
| 2418784 | Setup lead | Kopi Cup | Promotions | feature-promotions | src/features/promotions |
| 2418652 | Member | Kafe YaNa | Easy ordering (OKU) | feature-oku | src/features/oku |
| 2417864 | Member | Cafe Mahallah Hafsah | Vendor insights | feature-insights | src/features/insights |
| 2414950 | Member | Bikin Ketagih Bubur Oren | Order chat | feature-orderChat | src/features/orderChat |
| 2413042 | Member | Sip and Crumb | Ratings and reviews | feature-rateReview | src/features/rateReview |

## Offline behaviour (v1.1)

| What | Handled by | Strategy / behaviour | Owner |
|---|---|---|---|
| App shell (HTML, JS, CSS, icons) | Precache | Precache | Setup lead |
| Page URLs (/shop/:id, /orders) | navigateFallback | index.html | Setup lead |
| /__/auth/ (Google sign-in) | Denylist | Network only | Setup lead |
| Menu photos | menu-images | CacheFirst | Setup lead |
| Firestore data | Firestore cache | Cached reads, queued writes | Setup lead |
| Promotion presets and guidelines (/data/promotions.json) | promotions-data | StaleWhileRevalidate | 2418784 |
| Promotions screen | Firestore cache | Cached reads with saved-copy indicator, promotion management and validation require internet | 2418784 |
