import express from "express";
import {
  createLead,
  createLeadsBulk,
  deleteLead,
  deleteAllLeads,
  markPriority,
  unmarkPriority,
  updateLeadStatus,
  getAllLeads,
  getLeadById,
} from "../Controllers/lead.controller.js";
import { isAuthenticated } from "../Middlewares/auth.js";

const leadRouter = express.Router();

// 🔐 Protected routes
leadRouter.post("/", isAuthenticated, createLead);
leadRouter.post("/bulk", isAuthenticated, createLeadsBulk);

leadRouter.get("/", isAuthenticated, getAllLeads);
leadRouter.get("/:leadId", isAuthenticated, getLeadById);

leadRouter.delete("/", isAuthenticated, deleteAllLeads);       // ❌ DELETE ALL
leadRouter.delete("/:leadId", isAuthenticated, deleteLead);

leadRouter.patch("/:leadId/priority", isAuthenticated, markPriority);
leadRouter.patch("/:leadId/unpriority", isAuthenticated, unmarkPriority);
leadRouter.patch("/:leadId/status", isAuthenticated, updateLeadStatus);

export default leadRouter;
