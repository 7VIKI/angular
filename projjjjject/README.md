# Foodie Angular 20

Run `npm install` and `npm start`, then open http://localhost:4200.

Home: responsive cards, ratings, compact card layout. Menu: API categories, search, multiple category selection, vegetarian, spiciness, minimum rating and price ranges. Filters use the uploaded Swagger contract; active filters fetch paginated results, default menu uses the original products endpoint. Details: full product endpoint. Cart: server itemId for quantity and DELETE for removal, shared Angular signals and count.

No authored JavaScript files. STEP key and authentication retained. Profile edit/password/delete remain validation-only from the previous project. TypeScript syntax and Swagger endpoints checked; full Angular build, live API and browser visual comparison not verified.

## Responsive navigation and profile update
- Shared standalone NavbarComponent on all seven pages; mobile navigation at 768px and below.
- Profile loads with GET /api/users/profile, saves with PUT /api/users/edit, changes passwords with PUT /api/users/change-password, and deletes accounts with DELETE /api/users/delete after confirmation.
- API routes and payload fields checked against the supplied Swagger JSON. Existing cart logic retained. TypeScript syntax checked; full Angular build and live API testing not completed (dependencies unavailable in offline cache).
