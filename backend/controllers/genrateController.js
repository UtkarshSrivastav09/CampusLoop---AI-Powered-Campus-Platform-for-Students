import { buildPrompt } from "../config/promptBuilder.js";
import Note from "../models/Notes.Models.js";
import UserModel from "../models/User.Models.js";
import { generateGeminiResponse } from "../services/gemini.services.js";

const NOTES_COST = 10;

export const generateNotes = async (req, res) => {
  let creditsDeducted = false;
  try {
    const {
      topic,
      classLevel,
      examType,
      revisionMode,
      includeDiagram,
      includeChart
    } = req.body;

    if (!topic) {
      return res.status(400).json({ message: "Topic is required" });
    }

    // ✅ Atomically deduct credits BEFORE the AI call. The $gte guard makes
    // concurrent requests safe: two requests cannot spend the same credits.
    const user = await UserModel.findOneAndUpdate(
      { _id: req.userId, credits: { $gte: NOTES_COST } },
      { $inc: { credits: -NOTES_COST } },
      { new: true }
    );

    if (!user) {
      const existing = await UserModel.findById(req.userId).select("credits");
      if (!existing) {
        return res.status(404).json({ message: "User not found" });
      }
      return res.status(403).json({
        message: "Not enough credits",
        credits: existing.credits
      });
    }
    creditsDeducted = true;

    // ✅ build AI prompt
    const prompt = buildPrompt({
      topic,
      classLevel,
      examType,
      revisionMode,
      includeDiagram,
      includeChart
    });

    // ✅ call Gemini
    const aiResponse = await generateGeminiResponse(prompt);

    // ✅ create note
    const notes = await Note.create({
      user: user._id,
      topic,
      classLevel,
      examType,
      revisionMode,
      includeDiagram,
      includeChart,
      content: aiResponse
    });

    const updatedUser = await UserModel.findByIdAndUpdate(
      user._id,
      {
        $push: { notes: notes._id },
        $set: { isCreditAvailable: user.credits > 0 },
      },
      { new: true }
    ).select("credits");

    return res.status(201).json({
      message: "Notes generated successfully",
      notes,
      remainingCredits: updatedUser?.credits ?? user.credits
    });

  } catch (error) {
    // Refund if we charged the user but generation failed.
    if (creditsDeducted) {
      await UserModel.findByIdAndUpdate(req.userId, {
        $inc: { credits: NOTES_COST },
        $set: { isCreditAvailable: true },
      }).catch((refundError) =>
        console.error("Credit refund failed:", refundError.message)
      );
    }
    console.error("Generate Notes Error:", error);
    return res.status(500).json({
      message: "Failed to generate notes"
    });
  }
};
