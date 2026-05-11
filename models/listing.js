const mongoose=require("mongoose");

const Schema =  mongoose.Schema;

const listingSchema = new Schema({
    title:{type: String, required: true},
    price: {type: Number, required: true},
    description: {type: String, required: true},
    image: {
        filename: String,
        url: String,
    },
    location: {type: String, required: true},
    country: {type: String, required: true},
    owner:{
        type: Schema.Types.ObjectId,
        ref: "User",
    },
}, { timestamps: true });

const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;