const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const mongoose = require("mongoose");

module.exports.createReview = wrapAsync(async (req, res) => {
    const { listingId } = req.params;
    
    if (!mongoose.isValidObjectId(listingId)) {
        throw new ExpressError("Invalid listing ID", 400);
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
        throw new ExpressError("Listing not found", 404);
    }

    const { rating, comment } = req.body.review;
    const newReview = new Review({ rating, comment, listing: listingId });
    newReview.author = req.user._id;
    await newReview.save();
    req.flash("success", "Review added successfully!");
    res.redirect(`/listings/${listingId}`);
});

module.exports.deleteReview = wrapAsync(async (req, res) => {
    const { listingId, reviewId } = req.params;
    
    if (!mongoose.isValidObjectId(listingId)) {
        throw new ExpressError("Invalid listing ID", 400);
    }
    
    if (!mongoose.isValidObjectId(reviewId)) {
        throw new ExpressError("Invalid review ID", 400);
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
        throw new ExpressError("Listing not found", 404);
    }

    const deletedReview = await Review.findByIdAndDelete(reviewId);
    if (!deletedReview) {
        throw new ExpressError("Review not found", 404);
    }
    req.flash("success", "Review deleted successfully!");
    res.redirect(`/listings/${listingId}`);
});