
// const getGeminiClient = async () => {
//   if (!process.env.GEMINI_API_KEY) {
//     throw new Error("GEMINI_API_KEY is missing in .env file");
//   }

//   const { GoogleGenAI } = await import("@google/genai");

//   return new GoogleGenAI({
//     apiKey: process.env.GEMINI_API_KEY
//   });
// };

// const analyzeImage = async (req, res) => {
//   try {
//     // Check uploaded image
//     if (!req.file || !req.file.buffer) {
//       return res.status(400).json({
//         success: false,
//         message: "Please upload a furniture image."
//       });
//     }

//     // Check image format
//     const allowedTypes = [
//       "image/jpeg",
//       "image/png",
//       "image/webp"
//     ];

//     if (!allowedTypes.includes(req.file.mimetype)) {
//       return res.status(400).json({
//         success: false,
//         message: "Only JPG, PNG and WEBP images are allowed."
//       });
//     }

//     // Connect to Gemini
//     const ai = await getGeminiClient();

//     const model =
//       process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

//     const description =
//       req.body.description || "No additional description.";

//     // Prompt for furniture analysis
//     const prompt = `
// You are FixNear AI Repair Assistant.

// Your job is to help users repair furniture.

// IMPORTANT:
// Only answer questions related to furniture repair.
// If the image does not contain furniture, politely
// explain that you only support furniture repair.

// Analyze the uploaded image and provide:

// 1. Furniture Identified
// 2. Damage Detected
// 3. Possible Causes
// 4. Step-by-Step Repair Instructions
// 5. Required Tools and Materials
// 6. Difficulty Level (Easy, Medium or Hard)
// 7. Approximate Repair Cost in Indian Rupees (INR)
// 8. Safety Precautions

// Give simple, practical and understandable answers.

// If the damage cannot be identified clearly,
// mention that it is uncertain instead of guessing.

// User Description: ${description}
// `;

//     // Send image and prompt to Gemini
//     const response = await ai.models.generateContent({
//       model: model,
//       contents: [
//         {
//           inlineData: {
//             mimeType: req.file.mimetype,
//             data: req.file.buffer.toString("base64")
//           }
//         },
//         {
//           text: prompt
//         }
//       ]
//     });

//     const aiSuggestions = response.text;

//     if (!aiSuggestions) {
//       throw new Error("Gemini returned an empty response.");
//     }

//     // Send result to frontend
//     return res.status(200).json({
//       success: true,
//       data: {
//         aiSuggestions: aiSuggestions
//       }
//     });

//   } catch (error) {
//     console.error("Gemini Image Analysis Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: error.message || "Image analysis failed."
//     });
//   }
// };

// module.exports = {
//   analyzeImage
// };
const fs = require("fs");

const getGeminiClient = async () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in .env file");
  }

  const { GoogleGenAI } = await import("@google/genai");

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });
};

/**
 * Reusable helper that supports both Multer memoryStorage (file.buffer)
 * and diskStorage (file.path).
 */
const validateAndAnalyzeImage = async (file, description = "", selectedCategory = "") => {
  if (!file) {
    return {
      isValid: false,
      detectedCategory: "Unrelated",
      reason: "Please upload an image of the Furniture or Plumbing issue.",
      aiSuggestions: "",
    };
  }

  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.mimetype)) {
    return {
      isValid: false,
      detectedCategory: "Unrelated",
      reason: "Only JPG, PNG, and WEBP images are allowed.",
      aiSuggestions: "",
    };
  }

  // Read base64 from memory buffer or disk file
  let base64Data = "";
  if (file.buffer) {
    base64Data = file.buffer.toString("base64");
  } else if (file.path && fs.existsSync(file.path)) {
    base64Data = fs.readFileSync(file.path).toString("base64");
  } else {
    throw new Error("Uploaded image file could not be read.");
  }

  const ai = await getGeminiClient();
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  const prompt = `
You are FixNear AI Repair Assistant.
FixNear ONLY supports two repair categories: "Furniture" and "Plumbing".

Examine the uploaded image carefully and return ONLY valid JSON with this exact structure:
{
  "isValid": true or false,
  "detectedCategory": "Furniture" or "Plumbing" or "Unrelated",
  "reason": "One short sentence explaining what is shown in the image and why it is accepted or rejected.",
  "aiSuggestions": "Detailed numbered repair guidance, or empty string if isValid is false."
}

Strict validation rules:
1. Set "isValid": true ONLY if the image clearly shows:
   - Furniture (wooden/metal chairs, tables, beds, doors, wardrobes, cabinets, shelves, sofas, wooden joints) OR
   - Plumbing (pipes, taps, faucets, sinks, washbasins, drains, valves, toilets, water leaks, plumbing fittings).
2. Set "isValid": false and "detectedCategory": "Unrelated" for EVERYTHING else (people/selfies, electronics/phones/laptops, cars/bikes, animals, scenery, food, blank/solid color images, memes, documents, screenshots).
3. When "isValid" is true, fill "aiSuggestions" with simple, practical points covering:
   1. Item Identified
   2. Damage / Issue Detected
   3. Possible Causes
   4. Step-by-Step Repair Instructions
   5. Required Tools and Materials
   6. Difficulty Level (Easy, Medium or Hard)
   7. Approximate Repair Cost in Indian Rupees (INR)
   8. Safety Precautions
   If damage is unclear, mention that it is uncertain instead of guessing.

Selected Category by User: ${selectedCategory || "Not specified"}
User Description: ${description || "No additional description."}
`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        inlineData: {
          mimeType: file.mimetype === "image/jpg" ? "image/jpeg" : file.mimetype,
          data: base64Data,
        },
      },
      { text: prompt },
    ],
    config: {
      responseMimeType: "application/json",
    },
  });

  const rawText = (response.text || "").trim();
  if (!rawText) {
    throw new Error("Gemini returned an empty response.");
  }

  // Safely parse JSON even if wrapped in ```json fences
  const cleanedJson = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  const parsed = JSON.parse(cleanedJson);

  return {
    isValid: Boolean(parsed.isValid),
    detectedCategory: parsed.detectedCategory || "Unrelated",
    reason: parsed.reason || "",
    aiSuggestions: parsed.aiSuggestions || "",
  };
};

const analyzeImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a Furniture or Plumbing image.",
      });
    }

    const result = await validateAndAnalyzeImage(
      req.file,
      req.body.description,
      req.body.category
    );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Gemini Image Analysis Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Image analysis failed.",
    });
  }
};

module.exports = {
  analyzeImage,
  validateAndAnalyzeImage,
};