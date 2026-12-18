import { buildPrompt } from "../config/promptBuilder.js";
import Note from "../models/Notes.Models.js";
import UserModel from "../models/User.Models.js";
import { generateGroqJson } from "../services/groq.services.js";

// Free for all signed-in users — no cost, no limits (beyond API rate limiting).
export const generateNotes = async (req, res) => {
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

    const user = await UserModel.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // ✅ build AI prompt
    const prompt = buildPrompt({
      topic,
      classLevel,
      examType,
      revisionMode,
      includeDiagram,
      includeChart
    });

    // ✅ call Groq
    const aiResponse = await generateGroqJson(prompt);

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

    await UserModel.findByIdAndUpdate(user._id, {
      $push: { notes: notes._id },
    });

    return res.status(201).json({
      message: "Notes generated successfully",
      notes,
    });

  } catch (error) {
    console.error("Generate Notes Error:", error);
    const status = error?.status || 500;
    return res.status(status).json({
      message: error?.status ? error.message : "Failed to generate notes",
    });
  }
};
