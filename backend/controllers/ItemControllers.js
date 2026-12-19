import Item from "../models/Item.js";
import User from "../models/User.Models.js";
import ClaimedModel from "../models/claimed.models.js";
import uploadOnCloudinary from "../config/cloudinary.js";
import { parsePagination, paginatedMeta } from "../utils/pagination.js";
import { getCache, setCache, invalidatePrefix } from "../config/redis.js";

export const createItem = async (req, res) => {
  try {
    console.log("[CREATE_ITEM] Request received");
    console.log("[CREATE_ITEM] req.file:", req.file ? { fieldname: req.file.fieldname, originalname: req.file.originalname, path: req.file.path, size: req.file.size } : "No file");
    
    const {
      title,
      description,
      category,
      type,
      location,
      date,
    } = req.body;

    if (!title || !description || !category || !type || !location || !date) {
      console.log("[CREATE_ITEM] Missing required fields");
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const images = [];
    if (req.file) {
      try {
        console.log("[CREATE_ITEM] Starting image upload...");
        const uploadedUrl = await uploadOnCloudinary(req.file.path);
        if (uploadedUrl) {
          images.push(uploadedUrl);
          console.log("[CREATE_ITEM] Image uploaded successfully:", uploadedUrl);
        }
      } catch (uploadError) {
        console.error("[CREATE_ITEM] Upload error:", uploadError.message);
        return res.status(400).json({ message: "Failed to upload image", error: uploadError.message });
      }
    }

    const item = await Item.create({
      title,
      description,
      category,
      type,
      location,
      date,
      images,
      postedBy: req.userId,
    });

    console.log("[CREATE_ITEM] Item created:", item._id);
    await invalidatePrefix("items:");

    res.status(201).json({
      message: "Item posted successfully",
      item,
    });
  } catch (error) {
    console.error("[CREATE_ITEM] Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const updateItem = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.userId

    const item = await Item.findById(id)
    if (!item) return res.status(404).json({ message: 'Item not found' })
    if (String(item.postedBy) !== String(userId)) return res.status(403).json({ message: 'Not allowed' })

    const { title, description, category, type, location, date } = req.body
    if (typeof title === 'string') item.title = title.trim()
    if (typeof description === 'string') item.description = description.trim()
    if (typeof category === 'string') item.category = category
    if (typeof type === 'string') item.type = type
    if (typeof location === 'string') item.location = location
    if (date) item.date = new Date(date)

    if (req.file) {
      try {
        const uploadedUrl = await uploadOnCloudinary(req.file.path);
        if (uploadedUrl) item.images.push(uploadedUrl);
      } catch (uploadError) {
        console.error("Upload error:", uploadError);
        return res.status(400).json({ message: "Failed to upload image" });
      }
    }

    await item.save()
    await invalidatePrefix("items:");
    return res.status(200).json({ message: 'Item updated', item })
  } catch (error) {
    console.error('Update item error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

export const deleteItem = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.userId

    const item = await Item.findById(id)
    if (!item) return res.status(404).json({ message: 'Item not found' })
    if (String(item.postedBy) !== String(userId)) return res.status(403).json({ message: 'Not allowed' })

    await Item.findByIdAndDelete(id)
    await invalidatePrefix("items:");

    return res.status(200).json({ message: 'Item deleted' })
  } catch (error) {
    console.error('Delete item error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

export const getAllItems = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};
    const { type, category, status, search } = req.query;
    if (type && type !== "all") filter.type = type;
    if (category && category !== "all") filter.category = category;
    if (status && status !== "all") filter.status = status;
    if (search?.trim()) {
      // Substring search (matches the old client-side behaviour) with the
      // user input escaped so it can never act as a regex pattern.
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rx = new RegExp(escaped, "i");
      filter.$or = [{ title: rx }, { description: rx }, { location: rx }];
    }

    const cacheKey = `items:${JSON.stringify({
      type: type || "",
      category: category || "",
      status: status || "",
      search: (search || "").trim().toLowerCase(),
      page,
      limit,
    })}`;

    const cached = await getCache(cacheKey);
    if (cached) {
      res.setHeader("X-Cache", "HIT");
      return res.status(200).json(cached);
    }

    const [items, total] = await Promise.all([
      Item.find(filter)
        .populate("postedBy", "name email phone ProfileImage")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Item.countDocuments(filter),
    ]);

    const payload = {
      success: true,
      count: items.length,
      ...paginatedMeta(total, page, limit),
      items,
    };

    await setCache(cacheKey, payload, 60);
    res.setHeader("X-Cache", "MISS");

    res.status(200).json(payload);
  } catch (error) {
    console.error("Get items error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch items",
    });
  }
};

export const getMyItems = async (req, res) => {
  try {
    const items = await Item.find({ postedBy: req.userId })
      .populate("postedBy", "name email phone ProfileImage")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    console.error("Get my items error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch your items" });
  }
};

export const createClaimRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { identifyingDetails, lostLocation, lostDate } = req.body;

    if (!identifyingDetails) {
      return res.status(400).json({
        message: "Identifying details are required",
      });
    }

    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    const itemImage = req.file?.path || "";

    const claim = await ClaimedModel.create({
      item: item._id,
      postedBy: item.postedBy,
      claimant: req.userId,
      identifyingDetails,
      lostLocation,
      lostDate: lostDate ? new Date(lostDate) : undefined,
      itemImage,
      status: "pending",
    });

    return res.status(201).json({
      message: "Claim submitted successfully",
      claim,
    });
  } catch (error) {
    console.error("Create claim error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getClaimRequests = async (req, res) => {
  try {
    const claims = await ClaimedModel.find({ postedBy: req.userId })
      .populate("item", "title category location date status images")
      .populate("claimant", "name email ProfileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    console.error("Get claim requests error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch claim requests",
    });
  }
};

export const updateClaimScore = async (req, res) => {
  try {
    const { id } = req.params;
    const { score, rejectReason } = req.body;

    if (score === undefined || score === null) {
      return res.status(400).json({ message: "Score is required" });
    }

    const parsedScore = Number(score);
    if (Number.isNaN(parsedScore) || parsedScore < 0 || parsedScore > 100) {
      return res
        .status(400)
        .json({ message: "Score must be between 0 and 100" });
    }

    const claim = await ClaimedModel.findById(id);
    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    if (String(claim.postedBy) !== String(req.userId)) {
      return res.status(403).json({ message: "Not allowed" });
    }

    claim.score = parsedScore;
    claim.status = parsedScore >= 60 ? "approved" : "rejected";
    if (claim.status === "rejected") {
      claim.rejectReason = (rejectReason || "").toString();
    } else {
      claim.rejectReason = "";
    }

    await claim.save();

    return res.status(200).json({
      message: "Score updated successfully",
      claim,
    });
  } catch (error) {
    console.error("Update claim score error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getMyClaims = async (req, res) => {
  try {
    const claims = await ClaimedModel.find({ claimant: req.userId })
      .populate("item", "title category location date status images")
      .populate("postedBy", "name email phone ProfileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    console.error("Get my claims error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch my claims",
    });
  }
};