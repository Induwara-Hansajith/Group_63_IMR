const express = require("express");

const router = express.Router();

const requireAuth = require("../../middleware/requireAuth");
const requireRole = require("../../middleware/requireRole");

const {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    updateProjectStatus,
    deleteProject,
    getProjectSkills,
    addProjectSkill,
    searchProjects
} = require("./project.controller");

router.get("/", getAllProjects);
router.get("/search", searchProjects);
router.get("/:id", getProjectById);

router.post("/", requireAuth, requireRole("client", "admin"), createProject);
router.put("/:id", requireAuth, requireRole("client", "admin"), updateProject);
router.patch("/:id/status", requireAuth, requireRole("client", "admin"), updateProjectStatus);
router.delete("/:id", requireAuth, requireRole("client", "admin"), deleteProject);

router.get("/:id/skills", getProjectSkills);
router.post("/:id/skills", requireAuth, requireRole("client", "admin"), addProjectSkill);

module.exports = router;