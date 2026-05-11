const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema , reviewSchema} = require("./schema.js");


module.exports.isLoggedIn=(req,res,next) => {
    if(!req.isAuthenticated()){
        req.session.redirectUrl = req.originalUrl;
        req.flash("error","You must be signed in first!");
        return res.redirect("/login");
    }
    next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

module.exports.isOwner= async (req,res,next) => {
    let {id } = req.params;
      let listing = await Listing.findById(id);
        if(!listing.owner.equals(req.user._id)){
            req.flash("error", "You do not have permission to edit this listing.");
            return res.redirect(`/listings/${id}`);
        }
        next();
    }

module.exports.validateListing = (req, _res, next) => {
        const { title, price, description, location, country, image } = req.body.listing || {};
        const errors = [];
    
        if (!title || typeof title !== "string" || !title.trim()) errors.push("Title is required.");
        if (price == null || isNaN(Number(price)) || Number(price) < 0) errors.push("Price must be a positive number.");
        if (!description || typeof description !== "string" || !description.trim()) errors.push("Description is required.");
        if (!location || typeof location !== "string" || !location.trim()) errors.push("Location is required.");
        if (!country || typeof country !== "string" || !country.trim()) errors.push("Country is required.");
    
        if (image) {
            try {
                new URL(image);
            } catch {
                errors.push("Image must be a valid URL.");
            }
        }
    
        if (errors.length) {
            throw new ExpressError(errors.join(" "), 400);
        }
        next();
    };

module.exports.validateReview = (req, _res, next) => {
        if (!req.body || !req.body.review) {
            throw new ExpressError("Review data is required", 400);
        }
        const { rating, comment } = req.body.review;
        const errors = [];
    
        if (rating == null || isNaN(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
            errors.push("Rating must be a number between 1 and 5.");
        }
        if (!comment || typeof comment !== "string" || !comment.trim()) {
            errors.push("Comment is required.");
        }
    
        if (errors.length) {
            throw new ExpressError(errors.join(" "), 400);
        }
        next();
    };


module.exports.isReviewAuthor = async (req, res, next) => {
    const { listingId, reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if (!review || !review.author) {
        req.flash("error", "You are not authorized to perform this action.");
        return res.redirect(`/listings/${listingId}`);
    }
    if (!review.author.equals(req.user._id)) {
        req.flash("error", "You are not the author of this review.");
        return res.redirect(`/listings/${listingId}`);
    }
    next();
};