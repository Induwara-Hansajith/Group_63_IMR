const express = require("express");
const requireAuth = require("../../middleware/requireAuth");
const requireRole = require("../../middleware/requireRole");
const controller = require("./accounts.controller");

const router = express.Router();

// Public talent and profile endpoints
router.get("/freelancers", controller.listFreelancersHandler);
router.get("/freelancers/:userId", controller.getFreelancerProfileHandler);
router.get("/clients/:userId", controller.getClientProfileHandler);

// Authenticated account profile endpoints
router.get("/profile", requireAuth, controller.getMyProfileHandler);
router.put("/profile", requireAuth, controller.updateMyProfileHandler);
router.patch("/profile", requireAuth, controller.updateMyProfileHandler);

// Controlled user provisioning and status management
router.get("/users", requireAuth, requireRole("admin", "manager"), controller.listUsersHandler);
router.post("/users", requireAuth, requireRole("admin"), controller.createUserHandler);
router.patch("/users/:userId/status", requireAuth, requireRole("admin"), controller.updateUserStatusHandler);

module.exports = router;