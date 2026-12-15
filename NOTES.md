# WanderLust — Architecture & Revision Notes

## 1. Express Middleware Pipeline (`app.js`)

Incoming HTTP requests flow through Express middlewares in this exact order:
1. `express.urlencoded({ extended: true })` & `express.json()` — Parses nested HTML form fields (e.g., `listing[title]`, `review[rating]`) into structured `req.body` objects.
2. `methodOverride("_method")` — Converts HTML `POST` forms containing `?_method=PUT` or `?_method=DELETE` into RESTful `PUT` and `DELETE` requests.
3. `app.engine("ejs", ejsMate)` — Enables `layout()` support across EJS views.
4. `express.static(path.join(__dirname, "/public"))` — Serves static assets (`/css/style.css` and `/js/script.js`).
5. `app.use("/listings", listings)` — Delegates `/listings` CRUD routes to `routes/listing.js`.
6. `app.all("/*splat", ...)` — Catches all undefined routes and forwards a `404 ExpressError` to `next()`.
7. Global Error Handler `(err, req, res, next)` — Extracts `statusCode` (default `500`) and `message`, then renders `error.ejs`.

---

## 2. Database Models & Relationships (`models/`)

### One-to-Many Relationship (`Listing` → `Review`)
- Each `Listing` stores an array of `Review` ObjectIds instead of embedding full review documents:
  ```javascript
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    }
  ]
  ```
- **Populating Reviews (`show` route):** `Listing.findById(id).populate("reviews")` replaces review ObjectIds with actual `Review` documents so `show.ejs` can display comments and ratings.
- **Default Image Setter:** In `models/listing.js`, `image.url` uses a Mongoose `set` hook so an empty string `""` automatically defaults to a fallback Unsplash image URL.

### Cascading Delete Middleware
- When `Listing.findByIdAndDelete(id)` executes, Mongoose triggers the `post("findOneAndDelete")` hook in `models/listing.js` to clean up all associated reviews:
  ```javascript
  await Review.deleteMany({ _id: { $in: listing.reviews } });
  ```

---

## 3. Server-Side Schema Validation (`schema.js`)

- **Purpose:** Client-side Bootstrap validation only runs in the browser; Joi validates `req.body` on the server before Mongoose writes to MongoDB, blocking invalid payloads sent via Postman or Hoppscotch.
- **`listingSchema`:**
  - Expects a required `listing` wrapper object matching HTML form inputs (`listing[title]`, `listing[price]`, etc.).
  - Enforces required strings for `title`, `description`, `location`, and `country`.
  - Enforces `price` to be an integer $\ge 0$ (`Joi.number().integer().min(0).required()`).
  - Allows `image` to be an empty string `""` or `null` (`Joi.string().allow("", null)`) so Mongoose's default image setter handles blank inputs.
- **`reviewSchema`:**
  - Expects a required `review` object containing a numeric `rating` (`1–5`) and a required `comment` string.
- **Middleware Integration:** `validationListing` and `validationReview` run `schema.validate(req.body)` and throw `new ExpressError(400, errMsg)` if validation fails.

---

## 4. Frontend & EJS Templating Flow (`views/`)

### Master Layout & Partials (`ejs-mate`)
- `views/layouts/boilerplate.ejs` holds the shared `<head>` (Bootstrap 5.3.8, Font Awesome 6.5.1, `Plus Jakarta Sans` font, `/css/style.css`) and bottom scripts (`/js/script.js`).
- `navbar.ejs` and `footer.ejs` are injected via `<%- include("../includes/navbar.ejs") %>` and `<%- include("../includes/footer.ejs") %>`.
- Individual views (`index.ejs`, `show.ejs`, `new.ejs`, `edit.ejs`) declare `<% layout("/layouts/boilerplate") %>` and render inside `<%- body %>`.

