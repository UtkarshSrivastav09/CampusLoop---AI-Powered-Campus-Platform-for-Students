import express from "express";


import { createClaimRequest, createItem, getAllItems, getMyItems, getClaimRequests, updateClaimScore, getMyClaims, updateItem, deleteItem } from "../controllers/ItemControllers.js";
import { upload } from "../middlewares/multer.js";
import { isAuth } from "../middlewares/isAuth.js";
import { validate } from "../middlewares/validate.js";
import { createItemSchema, claimRequestSchema, claimScoreSchema } from "../validations/schemas.js";

const itemRouter = express.Router();

/* POST ITEM */
itemRouter.post("/add", isAuth, upload.single("image"), validate(createItemSchema), createItem);

itemRouter.get("/getAll", getAllItems);
itemRouter.get("/mine", isAuth, getMyItems);
itemRouter.put("/:id", isAuth, upload.single("image"), updateItem);
itemRouter.delete("/:id", isAuth, deleteItem);
itemRouter.post("/claim/:id", isAuth, upload.single("itemImage"), validate(claimRequestSchema), createClaimRequest);
itemRouter.get("/claimed-request", isAuth, getClaimRequests);
itemRouter.patch("/claim/:id/score", isAuth, validate(claimScoreSchema), updateClaimScore);
itemRouter.get("/claim/my", isAuth, getMyClaims);


export default itemRouter;
