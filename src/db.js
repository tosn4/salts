const mongoose = require("mongoose");

const userConnection = mongoose.createConnection(
  "mongodb://localhost:27017/users"
);
const postConnection = mongoose.createConnection(
  "mongodb://localhost:27017/posts"
);

module.exports = {
  userConnection,
  postConnection,
};
