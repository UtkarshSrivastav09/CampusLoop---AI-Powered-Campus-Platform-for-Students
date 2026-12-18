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
      { new: true, runValidators: true }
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