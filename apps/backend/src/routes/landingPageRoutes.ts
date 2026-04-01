import { Router } from "express";
import {
  createLandingPage,
  getPublicLandingPage,
  listMyLandingPages,
  trackPrimaryCtaClick
} from "../controllers/landingPageController.js";
import { requireAuth } from "../middleware/auth.js";

export const landingPageRouter = Router();

landingPageRouter.get("/public/:slug", getPublicLandingPage);
landingPageRouter.post("/track-click", trackPrimaryCtaClick);
landingPageRouter.get("/mine", requireAuth, listMyLandingPages);
landingPageRouter.post("/generate", requireAuth, createLandingPage);
