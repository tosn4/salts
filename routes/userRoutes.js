const express = require("express");
const bcrypt = require("bcrypt");
const userCollection = require("../src/user");
const postCollection = require("../src/post");

const router = express.Router();

router.get("/", async (req, res) => {
  const TOKEN = req.cookies.TOKEN;
  const user = await userCollection.findOne({ _id: TOKEN });

  if (!TOKEN || !user) {
    return res.redirect("/login");
  } else {
    return res.redirect("/edit");
  }
});

router.get("/edit", async (req, res) => {
  const TOKEN = req.cookies.TOKEN;
  const user = await userCollection.findOne({ _id: TOKEN });

  if (!user) {
    res.redirect("/login");
  } else {
    res.render("edit", { username: user.username, email: user.email });
  }
});

router.get("/login", (req, res) => {
  res.render("login");
});

router.get("/signup", (req, res) => {
  res.render("signup");
});

router.get("/post", (req, res) => {
  res.render("post");
});

router.get("/home", async (req, res) => {
  const TOKEN = req.cookies.TOKEN;
  const user = await userCollection.findOne({ _id: TOKEN });

  if (!user) {
    res.redirect("/login");
  } else {
    const posts = await postCollection.find().sort({ createdAt: -1 });
    res.render("home", {
      username: user.username,
      token: user._id,
      posts,
    });
  }
});

router.post("/edit", async (req, res) => {
  const { username, email } = req.body;
  const TOKEN = req.cookies.TOKEN;
  const user = await userCollection.findOne({ _id: TOKEN });
  const existingUser = await userCollection.findOne({
    username: username?.toLowerCase(),
  });

  if (existingUser) {
    return res.send({ success: false, error: "Username already taken." });
  }

  if (!TOKEN || !user) {
    return res.send({ success: false, error: "Not signed in." });
  }

  if (!username) {
    return res.send({ success: false, error: "A username is required." });
  }

  if (username.length < 2 || username.length > 20) {
    return res.send({
      success: false,
      error: "Username must be 2–20 characters.",
    });
  }

  if (!/^[A-Za-z0-9-._]*$/.test(username)) {
    return res.send({
      success: false,
      error: "Username contains unsupported characters.",
    });
  }

  await userCollection.updateOne({ _id: TOKEN }, { $set: { username, email } });
  res.send({ success: true });
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await userCollection.findOne({
      $or: [
        { username: username.toLowerCase() },
        { email: username.toLowerCase() },
      ],
    });

    if (!user) {
      return res.send({ success: false, error: "User does not exist." });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.send({ success: false, error: "Password is incorrect." });
    }

    res.send({ success: true, token: user._id });
  } catch (err) {
    console.error(err);
    res.send({ success: false, error: "Server error." });
  }
});

router.post("/signup", async (req, res) => {
  const { username, email, password } = req.body;

  const existingUser = await userCollection.findOne({
    username: username?.toLowerCase(),
  });

  if (!username && !email && !password) {
    return res.send({ success: false, error: "All fields are unfilled." });
  }
  if (!username) {
    return res.send({ success: false, error: "Username is required." });
  }
  if (!email) {
    return res.send({ success: false, error: "Email is required." });
  }
  if (!password) {
    return res.send({ success: false, error: "Password is required." });
  }
  if (existingUser) {
    return res.send({ success: false, error: "Username already taken." });
  }
  if (username.length < 2 || username.length > 20) {
    return res.send({
      success: false,
      error: "Username must be 2–20 characters.",
    });
  }
  if (!/^[A-Za-z0-9-._]*$/.test(username)) {
    return res.send({
      success: false,
      error: "Username contains unsupported characters.",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 16);
  await userCollection.insertOne({
    username: username.toLowerCase(),
    email,
    password: hashedPassword,
  });

  res.send({ success: true });
});

module.exports = router;
