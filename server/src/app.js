require("dotenv").config();

const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth.routes");
const accountRoutes = require("./modules/accounts/accounts.routes");
const projectRoutes = require("./modules/projects/project.routes");
const proposalAssignmentRoutes = require("./modules/proposals-assignments/proposalAssignments.routes");
const paymentsReviewsRoutes = require("./modules/payments-reviews-reports/routes/index.routes");
const { errorHandler } = require("./modules/payments-reviews-reports/middleware/error.middleware");
const skillsServicesRoutes = require("./modules/skills-services/skillsServices.routes");

const app = express();

app.use("/api", skillsServicesRoutes);
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api", proposalAssignmentRoutes);
app.use("/api", paymentsReviewsRoutes);
app.use(errorHandler);

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

module.exports = app;