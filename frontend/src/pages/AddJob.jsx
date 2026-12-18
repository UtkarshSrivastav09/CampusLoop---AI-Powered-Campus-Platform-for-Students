import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Briefcase, MapPin, IndianRupee, CalendarClock, Link2, Building2, Loader2, ArrowLeft } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { createJob } from "../servers/api";

const inputCls = (isDark) =>
  `w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:border-[#EC4899] focus:ring-4 focus:ring-[#EC4899]/15 ${
    isDark ? "border-[#EC4899]/25 bg-[#190730]/70 text-purple-100 placeholder:text-slate-500" : "border-fuchsia-200 bg-white text-[#240B47] placeholder:text-purple-300"
  }`;
const labelCls = (isDark) => `mb-1.5 block text-sm font-semibold ${isDark ? "text-purple-100" : "text-[#3B0764]"}`;

const AddJob = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "", company: "", location: "", type: "Full-time", workplace: "Onsite",
    packageLpa: "", packageMaxLpa: "", deadline: "", applyUrl: "", description: "", tags: "",
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.company.trim() || !form.applyUrl.trim()) {
      toast.error("Job title, company and apply link are required");
      return;
    }
    setSaving(true);
    const res = await createJob({
      title: form.title.trim(),
      company: form.company.trim(),
      location: form.location.trim(),
      type: form.type,
      workplace: form.workplace,
      packageLpa: form.packageLpa === "" ? "" : Number(form.packageLpa),
      packageMaxLpa: form.packageMaxLpa === "" ? "" : Number(form.packageMaxLpa),
      deadline: form.deadline || "",
      applyUrl: form.applyUrl.trim(),
      description: form.description.trim(),
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    });
    setSaving(false);
    if (res?.error) {
      toast.error(res.message || "Failed to post job");
      return;
    }
    toast.success("Job posted! It's live on the Jobs page 🎉");
    navigate("/jobs");
  };

  const card = isDark ? "border-[#EC4899]/20 bg-white/5" : "border-fuchsia-200 bg-white shadow-sm";
  const muted = isDark ? "text-purple-200/80" : "text-slate-500";

  return (
    <div className={`min-h-screen ${isDark ? "bg-gradient-to-br from-[#0E021D] via-[#190730] to-[#0E021D]" : "bg-gradient-to-br from-white via-[#FAF5FF] to-white"}`}>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <Link to="/jobs" className={`mb-5 inline-flex items-center gap-1.5 text-sm font-medium ${isDark ? "text-pink-300 hover:text-purple-200" : "text-[#9333EA] hover:text-[#BE185D]"}`}>
          <ArrowLeft size={16} /> Back to Jobs
        </Link>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className={`rounded-3xl border p-6 sm:p-8 ${card}`}>
          <div className="mb-6 flex items-center gap-3.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-[#9333EA] to-[#EC4899] text-white shadow-lg shadow-[#EC4899]/30">
              <Briefcase size={22} />
            </span>
            <div>
              <h1 className={`text-2xl font-bold ${isDark ? "text-white" : "text-[#190730]"}`}>Post a verified job</h1>
              <p className={`text-sm ${muted}`}>Campus drives &amp; openings appear instantly on the Jobs page.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls(isDark)} htmlFor="job-title">Job title *</label>
                <input id="job-title" value={form.title} onChange={set("title")} placeholder="e.g. Software Engineer" className={inputCls(isDark)} />
              </div>
              <div>
                <label className={labelCls(isDark)} htmlFor="job-company"><Building2 size={14} className="mr-1 inline" />Company *</label>
                <input id="job-company" value={form.company} onChange={set("company")} placeholder="e.g. TCS / Zoho / Startup" className={inputCls(isDark)} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls(isDark)} htmlFor="job-location"><MapPin size={14} className="mr-1 inline" />Location</label>
                <input id="job-location" value={form.location} onChange={set("location")} placeholder="e.g. Bengaluru" className={inputCls(isDark)} />
              </div>
              <div>
                <label className={labelCls(isDark)} htmlFor="job-type">Type</label>
                <select id="job-type" value={form.type} onChange={set("type")} className={inputCls(isDark)}>
                  <option>Full-time</option><option>Internship</option><option>Contract</option><option>Part-time</option>
                </select>
              </div>
              <div>
                <label className={labelCls(isDark)} htmlFor="job-workplace">Workplace</label>
                <select id="job-workplace" value={form.workplace} onChange={set("workplace")} className={inputCls(isDark)}>
                  <option>Onsite</option><option>Remote</option><option>Hybrid</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls(isDark)} htmlFor="job-pkg"><IndianRupee size={14} className="mr-1 inline" />Package (LPA)</label>
                <input id="job-pkg" type="number" min="0" step="0.1" value={form.packageLpa} onChange={set("packageLpa")} placeholder="e.g. 20" className={inputCls(isDark)} />
              </div>
              <div>
                <label className={labelCls(isDark)} htmlFor="job-pkgmax">Max package (optional)</label>
                <input id="job-pkgmax" type="number" min="0" step="0.1" value={form.packageMaxLpa} onChange={set("packageMaxLpa")} placeholder="e.g. 24" className={inputCls(isDark)} />
              </div>
              <div>
                <label className={labelCls(isDark)} htmlFor="job-deadline"><CalendarClock size={14} className="mr-1 inline" />Deadline</label>
                <input id="job-deadline" type="date" value={form.deadline} onChange={set("deadline")} className={inputCls(isDark)} />
              </div>
            </div>

            <div>
              <label className={labelCls(isDark)} htmlFor="job-apply"><Link2 size={14} className="mr-1 inline" />Apply link *</label>
              <input id="job-apply" type="url" value={form.applyUrl} onChange={set("applyUrl")} placeholder="https://company.com/careers/apply/…" className={inputCls(isDark)} />
              <p className={`mt-1.5 text-xs ${muted}`}>Students are sent to this official link. After the deadline the job hides itself automatically.</p>
            </div>

            <div>
              <label className={labelCls(isDark)} htmlFor="job-desc">Description</label>
              <textarea id="job-desc" rows={4} value={form.description} onChange={set("description")} placeholder="Role details, skills, eligibility, hiring rounds…" className={`${inputCls(isDark)} resize-y`} />
            </div>

            <div>
              <label className={labelCls(isDark)} htmlFor="job-tags">Tags (comma separated)</label>
              <input id="job-tags" value={form.tags} onChange={set("tags")} placeholder="React, Node.js, 2026 batch" className={inputCls(isDark)} />
            </div>

            <button
              type="submit" disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#9333EA] to-[#EC4899] py-3 font-semibold text-white shadow-lg shadow-[#EC4899]/25 transition hover:scale-[1.01] disabled:opacity-60"
            >
              {saving ? <Loader2 size={18} className="animate-spin" /> : <Briefcase size={18} />}
              {saving ? "Posting…" : "Publish job — go live instantly"}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default AddJob;
