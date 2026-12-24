require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");
const expireListings = require("./jobs/expireListings");

const PORT = process.env.PORT || 5001;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server on port ${PORT}`));
    expireListings();
    setInterval(expireListings, 60 * 1000); // every minute
  })
  .catch((err) => {
    console.error("Could not start:", err.message);
    process.exit(1);
  });
