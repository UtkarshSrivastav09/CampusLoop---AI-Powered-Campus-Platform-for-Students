import JobModel from "../models/Job.Models.js";
import { invalidatePrefix } from "../config/redis.js";
import { startJobSyncQueue } from "../queues/jobQueue.js";

/**
 * Auto-fetching of LIVE jobs/internships.
 *
 * Sources:
 *  - Adzuna (India jobs incl. salary) — needs ADZUNA_APP_ID / ADZUNA_APP_KEY in .env
 *    Free key: https://developer.adzuna.com  (create app -> copy App ID + App Key)
 *  - RemoteOK (remote tech jobs, USD salaries) — free public API, no key needed.
 *
 * Jobs are upserted into MongoDB and stale ones purged. The sync runs once
 * shortly after server start and then every JOB_SYNC_INTERVAL_HOURS (default 1h),
 * so the Jobs page always shows fresh, live listings without exposing API keys
 * to the browser.
 */

const stripHtml = (html = "") =>
  String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const titleCase = (s = "") =>
  String(s).toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

const fetchJson = async (url) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "CampusLoop-JobsSync/1.0" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
};

const toLpa = (value, currency) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (currency === "USD") return Math.round(((n * 83) / 100000) * 10) / 10; // approx ₹83/$
  return Math.round((n / 100000) * 10) / 10; // INR -> LPA
};

const isInternship = (title = "", tags = []) =>
  /intern/i.test(title) || tags.some((t) => /intern/i.test(String(t)));

/* ---------------- Adzuna (India) ---------------- */
const fetchAdzuna = async () => {
  const appId = process.env.ADZUNA_APP_ID?.trim();
  const appKey = process.env.ADZUNA_APP_KEY?.trim();
  if (!appId || !appKey) {
    console.log("[JobsSync] Adzuna skipped — ADZUNA_APP_ID/ADZUNA_APP_KEY not set in .env");
    return [];
  }
  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    what: "software developer",
    where: "india",
    salary_min: "1000000", // ₹10 LPA floor; page filter narrows to 20+ LPA
    results_per_page: "50",
    sort_by: "date",
    "content-type": "application/json",
  });
  const data = await fetchJson(`https://api.adzuna.com/v1/api/jobs/in/en/search/1?${params}`);
  const now = Date.now();
  return (data.results || []).map((r) => {
    const postedAt = r.created ? new Date(r.created) : new Date(now);
    const title = r.title || "Untitled role";
    return {
      source: "adzuna",
      externalId: String(r.id),
      title: stripHtml(title),
      company: r.company?.display_name || "Company",
      location: r.location?.display_name || "India",
      type: isInternship(title, [r.category?.label]) ? "Internship" : "Full-time",
      workplace: /remote|work from home/i.test(r.location?.display_name || "") ? "Remote" : "",
      salaryMinLpa: toLpa(r.salary_min, "INR"),
      salaryMaxLpa: toLpa(r.salary_max, "INR"),
      salaryCurrency: "INR",
      salaryText: "",
      description: stripHtml(r.description || "").slice(0, 500),
      applyUrl: r.redirect_url || "",
      tags: r.category?.label ? [r.category.label] : [],
      postedAt,
      expiresAt: new Date(postedAt.getTime() + 45 * 24 * 60 * 60 * 1000),
    };
  }).filter((j) => j.externalId && j.applyUrl);
};

/* ---------------- RemoteOK (remote tech, no key) ---------------- */
const fetchRemoteOk = async () => {
  const data = await fetchJson("https://remoteok.com/api");
  const now = Date.now();
  return (Array.isArray(data) ? data : [])
    .filter((j) => j && j.id && j.position)
    .slice(0, 40)
    .map((j) => {
      const postedAt = j.date ? new Date(j.date) : new Date(now);
      const tags = Array.isArray(j.tags) ? j.tags.slice(0, 6).map(String) : [];
      const applyUrl =
        j.apply_url || j.url || (j.slug ? `https://remoteok.com/remote-jobs/${j.slug}` : "");
      const minK = j.salary_min ? Math.round(j.salary_min / 1000) : null;
      const maxK = j.salary_max ? Math.round(j.salary_max / 1000) : null;
      return {
        source: "remoteok",
        externalId: String(j.id),
        title: j.position,
        company: j.company || "Company",
        location: j.location ? titleCase(j.location) : "Remote",
        type: isInternship(j.position, tags) ? "Internship" : "Full-time",
        workplace: "Remote",
        salaryMinLpa: toLpa(j.salary_min, "USD"),
        salaryMaxLpa: toLpa(j.salary_max, "USD"),
        salaryCurrency: "USD",
        salaryText: minK && maxK ? `$${minK}k–$${maxK}k / year` : "",
        description: stripHtml(j.description || "").slice(0, 500),
        applyUrl,
        tags,
        postedAt,
        expiresAt: new Date(postedAt.getTime() + 45 * 24 * 60 * 60 * 1000),
      };
    })
    .filter((j) => j.externalId && j.applyUrl);
};

/* ---------------- Sync cycle ---------------- */
export const refreshJobs = async () => {
  const results = await Promise.allSettled([fetchAdzuna(), fetchRemoteOk()]);
  const ops = [];
  results.forEach((r, i) => {
    if (r.status === "fulfilled") {
      r.value.forEach((job) => {
        ops.push({
          updateOne: {
            filter: { source: job.source, externalId: job.externalId },
            update: { $set: { ...job, fetchedAt: new Date() } },
            upsert: true,
          },
        });
      });
    } else {
      console.error(`[JobsSync] ${i === 0 ? "Adzuna" : "RemoteOK"} fetch failed:`, r.reason?.message || r.reason);
    }
  });

  if (ops.length) await JobModel.bulkWrite(ops, { ordered: false });
  const purged = await JobModel.deleteMany({ expiresAt: { $lt: new Date() } });
  await invalidatePrefix("jobs:");
  console.log(`[JobsSync] upserted ${ops.length} jobs, purged ${purged.deletedCount} expired`);
  return { upserted: ops.length, purged: purged.deletedCount };
};

/** Start the auto-refresh queue loop. Safe to call silently — failures are logged, never crash the server. */
export const startJobSync = () => {
  const hours = Math.max(0.25, Number(process.env.JOB_SYNC_INTERVAL_HOURS) || 1);
  const firstTimer = setTimeout(() => {
    startJobSyncQueue(refreshJobs, hours * 60 * 60 * 1000);
  }, 8000);
  firstTimer.unref?.();
  console.log(`[JobsSync] auto-refresh scheduled every ${hours}h`);
};
