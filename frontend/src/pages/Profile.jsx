import React, { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import {
  Edit, Mail, Phone, User, Camera, Trash2, BadgeCheck, Coins,
  Tag, MapPin, Briefcase, History, ArrowUpRight, Sparkles, Check, X, Loader2, ImagePlus,
} from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import {
  updateProfile,
  deleteProfileImage,
  fetchMarketplaceItems,
  fetchItems,
} from "../servers/api"
import { useTheme } from "../context/ThemeContext"
import { LogoMark } from "../components/Logo"

const Profile = () => {
  const { isDark } = useTheme()
  const { userData } = useSelector((state) => state.user)
  const { items: marketplaceItems } = useSelector((state) => state.marketplace)
  const { itemData } = useSelector((state) => state.item)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [profileFile, setProfileFile] = useState(null)
  const [coverFile, setCoverFile] = useState(null)
  const [removeCover, setRemoveCover] = useState(false)
  const fileInputRef = useRef(null)
  const coverInputRef = useRef(null)

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    profileImage: "",
    coverImage: "",
  })

  /* ---------- THEME ---------- */
  const pageBg = isDark
    ? "bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 text-white"
    : "bg-gradient-to-br from-white via-blue-50 to-white text-slate-900"

  const cardBg = isDark
    ? "bg-white/5 border-blue-500/20 backdrop-blur-xl"
    : "bg-white border-slate-200 shadow-xl shadow-blue-950/5"

  const labelText = isDark ? "text-blue-300/60" : "text-slate-500"
  const valueText = isDark ? "text-blue-100" : "text-slate-800"
  const inputBg = isDark
    ? "bg-slate-900/60 border-blue-500/25 text-blue-100 focus:border-blue-400"
    : "bg-white border-slate-300 text-slate-900 focus:border-blue-500"

  const credits = userData?.credits ?? 0
  const sellCount =
    marketplaceItems?.filter((m) => m.seller?._id === userData?._id).length || 0
  const postCount =
    itemData?.filter((it) => it.postedBy?._id === userData?._id).length || 0

  const completeness = [
    formData.name,
    formData.email,
    formData.phone,
    formData.profileImage,
    formData.coverImage,
  ].filter(Boolean).length * 20

  const resetForm = () => {
    if (!userData) return
    setFormData({
      name: userData?.name || "",
      email: userData?.email || "",
      phone: userData?.phone || "",
      profileImage: userData?.ProfileImage || "",
      coverImage: userData?.CoverImage || userData?.coverImage || "",
    })
    setProfileFile(null)
    setCoverFile(null)
    setRemoveCover(false)
  }

  /* LOAD USER */
  useEffect(() => {
    if (userData) {
      resetForm()
      if (!marketplaceItems || marketplaceItems.length === 0)
        fetchMarketplaceItems(dispatch, { category: "all" })
      if (!itemData || itemData.length === 0) fetchItems(dispatch)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userData])

  /* revoke blob preview URL on unmount */
  useEffect(() => {
    return () => {
      if (formData.profileImage?.startsWith("blob:"))
        URL.revokeObjectURL(formData.profileImage)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((p) => ({ ...p, [name]: value }))
  }

  const handleCancel = () => {
    resetForm()
    setIsEditing(false)
  }

  const validateImage = (file) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Select image file")
      return false
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image size must be less than 10MB")
      return false
    }
    return true
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file || !validateImage(file)) return

    setProfileFile(file)
    try {
      const objectUrl = URL.createObjectURL(file)
      setFormData((p) => ({ ...p, profileImage: objectUrl }))
    } catch (error) {
      console.error("Error creating preview:", error)
      toast.error("Failed to create image preview")
    }
  }

  const handleCoverFileChange = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file || !validateImage(file)) return

    setCoverFile(file)
    setRemoveCover(false)
    try {
      const objectUrl = URL.createObjectURL(file)
      setFormData((p) => ({ ...p, coverImage: objectUrl }))
    } catch (error) {
      console.error("Error creating cover preview:", error)
      toast.error("Failed to create image preview")
    }
  }

  const handleRemoveCover = () => {
    if (coverFile) {
      // only a not-yet-saved pick — go back to the saved cover
      setCoverFile(null)
      setFormData((p) => ({ ...p, coverImage: userData?.CoverImage || userData?.coverImage || "" }))
      return
    }
    // saved cover — clear it on Save
    setRemoveCover(true)
    setFormData((p) => ({ ...p, coverImage: "" }))
    toast.success("Cover will be removed on save")
  }

  const handleSave = async () => {
    setIsSaving(true)

    let payload
    if (profileFile || coverFile || removeCover) {
      payload = new FormData()
      payload.append("name", formData.name)
      payload.append("phone", formData.phone)
      if (profileFile) payload.append("profileImage", profileFile)
      if (coverFile) payload.append("coverImage", coverFile)
      if (removeCover && !coverFile) payload.append("removeCoverImage", "true")
    } else {
      payload = { name: formData.name, phone: formData.phone }
    }

    const res = await updateProfile(dispatch, payload)

    if (res?.error) toast.error(res.message)
    else {
      toast.success("Profile updated")
      setIsEditing(false)
      setProfileFile(null)
      setCoverFile(null)
      setRemoveCover(false)
    }

    setIsSaving(false)
  }

  const quickCards = [
    {
      title: "My Sell Items",
      sub: "Open your listings",
      count: sellCount,
      icon: Tag,
      tint: "bg-violet-500/15 text-violet-500",
      to: "/all-sell-items",
    },
    {
      title: "Lost & Found",
      sub: "Your posts",
      count: postCount,
      icon: MapPin,
      tint: "bg-emerald-500/15 text-emerald-500",
      to: "/all-lost-found-items",
    },
    {
      title: "AI Interview",
      sub: "Practice with voice AI",
      count: "AI",
      icon: Briefcase,
      tint: "bg-blue-500/15 text-blue-500",
      to: "/ai-interview/start",
    },
    {
      title: "Credits",
      sub: "AI notes & interviews",
      count: credits,
      icon: Coins,
      tint: "bg-amber-500/15 text-amber-500",
      to: "/pricing",
    },
  ]

  return (
    <div className={`min-h-screen p-4 sm:p-6 ${pageBg}`}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="mx-auto max-w-3xl"
      >
        {/* ── BANNER CARD ─────────────────────────────────────────── */}
        <div className={`overflow-hidden rounded-3xl border ${cardBg}`}>
          <div
            className={`relative h-36 overflow-hidden bg-linear-to-br from-blue-600 via-indigo-600 to-violet-600 sm:h-44 ${isEditing ? "cursor-pointer" : ""}`}
            onClick={() => isEditing && coverInputRef.current?.click()}
            title={isEditing ? "Click to change cover photo" : undefined}
          >
            {formData.coverImage ? (
              <>
                <img
                  src={formData.coverImage}
                  alt="cover"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-r from-slate-950/45 via-transparent to-slate-950/25" />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-slate-950/35 to-transparent" />
              </>
            ) : (
              <>
                <div className="pointer-events-none absolute -top-16 -left-10 h-48 w-48 rounded-full bg-cyan-400/30 blur-2xl" />
                <div className="pointer-events-none absolute top-6 right-24 h-10 w-10 rounded-full border-2 border-white/25" />
                <div className="pointer-events-none absolute -right-4 -bottom-10 opacity-15">
                  <LogoMark size={170} />
                </div>
              </>
            )}

            {isEditing && (
              <div className="absolute right-4 bottom-4 z-10 flex gap-2">
                {formData.coverImage && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => { e.stopPropagation(); handleRemoveCover(); }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/55 px-3.5 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur transition hover:bg-red-600/80"
                  >
                    <Trash2 size={14} /> Remove cover
                  </motion.button>
                )}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => { e.stopPropagation(); coverInputRef.current?.click(); }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 shadow-lg transition hover:bg-blue-50"
                >
                  <ImagePlus size={14} /> {formData.coverImage ? "Change cover" : "Add cover photo"}
                </motion.button>
              </div>
            )}

            {isEditing && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition hover:opacity-100">
                <span className="rounded-full bg-slate-950/50 px-4 py-2 text-sm font-semibold text-white backdrop-blur">
                  Change cover photo
                </span>
              </div>
            )}

            {/* actions */}
            <div className="absolute top-4 right-4 z-10 flex gap-2">
              {!isEditing ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-lg transition hover:bg-blue-50"
                >
                  <Edit size={15} /> Edit profile
                </motion.button>
              ) : (
                <>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleCancel}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25"
                  >
                    <X size={15} /> Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSave}
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-lg transition hover:bg-blue-50 disabled:opacity-70"
                  >
                    {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                    {isSaving ? "Saving…" : "Save"}
                  </motion.button>
                </>
              )}
            </div>
          </div>

          {/* avatar + identity */}
          <div className="px-5 pb-6 sm:px-8">
            <div className="-mt-14 flex flex-col gap-4 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
              <div className="relative w-fit">
                <div
                  className={`group relative rounded-full bg-linear-to-br from-cyan-400 via-blue-500 to-violet-500 p-1 shadow-xl shadow-blue-600/30 ${isEditing ? "cursor-pointer" : ""}`}
                  onClick={() => isEditing && fileInputRef.current?.click()}
                >
                  {formData.profileImage ? (
                    <img loading="lazy" decoding="async"
                      src={formData.profileImage}
                      alt="profile"
                      className="h-28 w-28 rounded-full border-4 border-white object-cover dark:border-slate-950 sm:h-32 sm:w-32"
                    />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-linear-to-br from-blue-500 to-indigo-600 text-4xl font-bold text-white dark:border-slate-950 sm:h-32 sm:w-32">
                      {(formData.name || "U")[0]?.toUpperCase()}
                    </div>
                  )}

                  {isEditing && (
                    <>
                      <div className="absolute inset-1 flex items-center justify-center gap-1 rounded-full bg-slate-950/50 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">
                        <Camera size={16} /> Change
                      </div>
                      <span className="absolute right-1 bottom-1 flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white ring-2 ring-white dark:ring-slate-950">
                        <Camera size={15} />
                      </span>
                    </>
                  )}
                </div>
                <span
                  title="Online"
                  className="absolute right-2 bottom-2 h-4 w-4 rounded-full bg-emerald-400 ring-4 ring-white dark:ring-slate-900"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/12 px-3 py-1.5 text-xs font-semibold text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
                  <BadgeCheck size={14} /> CampusLoop Member
                </span>
                <button
                  onClick={() => navigate("/pricing")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-600 transition hover:bg-amber-500/25 dark:text-amber-300"
                >
                  <Coins size={14} /> {credits} credits
                </button>
              </div>
            </div>

            <div className="mt-4">
              <h1 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
                <span className="truncate">{formData.name || "Student"}</span>
                <BadgeCheck size={20} className="shrink-0 text-blue-500" />
              </h1>
              <p className={`mt-1 flex items-center gap-1.5 text-sm ${labelText}`}>
                <Mail size={14} className="shrink-0" />
                <span className="truncate">{formData.email || "—"}</span>
              </p>
            </div>

            {isEditing && formData.profileImage && (
              <button
                onClick={async () => {
                  if (profileFile) {
                    setProfileFile(null)
                    setFormData((p) => ({ ...p, profileImage: userData?.ProfileImage || "" }))
                    return
                  }
                  const url = formData.profileImage || ""
                  if (url.startsWith("http")) {
                    const res = await deleteProfileImage(url)
                    if (res?.error) toast.error(res.message)
                    else toast.success("Image removed")
                  }
                  setFormData((p) => ({ ...p, profileImage: "" }))
                }}
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-red-500 transition hover:text-red-400"
              >
                <Trash2 size={13} /> Remove photo
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverFileChange}
              className="hidden"
            />

            {/* completeness */}
            <div className={`mt-6 rounded-2xl border p-4 ${isDark ? "border-blue-500/20 bg-slate-900/40" : "border-slate-200 bg-slate-50"}`}>
              <div className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Sparkles size={15} className="text-violet-500" /> Profile strength
                </span>
                <span className="font-bold text-blue-500">{completeness}%</span>
              </div>
              <div className={`mt-2.5 h-2.5 overflow-hidden rounded-full ${isDark ? "bg-white/10" : "bg-slate-200"}`}>
                <motion.div
                  animate={{ width: `${completeness}%` }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  className="h-full rounded-full bg-linear-to-r from-cyan-400 via-blue-500 to-violet-500"
                />
              </div>
              <p className={`mt-2 text-xs ${labelText}`}>
                {completeness === 100
                  ? "Your profile is complete — you look great on CampusLoop."
                  : "Add your phone, a photo and a cover so classmates can recognise and reach you faster. Tap Edit, then tap the cover to add one."}
              </p>
            </div>
          </div>
        </div>

        {/* ── DETAILS ─────────────────────────────────────────────── */}
        <div className={`mt-5 space-y-5 rounded-3xl border p-5 sm:p-6 ${cardBg}`}>
          <FieldRow
            icon={<User className="h-4.5 w-4.5" />}
            label="Full name"
            value={formData.name}
            name="name"
            isEditing={isEditing}
            onChange={handleChange}
            labelText={labelText}
            valueText={valueText}
            inputBg={inputBg}
          />
          <FieldRow
            icon={<Mail className="h-4.5 w-4.5" />}
            label="Email"
            hint="Used to sign in — can't be changed"
            value={formData.email}
            labelText={labelText}
            valueText={valueText}
          />
          <FieldRow
            icon={<Phone className="h-4.5 w-4.5" />}
            label="Phone"
            value={formData.phone}
            name="phone"
            isEditing={isEditing}
            onChange={handleChange}
            labelText={labelText}
            valueText={valueText}
            inputBg={inputBg}
            inputMode="tel"
            placeholder="e.g. 98765 43210"
          />
        </div>

        {/* ── QUICK CARDS ─────────────────────────────────────────── */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {quickCards.map((c, i) => {
            const Icon = c.icon
            return (
              <motion.button
                key={c.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + i * 0.06 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate(c.to)}
                className={`group relative overflow-hidden rounded-2xl border p-4 text-left ${cardBg}`}
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-110 group-hover:-rotate-3 ${c.tint}`}>
                  <Icon size={19} />
                </span>
                <span className="mt-3 block text-2xl font-extrabold">{c.count}</span>
                <span className={`block text-sm font-semibold ${valueText}`}>{c.title}</span>
                <span className={`block text-xs ${labelText}`}>{c.sub}</span>
                <ArrowUpRight
                  size={16}
                  className="absolute top-4 right-4 text-blue-500 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                />
              </motion.button>
            )
          })}
        </div>

        <button
          onClick={() => navigate("/ai-interview/history")}
          className="group mt-4 flex w-full items-center gap-3 rounded-2xl border border-dashed border-blue-500/40 bg-blue-500/5 px-5 py-4 text-left transition hover:bg-blue-500/10"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-500 transition-transform group-hover:scale-110">
            <History size={19} />
          </span>
          <span className="flex-1">
            <span className="block text-sm font-semibold">Interview History</span>
            <span className={`block text-xs ${labelText}`}>See scores & feedback from your past AI mock interviews</span>
          </span>
          <ArrowUpRight size={17} className="text-blue-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>

        {/* brand strip */}
        <div className={`mt-5 flex items-center justify-center gap-2.5 py-2 text-xs ${labelText}`}>
          <LogoMark size={22} />
          <span className="font-semibold tracking-wide">CampusLoop</span>
          <span aria-hidden="true">·</span>
          <span>Learn · Trade · Connect</span>
        </div>
      </motion.div>
    </div>
  )
}

export default Profile

/* FIELD */
const FieldRow = ({
  icon,
  label,
  hint,
  value,
  name,
  isEditing,
  onChange,
  labelText,
  valueText,
  inputBg,
  inputMode,
  placeholder,
}) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/12 text-blue-500 dark:bg-blue-500/15">
      {icon}
    </div>
    <div className="min-w-0 flex-1">
      <p className={`text-xs font-medium tracking-wide ${labelText}`}>{label}</p>
      {isEditing && name ? (
        <input
          name={name}
          value={value}
          onChange={onChange}
          inputMode={inputMode}
          placeholder={placeholder}
          className={`mt-1 w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:ring-4 focus:ring-blue-500/15 ${inputBg}`}
        />
      ) : (
        <p className={`mt-0.5 truncate text-sm font-medium ${valueText}`}>{value || "Not added yet"}</p>
      )}
      {hint && <p className={`mt-1 text-[11px] ${labelText}`}>{hint}</p>}
    </div>
  </div>
)
