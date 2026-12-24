import express from "express"
import { getAllMockTests, getMockTestById, createMockTest , deleteMockTest, updateMockTest } from "../controllers/mockTestController.js"
import { protect } from "../middleware/authMiddleware.js"
import { authorizeRoles } from "../middleware/roleMiddleware.js"

const router = express.Router();

// Signed-in users see published tests; drafts are filtered in the controller.
router.get("/", protect, getAllMockTests);
router.get("/:id", protect, getMockTestById);

// Admin manages all tests; Teacher manages their own (checked in the controller).
router.post("/", protect, authorizeRoles("admin", "teacher"), createMockTest);
router.put("/:id", protect, authorizeRoles("admin", "teacher"), updateMockTest);
router.delete("/:id", protect, authorizeRoles("admin", "teacher"), deleteMockTest);

export default router;