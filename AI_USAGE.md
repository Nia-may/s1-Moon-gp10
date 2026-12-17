## 2418784 - Feature: Promotions
 
- Tool(s): ChatGpt
- What I asked for: 
1. Help in adding promotion to the order
2. How vendor can add the promo codes
3. Updating firestore rules to only allowed promo added by vendor
4. Implementing offline handling
5. Suggestion of UI for dashboard, cart and order page

- What I kept, changed or rejected, and why:

1. File that were added to the folder promotions is has 4 file (PromoInput.jsx, PromoManager.jsx, promoService.js, promoUtils.js)
2. The suggestion is to apply percentage of promotion to code like SAVE10 for 10%.
3. AI make seperated form for checkout and apply promotion code form, which make it not organize and has too many buttons with same size and style.
4. In dashboard page, the suggestion use simple UI for adding code promotions so i adjust to make it have style same as button and homepage style
5. AI help on functions, however organizations was needed

- One thing the AI got wrong and how I fixed it:
1. I check the issues of when order was added but cannot been cancel by students, so I need to adjust that students were allowed to update their order to cancelled within 5 minutes. 

## 2413042 - Feature: Rate and review
- Tool(s): DeepSeek
- What I asked for:
1. Help in adding star rate and review after order status is "collected"
2. Updating firestore rules so that anoyone can see the rating, but only signed-in students can write them
3. Showing the average star rating on each menu

- What I kept, changed or rejected and why:
- kept: 
    1. file that needed to added was ratingUtils.js and ReviewForm.jsx
    2. the logic functions calculateAverageRating and formatStars
- Changed / rejected : 
    1. AI first put the review form on the Vendor page with a dropdown to pick any item to rate. I changed it so that the review
    form only appears inside the My Orders page after the order status changed to "Collected". This prevents student from review item
    they never bought
    2. AI gave a firestore rule that only allowed reading reviews for logged-in users. I changed it to 'allow read: if true' so guests
    can still see star ratings on the menu.

- One thing the AI got wrong and how I fixed it:
AI placed the review rule at the bottom part in firestore rules, which caused 'Missing or insufficient permissions' error. 
I fixed it by moving the reviews rule inside the 'match/vendors/{vendorId} block and publishing the updated rules.

