import { GoogleGenAI } from "@google/genai";
import { Router } from "express";
import { config } from "../../config/index.ts";

const chatRoute = Router();

const ai = new GoogleGenAI({ apiKey: config.geminiApi });

chatRoute.get("/", async(req, res) => {
  const interaction = await ai.interactions.create({
    model: "gemma-4-26b-a4b-it",
    input: "what is sky colors",
  });
  res.send({mssg : interaction.output_text})
});

export default chatRoute;
