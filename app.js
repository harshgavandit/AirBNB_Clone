if(process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodoverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const userRoutes = require("./routes/user.js");
const { isLoggedIn } = require("./middleware.js");

app.set("views", path.join(__dirname, "views"));
app.locals.basedir = app.get("views");
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

const sessionOptions = {
    secret: "mysupersecretcode",
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false, // Set to true if using HTTPS
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24, // 1 day
        expires: Date.now() + 1000 * 60 * 60 * 24 // 1 day
    }
};
app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currentUser = req.user;
    next();
});

app.get("/testUser", wrapAsync(async (_req, res) => {
    const testUser = new User({ username: "testuser", email: "testuser@example.com" });
    await testUser.save();
    console.log("test user saved to database");
    res.send(testUser);
}));

const listings = require("./routes/listing.js");
app.use("/listings", listings);

const reviews = require("./routes/review.js");
app.use("/listings/:listingId/reviews", reviews);

app.use("/", userRoutes);

// Home route
app.get("/", (_req, res) => {
    res.render("home");
});

// Privacy route
app.get("/privacy", (_req, res) => {
    res.render("privacy");
});

// Terms route
app.get("/terms", (_req, res) => {
    res.render("terms");
});

// Error handling middleware
app.use((err, _req, res, _next) => {
    let { statusCode = 500, message = "Something went wrong!" } = err;
    res.status(statusCode).render("error", { statusCode, message });
});

const MONGO_URL = process.env.MONGO_URL || "mongodb+srv://hgavand22it_db_user:hgavand22it@airbnb.ywmz9vg.mongodb.net/?retryWrites=true&w=majority";
const PORT = process.env.PORT || 8080;

// helper to connect and start server
async function start() {
    try {
        await mongoose.connect(MONGO_URL);

        console.log("connected to database");

        // seed sample data if collection is empty
        const seedData = require("./init/data.js").data;
        const existingCount = await Listing.countDocuments({});
        if (existingCount === 0) {
            await Listing.insertMany(seedData);
            console.log("database seeded with sample listings");
        }

        app.listen(PORT, () => {
            console.log(`server is running on port ${PORT}`);
        });

    } catch (err) {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    }
}

// log disconnect/reconnect events
mongoose.connection.on("error", err => {
    console.error("MongoDB connection error event:", err);
});
mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected. Attempting to reconnect...");
});

start();

app.get("/testListing", wrapAsync(async (_req, res) => {
    // create a document instance
    const testListing = new Listing({
        title: "Beautiful Beach House",
        price: 250,
        description: "A stunning beach house with breathtaking ocean views. This property features 4 bedrooms, 3 bathrooms, and a spacious living area perfect for entertaining guests. The modern kitchen is equipped with top-of-the-line appliances, and the outdoor patio offers a serene space to relax and enjoy the coastal breeze. Located just steps away from the sandy shores, this beach house is an ideal retreat for those seeking a luxurious seaside getaway.",
        image: { filename: "", url: "https://www.istockphoto.com/photos/single-tree" },
        location: "Malibu",
        country: "USA"
    });

    await testListing.save();
    console.log("test listing saved to database");
    // send the saved document (or a success message)
    res.send(testListing);
}));















// note: server listening is handled in start() above

