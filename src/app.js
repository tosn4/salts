const express = require("express");
const cookieParser = require("cookie-parser");
const path = require("path");

const userRoutes = require("../routes/userRoutes");
const postRoutes = require("../routes/postRoutes");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.set("view engine", "ejs");
app.use(express.static("public"));

app.use("/", userRoutes);
app.use("/post", postRoutes);

const port = 4000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
