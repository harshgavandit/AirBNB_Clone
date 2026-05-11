const mongoose=require("mongoose");

const Schema =  mongoose.Schema;

const reviewSchema = new Schema({
    rating: {type: Number, required: true},
    comment: {type: String, required: true},
    listing: {type: Schema.Types.ObjectId, ref: "Listing", required: true},
    author: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
});

module.exports = mongoose.model("Review", reviewSchema);
