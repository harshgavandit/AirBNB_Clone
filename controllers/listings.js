const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const mongoose = require("mongoose");

const escapeRegex = text => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");

module.exports.index = wrapAsync(async (req, res) => {
    const { search, location, country, minPrice, maxPrice, sort } = req.query;
    const filter = {};

    if (search) {
        const regex = new RegExp(escapeRegex(search), "i");
        filter.$or = [
            { title: regex },
            { description: regex },
            { location: regex },
            { country: regex }
        ];
    }

    if (location) {
        filter.location = new RegExp(`^${escapeRegex(location)}`, "i");
    }

    if (country) {
        filter.country = new RegExp(`^${escapeRegex(country)}`, "i");
    }

    if (minPrice || maxPrice) {
        filter.price = {};
        if (minPrice && !Number.isNaN(Number(minPrice))) {
            filter.price.$gte = Number(minPrice);
        }
        if (maxPrice && !Number.isNaN(Number(maxPrice))) {
            filter.price.$lte = Number(maxPrice);
        }
        if (Object.keys(filter.price).length === 0) {
            delete filter.price;
        }
    }

    let query = Listing.find(filter).populate("owner", "username");
    if (sort === "priceLow") {
        query = query.sort({ price: 1 });
    } else if (sort === "priceHigh") {
        query = query.sort({ price: -1 });
    } else {
        query = query.sort({ createdAt: -1 });
    }

    const listings = await query;
    const locations = await Listing.distinct("location");
    const countries = await Listing.distinct("country");

    res.render("listings/index", {
        listings,
        locations,
        countries,
        filters: { search, location, country, minPrice, maxPrice, sort }
    });
});

module.exports.renderNew = (req, res) => {
    res.render("listings/new");
};

module.exports.createListing = wrapAsync(async (req, res) => {
    const {
        title,
        price,
        description,
        location,
        country,
        image: imageUrl
    } = req.body.listing || {};

    const image = req.file
        ? { filename: req.file.filename, url: `/uploads/${req.file.filename}` }
        : imageUrl
        ? { filename: "", url: imageUrl }
        : null;

    const newListing = new Listing({ title, price, description, location, country, image });
    newListing.owner = req.user._id;
    await newListing.save();
    req.flash("success", "Listing created successfully!");
    res.redirect("/listings");
});

module.exports.showListing = wrapAsync(async (req, res) => {
    const { id } = req.params;
    
    if (!mongoose.isValidObjectId(id)) {
        throw new ExpressError("Invalid listing ID", 400);
    }

    const listing = await Listing.findById(id).populate("owner", "username");
    if (!listing) {
        req.flash("error", "Listing you requested does not exist.");
        return res.redirect("/listings");
    }
    const reviews = await Review.find({ listing: id });
    res.render("listings/show", { listing, reviews });
});

module.exports.renderEdit = async (req, res, next) => {
    const { id } = req.params;
    
    if (!mongoose.isValidObjectId(id)) {
        req.flash("error", "Invalid listing ID");
        return res.redirect("/listings");
    }
    
    try {
        const listing = await Listing.findById(id);
        if (!listing) {
            req.flash("error", "Listing you requested does not exist.");
            return res.redirect("/listings");
        }
        res.render("listings/edit", { listing });
    } catch (err) {
        next(err);
    }
};

module.exports.updateListing = wrapAsync(async (req, res) => {
    const { id } = req.params;
    const { title, price, description, location, country, image: imageUrl } = req.body.listing || {};
    
    if (!mongoose.isValidObjectId(id)) {
        throw new ExpressError("Invalid listing ID", 400);
    }

    const update = { title, price, description, location, country };
    if (imageUrl) {
        update.image = { filename: "", url: imageUrl };
    }

    const updatedListing = await Listing.findByIdAndUpdate(
        id,
        update,
        { new: true, runValidators: true }
    );
    if (!updatedListing) {
        throw new ExpressError("Listing not found", 404);
    }
    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${id}`);
});

module.exports.deleteListing = wrapAsync(async (req, res) => {
    const { id } = req.params;
    
    if (!mongoose.isValidObjectId(id)) {
        throw new ExpressError("Invalid listing ID", 400);
    }

    const deletedListing = await Listing.findByIdAndDelete(id);
    if (!deletedListing) {
        throw new ExpressError("Listing not found", 404);
    }
    res.redirect("/listings");
});