import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload limit for base64 passport image uploads
  app.use(express.json({ limit: "10mb" }));

  // API route for real OCR via server-side Gemini 3.5-flash
  app.post("/api/ocr", async (req, res) => {
    try {
      const { image, mimeType } = req.body;
      if (!image) {
        return res.status(400).json({ error: "Missing image data" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ 
          error: "GEMINI_API_KEY is not configured on the server. Please check the Secrets panel." 
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Try multiple models in order of priority to handle high-demand 503 errors gracefully
      const modelsToTry = ["gemini-3.5-flash", "gemini-flash-latest"];
      let lastError: any = null;
      let responseText = "";

      for (const modelName of modelsToTry) {
        try {
          console.log(`Attempting passport OCR with model: ${modelName}`);
          const response = await ai.models.generateContent({
            model: modelName,
            contents: [
              {
                inlineData: {
                  mimeType: mimeType || "image/jpeg",
                  data: image,
                },
              },
              {
                text: "Extract information from this passport image. Return structured JSON matching the requested schema. Ensure dates are formatted as DD MM YYYY (separated by spaces, e.g. '15 08 1995'). Normalize gender to 'Male' or 'Female'. If any value is not clear, leave it empty. Ensure all fields are filled as best as possible.",
              }
            ],
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  family: { type: Type.STRING, description: "The surname or last name of the passport holder" },
                  given: { type: Type.STRING, description: "The given names or first name of the passport holder" },
                  dob: { type: Type.STRING, description: "The date of birth in DD MM YYYY format (e.g. '15 08 1995')" },
                  gender: { type: Type.STRING, description: "The gender of the holder, strictly either 'Male' or 'Female'" },
                  city: { type: Type.STRING, description: "The city/town of birth" },
                  country: { type: Type.STRING, description: "The country of birth" },
                  passNum: { type: Type.STRING, description: "The passport number" },
                  passCountry: { type: Type.STRING, description: "The country of issue or nationality" },
                  passExp: { type: Type.STRING, description: "The expiry date in DD MM YYYY format (e.g. '20 12 2030')" },
                },
                required: ["family", "given", "dob", "gender", "city", "country", "passNum", "passCountry", "passExp"],
              },
            }
          });

          if (response.text) {
            responseText = response.text.trim();
            console.log(`OCR successful using model: ${modelName}`);
            break; // Exit loop on success
          }
        } catch (err: any) {
          console.warn(`Model ${modelName} failed or was unavailable:`, err.message || err);
          lastError = err;
        }
      }

      if (!responseText) {
        throw lastError || new Error("All configured Gemini models failed to return a response.");
      }

      const parsed = JSON.parse(responseText);
      return res.json(parsed);
    } catch (err: any) {
      console.error("OCR Server Error:", err);
      return res.status(500).json({ error: err.message || "Failed to process passport image" });
    }
  });

  // Serve static assets in production, use Vite middleware in dev
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
