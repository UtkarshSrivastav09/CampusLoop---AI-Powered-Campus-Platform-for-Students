import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    // Source of the listing: "adzuna" | "remoteok" | "admin" (manually posted, verified)
    source: {
      type: String,
      enum: ["adzuna", "remoteok", "admin"],
      default: "admin",
      index: true,
    },
    // Id from the source API (absent for admin-posted jobs)
    externalId: { type: String },
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, default: "", trim: true },
    // "Full-time" | "Internship" | "Contract" | "Part-time"
    type: { type: String, default: "Full-time", trim: true },
    // "Onsite" | "Remote" | "Hybrid" (may be empty when the source doesn't say)
    workplace: { type: String, default: "", trim: true },
    // Salary normalized to LPA (₹ lakh / year) so filters like "20+ LPA" work
    // across INR and USD sources. Null = source did not disclose a salary.
    salaryMinLpa: { type: Number, default: null },
    salaryMaxLpa: { type: Number, default: null },
    salaryCurrency: { type: String, default: "INR" }, // currency of the original salary
    salaryText: { type: String, default: "" }, // original display text, e.g. "$120k–$150k"
    description: { type: String, default: "" },
    applyUrl: { type: String, required: true },
    tags: { type: [String], default: [] },
    // Real application deadline — only admin-posted jobs have one.
    // Jobs past their deadline are hidden automatically.
    deadline: { type: Date, default: null },
    // Hidden expiry used to purge stale API jobs (source gives no deadline).
    expiresAt: { type: Date, default: null, index: true },
    postedAt: { type: Date, default: Date.now },
    fetchedAt: { type: Date, default: Date.now },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

// One row per (source, externalId) so hourly re-fetches update instead of duplicating.
jobSchema.index({ source: 1, externalId: 1 }, { unique: true, sparse: true });
jobSchema.index({ postedAt: -1 });

const JobModel = mongoose.model("Job", jobSchema);
export default JobModel;
