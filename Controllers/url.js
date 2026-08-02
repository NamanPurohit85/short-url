const shortid = require("shortid");
const URL = require("../Models/url");

async function handleGenerateNewShortURL(req, res) {
  const body = req.body;
  if (!body.url) {
    return res.status(400).json({ error: "url is required" });
  }

  // Check if this URL already exists for this user
  const existingUrl = await URL.findOne({
    redirectURL: body.url,
    createdBy: req.user._id,
  });

  if (existingUrl) {
    // Fetch updated list AFTER finding, filtered by user
    const allUrls = await URL.find({ createdBy: req.user._id });
    return res.render("home", {
      id: existingUrl.shortId,
      urls: allUrls,
    });
  }

  const shortID = shortid();
  await URL.create({
    shortId: shortID,
    redirectURL: body.url,
    visitHistory: [],
    createdBy: req.user._id,
  });

  // Fetch updated list AFTER creation, filtered by user
  const allUrls = await URL.find({ createdBy: req.user._id });
  return res.render("home", {
    id: shortID,
    urls: allUrls,
  });
}

async function handleGetAnalytics(req, res) {
  const shortId = req.params.shortId;
  const result = await URL.findOne({ shortId });

  if (!result) {
    return res.status(404).json({ error: "Short URL not found" });
  }

  return res.json({
    totalClicks: result.visitHistory.length,
    analytics: result.visitHistory,
  });
}

async function handleRedirect(req, res) {
  const shortId = req.params.shortId;

  const entry = await URL.findOneAndUpdate(
    { shortId },
    { $push: { visitHistory: { timestamp: Date.now() } } },
    { new: true },
  );

  if (!entry) {
    return res.status(404).send({ error: "Short URL not found" });
  }

  res.redirect(entry.redirectURL);
  
}

async function handleDelete(req, res) {
  const shortId = req.params.shortId;
  try {
    const entry = await URL.findOneAndDelete({ shortId });

    if (!entry) {
      return res.status(404).json({ error: "Short URL not found" });
    }

    res.status(200).json({
      message: "Deleted successfully",
      deletedEntry: entry,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
}

async function handleDeleteByRedirectURL(req, res) {
  const { url } = req.query;

  if (!url) {
    return res.status(400).json({ error: "url query parameter is required" });
  }

  try {
    const result = await URL.deleteMany({
      redirectURL: { $regex: `^${url}`, $options: "i" },
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "No entries found for this URL" });
    }

    res.status(200).json({
      message: `Deleted successfully`,
      totalDeleted: result.deletedCount,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
}

module.exports = {
  handleGenerateNewShortURL,
  handleGetAnalytics,
  handleRedirect,
  handleDelete,
  handleDeleteByRedirectURL,
};
