const express = require("express");
const router = express.Router();

const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const ExpressError = require("../utils/ExpresError.js");
const wrapAsync = require("../utils/wrapAsync.js");

//index route
router.get("/", async(req,res) => {
   const allListings = await Listing.find({});
   res.render("./listings/index.ejs",{allListings});
});


//create route for new adding
router.get("/listings/new" ,(req,res) => {
    res.render("listings/new.ejs");
})

router.post("/", wrapAsync(async(req,res,next) => {
   let result = listingSchema.validate(req.body);
   console.log(result);
   if(result.error){
    throw new ExpressError(400,result.error);
   }
    const newListing = new Listing(req.body.listing);

    await newListing.save();
    // console.log(newListing);
    res.redirect("/listings")
    
}))

//show route 
router.get("/:id",wrapAsync(async(req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id).populate("reviews");
    res.render("./listings/show.ejs",{listing});


}));


//Edit Route
router.get("/:id/edit", wrapAsync(async(req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id)
     res.render("./listings/edit.ejs" , {listing});
}));

//update route
router.put("/:id",wrapAsync(async(req,res) => {
    let {id} = req.params;
    await Listing.findByIdAndUpdate(id, {...req.body.listing});
    res.redirect(`/listings/${id}`);

}));


//delete route
router.delete("/:id",wrapAsync(async(req,res) => {
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    res.redirect("/");
}));


router.get("/",(req,res) => {
    res.send("Working");
});
module.exports=router;
