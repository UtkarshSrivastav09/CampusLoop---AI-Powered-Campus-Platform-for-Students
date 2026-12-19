import UserModel from "../models/User.Models.js";
import Item from "../models/Item.js";
import JobModel from "../models/Job.Models.js";
import uploadOnCloudinary from "../config/cloudinary.js";

/**
 * Public counters for the Home page stats strip.
 * @route GET /api/user/stats
 * @access Public
 */
export const getPublicStats = async (req, res) => {
  try {
    const now = new Date();
    const [students, totalPosts, resolved, jobs] = await Promise.all([
      UserModel.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ status: { $in: ["claimed", "resolved"] } }),
      JobModel.countDocuments({
        $and: [
          { $or: [{ deadline: null }, { deadline: { $gt: now } }] },
          { $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] },
        ],
      }),
    ]);
    return res.status(200).json({ success: true, students, totalPosts, resolved, jobs });
  } catch (error) {
    console.error("Error fetching public stats:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch stats" });
  }
};

/**
 * Get current user profile
 * @route GET /api/user/profile
 * @access Private
 */
export const currentUser = async (req, res) => {
  try {
    const user = await UserModel.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "User fetched successfully",
      user
    });
  } catch (error) {
    console.error("Error fetching current user:", error);
    return res.status(500).json({ 
      success: false,
      message: "Server error while fetching user profile" 
    });
  }
};

/**
 * Update user profile (name, phone, profile image and cover image)
 * @route PUT /api/user/profile
 * @access Private
 */
export const updateProfile = async (req, res) => {
  try {
    const { name, phone, removeCoverImage } = req.body;
    const updateData = {};

    // Update name if provided
    if (name) {
      updateData.name = name.trim();
    }

    // Update phone if provided
    if (phone) {
      updateData.phone = phone.trim();
    }

    // Files arrive via upload.fields() as req.files[fieldName] = [file];
    // fall back to req.file for any legacy single-upload caller.
    const getFile = (field) => {
      if (Array.isArray(req.files?.[field])) return req.files[field][0];
      if (req.file?.fieldname === field) return req.file;
      return null;
    };

    const uploadOne = async (file) => {
      console.log("[UPDATE_PROFILE] File info:", { fieldname: file.fieldname, originalname: file.originalname, path: file.path, size: file.size });
      const cloudinaryResult = await uploadOnCloudinary(file.path);
      console.log("[UPDATE_PROFILE] Image uploaded successfully:", cloudinaryResult);
      return cloudinaryResult;
    };

    try {
      const profileFile = getFile("profileImage");
      if (profileFile) {
        updateData.ProfileImage = await uploadOne(profileFile);
      }

      const coverFile = getFile("coverImage");
      if (coverFile) {
        updateData.CoverImage = await uploadOne(coverFile);
      } else if (String(removeCoverImage) === "true") {
        updateData.CoverImage = "";
      }
    } catch (uploadError) {
      console.error("[UPDATE_PROFILE] Upload error:", uploadError.message);
      return res.status(400).json({
        success: false,
        message: "Failed to upload image to cloud storage",
        error: uploadError.message
      });
    }

    // Update user in database
    const user = await UserModel.findByIdAndUpdate(
      req.userId,
      updateData,
      { returnDocument: "after", runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: "User not found" 
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return res.status(500).json({ 
      success: false,
      message: "Server error while updating profile" 
    });
  }
};

/**
 * Update user's Help & Portfolio profile cards (theme, photoFrame, profession
 * headline, roles, summary, bio, skills, experience, education, up to 100
 * certifications, social links).
 * @route PUT /api/user/portfolio
 * @access Private
 */
export const updatePortfolio = async (req, res) => {
  try {
    const incoming = req.body?.portfolio ?? req.body ?? {};
    if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) {
      return res.status(400).json({ success: false, message: "Invalid portfolio payload" });
    }

    const sanitized = {
      cardTheme: String(incoming.cardTheme || "royal-plum").slice(0, 40),
      photoFrame: String(incoming.photoFrame || "royal-aurora").slice(0, 40),
      headline: String(incoming.headline || "").trim().slice(0, 140),
      roles: Array.isArray(incoming.roles)
        ? incoming.roles.map((r) => String(r).trim().slice(0, 60)).filter(Boolean).slice(0, 10)
        : [],
      department: String(incoming.department || "").trim().slice(0, 100),
      year: String(incoming.year || "").trim().slice(0, 40),
      campusLocation: String(incoming.campusLocation || "").trim().slice(0, 80),
      bio: String(incoming.bio || "").trim().slice(0, 800),
      summary: String(incoming.summary || "").trim().slice(0, 2000),
      github: String(incoming.github || "").trim().slice(0, 200),
      linkedin: String(incoming.linkedin || "").trim().slice(0, 200),
      website: String(incoming.website || "").trim().slice(0, 200),
      targetCertCount: Math.min(200, Math.max(1, Number(incoming.targetCertCount) || 39)),
      skills: Array.isArray(incoming.skills) ? incoming.skills.slice(0, 50) : [],
      experience: Array.isArray(incoming.experience) ? incoming.experience.slice(0, 30) : [],
      education: Array.isArray(incoming.education) ? incoming.education.slice(0, 20) : [],
      certifications: Array.isArray(incoming.certifications)
        ? incoming.certifications.slice(0, 100)
        : [],
    };

    const user = await UserModel.findByIdAndUpdate(
      req.userId,
      { $set: { portfolio: sanitized } },
      { returnDocument: "after", runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Portfolio cards updated",
      user,
    });
  } catch (error) {
    console.error("Error updating portfolio:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating portfolio",
    });
  }
};