const express = require('express');
const router = express.Router();



router.get("/", (req, res) => {
  res.json("GET For Users");
});

router.get("/:id", (req, res) => {
  res.json("GET For user id ");
});

router.post("/", (req, res) => {
    res.json("POST For  users");
  });
  
  router.delete("/:id", (req, res) => {
    res.json("DELETE For user id");
  });


module.exports = router;