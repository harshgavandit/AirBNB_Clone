const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");

module.exports.renderSignup = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.signup = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;
        const newUser = new User({ username, email });
        const registeredUser = await User.register(newUser, password);
        req.login(registeredUser, (err) => {
            if (err) {
                console.error(err);
                req.flash("error", "An error occurred while logging in.");
                return res.redirect("/login");
            } else {
                req.flash("success", "Account created and logged in successfully!");
                return res.redirect("/listings");
            }
        });
    } catch (err) {
        console.error(err);
        req.flash("error", "An error occurred while creating the account.");
        return res.redirect("/signup");
    }
};

module.exports.renderLogin = (req, res) => {
    res.render("users/login.ejs");
};

module.exports.login = (req, res) => {
    // Flash is handled by passport.authenticate middleware
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) { return next(err); }
        req.flash("success", "You are logged out!");
        res.redirect("/listings");
    });
};