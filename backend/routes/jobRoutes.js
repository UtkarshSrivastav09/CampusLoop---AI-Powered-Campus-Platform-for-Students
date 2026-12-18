import express from "express";
import { getJobs, createJob } from "../controllers/job.Controllers.js";
import { isAuth } from "../middlewares/isAuth.js";

const jobRouter = express.Router();

// Public: anyone can browse live jobs (auto-refreshed from APIs + admin posts)
jobRouter.get("/", getJobs);

// Signed-in posting of verified campus drives (admin-only if ADMIN_EMAILS is set in .env)
jobRouter.post("/", isAuth, createJob);

export default jobRouter;
