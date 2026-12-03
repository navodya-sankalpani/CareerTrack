const express = require("express");
const cors = require("cors");
require("dotenv").config();
const applicationRoutes = require("./routes/applicationRoutes");
const interviewRoutes = require("./routes/interviewRoutes");

require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/applications", applicationRoutes);
const companyRoutes = require("./routes/companyRoutes");
app.use("/api/companies", companyRoutes);
app.use("/api/interviews", interviewRoutes);
const authRoutes = require("./routes/authRoutes");

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
    res.send("CareerTrack Backend is running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});