const express = require('express');
const router = express.Router();
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/user.js");

router.route("/signup")
    .get(userController.renderSignup)
    .post(userController.signup);

router.route("/login")
    .get(userController.renderLogin)
    .post(passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true
    }), (req, res) => {
        req.flash("success", "Welcome back!");
        let redirectUrl = res.locals.redirectUrl || "/listings";
        res.redirect(redirectUrl);
    });

router.get("/logout", userController.logout);

module.exports = router;