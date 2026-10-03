const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpresError.js");
const { listingSchema } = require("./schema.js");
const Review = require("./models/review.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wonderlust";

main()
.then(res => {
    console.log("connection successful");
})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect(MONGO_URL);
}

app.set("view engine", "ejs");
app.set("views",path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"/public")));
 
/*

app.get("/testListing",async(req,res) => {
    let sampleListing = new Listing({
        title: "My New Villa",
        description: "By the beach",
        price: 1200,
        location: "Haridwar,Uttrakhand",
        country: "India",
    });


    await sampleListing.save();
    console.log(res);
    res.send("Done");

});


*/

app.get("/",(req,res) => {
    res.send("i am root");
})

const validationListing = (req,res,next)=>{
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,error);
    }else{
        next();
    }
};

//index route
app.get("/listings", async(req,res) => {
   const allListings = await Listing.find({});
   res.render("./listings/index.ejs",{allListings});
});


//create route for new adding
app.get("/listings/new" ,(req,res) => {
    res.render("listings/new.ejs");
})

app.post("/listings", wrapAsync(async(req,res,next) => {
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
app.get("/listings/:id",wrapAsync(async(req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("./listings/show.ejs",{listing});


}));


//Edit Route
app.get("/listings/:id/edit", wrapAsync(async(req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id)
     res.render("./listings/edit.ejs" , {listing});
}));

//update route
app.put("/listings/:id",wrapAsync(async(req,res) => {
    let {id} = req.params;
    await Listing.findByIdAndUpdate(id, {...req.body.listing});
    res.redirect(`/listings/${id}`);

}));


//delete route
app.delete("/listings/:id",wrapAsync(async(req,res) => {
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    res.redirect("/listings");
}));


// app.get("/",(req,res) => {
//     res.send("Working");
// });


//Reviews me post route
app.post("/listing/:id/reviews",async(req,res) => {
    
})

app.all("/*splat",(req,res,next) => {
    next(new ExpressError(404,"Page Not Found!"));
});

app.use((err,req,res,next)=>{
    let {statusCode=500,message="Something wrong!"} = err;
    // res.status(statusCode).send(message);
    res.status(statusCode).render("error.ejs",{err});
});

app.listen(8080,() => {
    console.log("Listening at port 8080");
});