### Form Grouping & UI Formatting
- **Grouped Inputs:** Inputs use bracket notation (`name="listing[title]"`, `name="review[comment]"`), which `urlencoded({ extended: true })` parses into `req.body.listing` and `req.body.review`.
- **Indian Currency Formatting:** Prices in `index.ejs` and `show.ejs` use `listing.price.toLocaleString("en-IN")` for comma-separated rupee formatting.

---

## 5. End-to-End Request Flows

### Create Listing (`POST /listings`)
1. User submits `new.ejs` → Bootstrap's `.needs-validation` script (`public/js/script.js`) prevents submission if required fields are empty.
2. `wrapAsync` wraps the async handler to forward any database or validation errors to `next(err)`.
3. `listingSchema.validate(req.body)` checks payload structure on the server.
4. `new Listing(req.body.listing).save()` saves the listing to MongoDB and redirects to `/listings`.

### Add & Delete Review (`POST` & `DELETE /listings/:id/reviews`)
- **Add:** `validationReview` validates `req.body`, creates a `new Review(req.body.review)`, pushes it into `listing.reviews`, saves both documents, and redirects to `/listings/:id`.
- **Delete:** Removes the ObjectId reference from the listing using MongoDB `$pull` (`Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } })`), then deletes the review document via `Review.findByIdAndDelete(reviewId)`.

---

## 6. Interview Q&A Quick Points

- **Why use `ejs-mate` over plain EJS?** Plain EJS only supports partials (`include`), whereas `ejs-mate` adds `layout()`, letting every page reuse a single `boilerplate.ejs` shell without repeating `<head>` and `<script>` tags.
- **Why use `method-override`?** HTML `<form>` tags only support `GET` and `POST`. `method-override` intercepts `POST` requests with `?_method=PUT` or `?_method=DELETE` and maps them to Express `PUT`/`DELETE` routes.
- **Why use `wrapAsync`?** Unhandled promise rejections inside Express `async` route handlers crash the server unless caught and passed to `next(err)`. `wrapAsync(fn)` automates `.catch(next)` for every async route.
- **Why use both `$pull` and `findByIdAndDelete` when deleting a review?** `findByIdAndDelete` removes the review from the `reviews` collection, while `$pull` removes its dangling ObjectId reference from the parent `Listing` document's `reviews` array.
What is state? =>  

__**Stateful protocol** => require server to save status and session information
exm:=> ftp=file transfer protocol ==> server ke andar session se related  data store krte hai

__**Stateless protocol** => does not require the server to retain the server information ==> server ke andar session se related koi data store nhi krte hai
exm: => http protocol

cash payment ==> StateLess protocol
online transaction ==> Statefull protocol
_**Express Session** ==> An Attempt to make our session stateful
user kissi website ya e commerce pr koi item apne cart me add krta hai to uss user ko ek seprate session id deke uski cart prepare krne me help krta hai express sessions jisse kissi 2 users ko same session id na mile and all of this get happen on server side 
__**On client side** ==> express sessions sends only session id to the end user's device
And this little information (session id) stored in browser in form of cookie
And for diffent users there are different cookie
And the information of cart user items which has added in cart is stored in server side
Aur ye cart wali cheezen kissi temporary storage(RAM) me rakha jata hai na ki original database   me.                                                                                                                                                                     
const session = require("express-session");
app.use(session({secret: "my secrect"}));
app.get("/test",(req,res) => {
  res.send("test successful");
});                                                                                                                                                                                                                                                                         
Smae browser me same session id ke liye different tabs ke liye cookies ki value same hogi but if we change the browser then the cookies ki value for same session will be change soo it will detect it like a different user in same session.
__**req.session** ===> ek single session ko track krta hai aur ussi session me hm number of request ko check krne ke liye req.session.count ===> use krte hai.
**app.use(session({secret:"myspersecretstring",   resave: false, saveUninitialized: true,}))**                                                                                                     
**How we stores data in sever side and use that data in our browser side by using Express Sessions** ===>