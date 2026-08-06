const User = require("../Models/user");
const bcrypt = require("bcrypt");
const { setUser } = require("../service/auth");

async function handleUserSignup(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.render("signup", { error: "All fields are required" });
  }

  try {
    const hashPassword = await bcrypt.hash(password, process.env.salt);
    await User.create({
      name,
      email: email.toLowerCase().trim(),
      password: hashPassword,
    });
    return res.redirect("/login");
  } catch (err) {
    if (err.code === 11000) {
      return res.render("signup", { error: "Email already in use" });
    }
    console.error(err);
    return res.render("signup", {
      error: "Something went wrong, please try again",
    });
  }
}

async function handleUserLogin(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase().trim() });

  if (!user) {
    return res.render("login", { error: "Invalid username or password" });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.render("login", { error: "Invalid username or password" });
  }

  const token = setUser(user);
  res.cookie("uid", token);
  return res.redirect("/");
}

module.exports = { handleUserSignup, handleUserLogin };
