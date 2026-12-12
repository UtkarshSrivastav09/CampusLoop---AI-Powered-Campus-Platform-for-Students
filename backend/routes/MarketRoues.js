import express from "express"
import { createMarketplaceItem, getAllMarketplaceItems, getMyMarketplaceItems, getMarketplaceItemById, deleteMarketplaceItem, updateMarketplaceItem } from "../controllers/MarketPlace.js"
import { isAuth } from "../middlewares/isAuth.js"
import { upload } from "../middlewares/multer.js"
import { validate } from "../middlewares/validate.js"
import { createMarketplaceItemSchema } from "../validations/schemas.js"

const router = express.Router()

// Get all marketplace items
router.get("/", getAllMarketplaceItems)

// My listings (must stay above /:id so "mine" is not treated as an id)
router.get("/mine", isAuth, getMyMarketplaceItems)

// Get single marketplace item
router.get("/:id", getMarketplaceItemById)

// Create marketplace item
router.post("/create", isAuth, upload.array("images", 5), validate(createMarketplaceItemSchema), createMarketplaceItem)

// Delete marketplace item
router.delete("/:id", isAuth, deleteMarketplaceItem)

// Update marketplace item
router.put("/:id", isAuth, upload.array("images", 5), updateMarketplaceItem)


export default router
