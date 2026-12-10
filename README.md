# WanderLust — Full-Stack Vacation Rental & Listing Platform

WanderLust is a full-stack web application built with Node.js, Express.js, MongoDB, and EJS that allows users to explore, create, edit, and delete property listings, as well as post and manage property reviews.

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose ODM
- **Frontend & Templating:** EJS, `ejs-mate` (layouts & partials), Bootstrap 5, Custom CSS (`Plus Jakarta Sans`), Font Awesome
- **Validation & Utilities:** Joi (server-side schema validation), Bootstrap client-side validation, `method-override`

## Project Structure

```text
WanderLust/
├── init/
│   ├── data.js                 # Sample seed data for initial listings
│   └── index.js                # Database seeding script
├── models/
│   ├── listing.js              # Mongoose schema & post-delete hook for Listings
│   └── review.js               # Mongoose schema for Reviews
├── public/
│   ├── css/style.css           # Custom styling (Navbar, Cards, Footer, Show page)
│   └── js/script.js            # Client-side Bootstrap form validation
├── routes/
│   └── listing.js              # Express Router for Listing CRUD routes
├── utils/
│   ├── ExpresError.js          # Custom Error class with HTTP status codes
│   └── wrapAsync.js            # Async error wrapper utility
├── views/
│   ├── includes/
│   │   ├── navbar.ejs          # Sticky top navigation bar partial
│   │   └── footer.ejs          # Footer partial with social links
│   ├── layouts/
│   │   └── boilerplate.ejs     # Master HTML layout (Bootstrap, Fonts, CSS/JS)
│   ├── listings/
│   │   ├── index.ejs           # Responsive grid displaying all listings
│   │   ├── show.ejs            # Detailed listing view + Reviews section
│   │   ├── new.ejs             # Form to create a new listing
│   │   └── edit.ejs            # Pre-filled form to edit an existing listing
│   └── error.ejs               # Centralized error display template
├── app.js                      # Main Express server & middleware setup
├── schema.js                   # Joi validation schemas (listingSchema, reviewSchema)
└── package.json                # Project dependencies
```

## Key Features

- **Full CRUD for Listings:** Browse all properties in a responsive card grid, view individual property details with Indian Rupee (`en-IN`) price formatting, add new listings, edit existing ones, and delete listings.
- **Reviews System:** Submit star ratings (`1–5`) and comments on any listing, and delete individual reviews cleanly using MongoDB `$pull`.
- **Cascading Delete:** Deleting a listing automatically removes all linked reviews via Mongoose's `findOneAndDelete` post-middleware.
- **Modular EJS Templating:** Uses `ejs-mate` layouts (`boilerplate.ejs`) and reusable partials (`navbar.ejs`, `footer.ejs`) to eliminate duplicate HTML across views.
- **Dual-Layer Validation & Error Handling:** Combines Bootstrap client-side validation (`needs-validation`) with server-side Joi schema validation (`schema.js`), `wrapAsync`, and a centralized error handler.

## Local Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd WanderLust
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start MongoDB locally** on `mongodb://127.0.0.1:27017/wonderlust`.

4. **Seed initial sample listings (optional):**
   ```bash
   node init/index.js
   ```

5. **Run the server:**
   ```bash
   node app.js
   # or with nodemon
   nodemon app.js
   ```

6. Open `http://localhost:8080/listings` in your browser.