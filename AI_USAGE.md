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
