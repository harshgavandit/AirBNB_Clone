
const express = require('express');
const router = express.Router();

router.get("/", (req, res) => {
  res.json("GET For Posts");
});



//POST
router.post("/", (req, res) => {
    res.json("Get For Post");
  });
  
  router.post("/:id", (req, res) => {
    res.json("GET For user id ");
  });
  
  router.delete("/:id", (req, res) => {
    res.json("DELETE For post id ");
  });
    