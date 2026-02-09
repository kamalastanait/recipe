const express = require("express");
const { protect } = require("../middleware/auth");
const externalController = require("../controllers/externalController");

const router = express.Router();

router.get("/random-meal", protect, externalController.getRandomMeal);

module.exports = router;
