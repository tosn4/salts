const { postConnection } = require("./db");
const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  token: String,
  content: String,
});

const Post = postConnection.model("Post", postSchema);

module.exports = Post;
