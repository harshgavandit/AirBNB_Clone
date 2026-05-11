const joi = require("joi");

const listingSchema = joi.object({  
    listing: joi.object({
        title: joi.string().required().messages({
            "string.base": "Title must be a string.",
            "string.empty": "Title is required.",
            "any.required": "Title is required."
        }),
        price: joi.number().positive().required().messages({
            "number.base": "Price must be a number.",
            "number.positive": "Price must be a positive number.",
            "any.required": "Price is required."
        }),
        description: joi.string().required().messages({
            "string.base": "Description must be a string.",
            "string.empty": "Description is required.",
            "any.required": "Description is required."
        }),
        location: joi.string().required().messages({
            "string.base": "Location must be a string.",
            "string.empty": "Location is required.",
            "any.required": "Location is required."
        }),
        country: joi.string().required().messages({
            "string.base": "Country must be a string.",
            "string.empty": "Country is required.",
            "any.required": "Country is required."
        }), 
        image: joi.string().uri().optional().messages({
            "string.base": "Image must be a string.",
            "string.uri": "Image must be a valid URL."
        })
    }).required()
});

const reviewSchema = joi.object({
    review: joi.object({
        rating: joi.number().required().min(1).max(5),
        comment: joi.string().required()
    }).required()
});

module.exports = { listingSchema, reviewSchema };