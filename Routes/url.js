const express = require("express");
const router = express.Router();

const {
  handleGenerateNewShortURL,
  handleGetAnalytics,
  handleDelete,
  handleDeleteByRedirectURL,
} = require("../Controllers/url");

router.post("/", handleGenerateNewShortURL);
router.get("/analytics/:shortId", handleGetAnalytics);
router.delete("/by-redirect", handleDeleteByRedirectURL);
router.delete("/:shortId", handleDelete);

module.exports = router;
