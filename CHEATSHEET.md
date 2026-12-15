# MERN, Joi, EJS & Git Quick Cheatsheet

## 1. Git & GitHub Workflow Commands

```bash
# Check modified and untracked files
git status

# Stage documentation files or all changes
git add README.md NOTES.md CHEATSHEET.md
git add .

# Commit changes
git commit -m "Add complete WanderLust README, notes, and cheatsheet"

# Push to GitHub
git push origin main

# Pull latest changes
git pull origin main
```

### Recommended `.gitignore`
Create a `.gitignore` file in the project root with:
```text
node_modules/
.env
.DS_Store
```

---

## 2. Express & Middleware Boilerplate (`app.js`)

```javascript
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

// 404 Catch-All & Global Error Handler
app.all("/*splat", (req, res, next) => {
  next(new ExpressError(404, "Page Not Found!"));
});

app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something wrong!" } = err;
  res.status(statusCode).render("error.ejs", { err });
});
```

---

## 3. Mongoose CRUD & Array Operations

```javascript
// Connect to local MongoDB
await mongoose.connect("mongodb://127.0.0.1:27017/wonderlust");

// Common Queries
await Listing.find({});                                              // Read all
await Listing.findById(id).populate("reviews");                      // Read one + populate
await Listing.findByIdAndUpdate(id, { ...req.body.listing });        // Update
await Listing.findByIdAndDelete(id);                                 // Delete (triggers post hook)
await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } }); // Remove ref from array
```

---

## 4. Joi Validation & Async Wrapper

```javascript
// Joi Schema Pattern (schema.js)
const Joi = require("joi");

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    location: Joi.string().required(),
    country: Joi.string().required(),
    price: Joi.number().integer().min(0).required(),
    image: Joi.string().allow("", null),
  }).required(),
});

// Async Wrapper (utils/wrapAsync.js)
module.exports = (fn) => (req, res, next) => fn(req, res, next).catch(next);
```

---

## 5. EJS (`ejs-mate`) & Bootstrap Client Validation

```ejs
<!-- Master Layout & Partials -->
<% layout("/layouts/boilerplate") %>
<%- include("../includes/navbar.ejs") %>
<%- body %>

<!-- Output & Currency Format -->
<%= listing.title %>
₹<%= listing.price.toLocaleString("en-IN") %>
```

```javascript
// Client-Side Validation (public/js/script.js)
(() => {
  "use strict";
  const forms = document.querySelectorAll(".needs-validation");
  Array.from(forms).forEach((form) => {
    form.addEventListener("submit", (event) => {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }
      form.classList.add("was-validated");
    }, false);
  });
})();
```
