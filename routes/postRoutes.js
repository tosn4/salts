const express = require("express");
const postCollection = require("../src/post");
const userCollection = require("../src/user");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { token, content } = req.body;

    if (!token || !content) {
      return res.status(400).json({
        success: false,
        error: "Missing token or content.",
      });
    }

    const user = await userCollection.findOne({ _id: token });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Not signed in.",
      });
    }

    const postData = {
      token,
      content,
      createdAt: new Date(),
    };

    await postCollection.insertOne(postData);

    res.status(201).json({
      success: true,
      token: user._id,
    });
  } catch (err) {
    console.error("Error in /post:", err);
    res.status(500).json({
      success: false,
      error: "Server error.",
    });
  }
});

module.exports = router;
