const express = require('express');
const router = express.Router();
const mongoose = require("mongoose");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const {listingSchema , reviewSchema} = require("../schema.js");
const { isLoggedIn } = require("../middleware.js");
const multer = require("multer");
const storage = require("../CloudConfig.js");
const upload = multer({ storage });


const listingController = require("../controllers/listings.js");

// Validation middleware
const validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);
    if (error) {
        const msg = error.details.map(d => d.message).join(", ");
        throw new ExpressError(msg, 400);
    }
    next();
};

router.route("/")
    .get(wrapAsync(listingController.index))
    .post(isLoggedIn, upload.single("listing[image]"), validateListing, wrapAsync(listingController.createListing));

// New route – show form
router.get("/new", isLoggedIn, listingController.renderNew);

router.route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(isLoggedIn, validateListing, wrapAsync(listingController.updateListing))
    .delete(isLoggedIn, wrapAsync(listingController.deleteListing));



// Edit Route
router.get("/:id/edit", isLoggedIn, wrapAsync(listingController.renderEdit));


module.exports = router;