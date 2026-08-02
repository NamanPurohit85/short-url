const express = require("express");
const app = express();
const path = require("path");
const PORT = 8001;

const cookieParser = require("cookie-parser");
const { restrictToLoggedinUserOnly, checkAuth } = require("./middleware/auth");

const { connectToMongoDB } = require("./connect");

const userRoute = require("./Routes/user");
const staticRoute = require("./Routes/staticRouter");
const urlRoute = require("./Routes/url");

const { handleRedirect } = require("./Controllers/url");

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

connectToMongoDB("mongodb://localhost:27017/short-url")
  .then(() => console.log("MongoDB Connected"));

app.use("/user", userRoute);
app.use("/", checkAuth, staticRoute);
app.use("/url", restrictToLoggedinUserOnly, urlRoute);

app.get("/:shortId", handleRedirect);

app.listen(PORT, () => console.log(`Server started at port ${PORT}`));