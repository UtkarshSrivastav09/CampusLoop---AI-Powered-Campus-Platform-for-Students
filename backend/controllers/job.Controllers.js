import JobModel from "../models/Job.Models.js";
import UserModel from "../models/User.Models.js";
import { getCache, setCache, invalidatePrefix } from "../config/redis.js";

const escapeRegExp = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isAdminPoster = async (userId) => {
  // ADMIN_EMAILS (comma-separated, in .env) restricts manual posting to trusted
  // accounts. When it's empty, any signed-in student can post a verified drive.
  const allowed = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (!allowed.length) return true;
  const user = await UserModel.findById(userId).select("email");
  return !!user && allowed.includes((user.email || "").toLowerCase());
};

/**
 * GET /api/jobs — public, live jobs only (deadline/expiry not passed).
 * Query: q, type, workplace, minLpa (e.g. 20), sort=newest|package, limit
 */
export const getJobs = async (req, res) => {
  try {
    const now = new Date();
    const filter = {
      $and: [
        { $or: [{ deadline: null }, { deadline: { $gt: now } }] },
        { $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] },
      ],
    };
    const { q, type, workplace, minLpa, sort, limit } = req.query;

    if (type && type !== "all") filter.type = type;
    if (workplace && workplace !== "all") filter.workplace = workplace;

    const min = Number(minLpa);
    if (Number.isFinite(min) && min > 0) filter.salaryMaxLpa = { $gte: min };

    if (q?.trim()) {
      const rx = new RegExp(escapeRegExp(q.trim()), "i");
      filter.$and.push({ $or: [{ title: rx }, { company: rx }, { location: rx }, { tags: rx }] });
    }

    const cap = Math.min(100, Math.max(1, Number(limit) || 60));
    const sortObj = sort === "package" ? { salaryMaxLpa: -1, postedAt: -1 } : { postedAt: -1, createdAt: -1 };
    const cacheKey = `jobs:${JSON.stringify({
      q: (q || "").trim().toLowerCase(),
      type: type || "all",
      workplace: workplace || "all",
      minLpa: Number.isFinite(min) ? min : 0,
      sort: sort || "newest",
      cap,
    })}`;

    const cached = await getCache(cacheKey);
    if (cached) {
      res.setHeader("X-Cache", "HIT");
      return res.status(200).json({ ...cached, serverTime: now });
    }

    const [jobs, total] = await Promise.all([
      JobModel.find(filter)
        .select("-externalId -expiresAt")
        .sort(sortObj)
        .limit(cap)
        .lean(),
      JobModel.countDocuments(filter),
    ]);

    const lastFetchedAt = jobs.reduce(
      (max, j) => (j.fetchedAt && (!max || j.fetchedAt > max) ? j.fetchedAt : max),
      null
    );

    const payload = { jobs, total, lastFetchedAt };
    await setCache(cacheKey, payload, 120);
    res.setHeader("X-Cache", "MISS");

    return res.status(200).json({
      ...payload,
      serverTime: now,
    });
  } catch (error) {
    console.error("Get Jobs Error:", error);
    return res.status(500).json({ message: "Failed to fetch jobs" });
  }
};

/**
 * POST /api/jobs — post a verified campus drive (signed-in; admin-only if ADMIN_EMAILS set).
 */
export const createJob = async (req, res) => {
  try {
    if (!(await isAdminPoster(req.userId))) {
      return res.status(403).json({
        message: "Only admins can post jobs. Add your email to ADMIN_EMAILS in backend/.env",
      });
    }

    const { title, company, location, type, workplace, packageLpa, packageMaxLpa, deadline, applyUrl, description, tags } = req.body || {};

    if (!String(title || "").trim() || !String(company || "").trim() || !String(applyUrl || "").trim()) {
      return res.status(400).json({ message: "Title, company and apply link are required" });
    }
    try {
      const u = new URL(String(applyUrl).trim());
      if (!/^https?:$/.test(u.protocol)) throw new Error("bad protocol");
    } catch {
      return res.status(400).json({ message: "Apply link must be a valid http(s) URL" });
    }

    let deadlineDate = null;
    if (deadline) {
      deadlineDate = new Date(deadline);
      if (Number.isNaN(deadlineDate.getTime()) || deadlineDate <= new Date()) {
        return res.status(400).json({ message: "Deadline must be a future date" });
      }
    }

    const minLpa = packageLpa === "" || packageLpa == null ? null : Number(packageLpa);
    const maxLpa = packageMaxLpa === "" || packageMaxLpa == null ? minLpa : Number(packageMaxLpa);

    const job = await JobModel.create({
      source: "admin",
      title: String(title).trim(),
      company: String(company).trim(),
      location: String(location || "").trim(),
      type: String(type || "Full-time").trim(),
      workplace: String(workplace || "").trim(),
      salaryMinLpa: Number.isFinite(minLpa) && minLpa > 0 ? minLpa : null,
      salaryMaxLpa: Number.isFinite(maxLpa) && maxLpa > 0 ? maxLpa : null,
      salaryCurrency: "INR",
      salaryText: "",
      description: String(description || "").trim(),
      applyUrl: String(applyUrl).trim(),
      tags: Array.isArray(tags)
        ? tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8)
        : String(tags || "").split(",").map((t) => t.trim()).filter(Boolean).slice(0, 8),
      deadline: deadlineDate,
      postedAt: new Date(),
      fetchedAt: new Date(),
      postedBy: req.userId,
    });

    await invalidatePrefix("jobs:");
    return res.status(201).json({ message: "Job posted successfully", job });
  } catch (error) {
    console.error("Create Job Error:", error);
    return res.status(500).json({ message: "Failed to post job" });
  }
};
