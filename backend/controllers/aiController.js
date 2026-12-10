
const getGeminiClient = async () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in .env file");
  }

  const { GoogleGenAI } = await import("@google/genai");

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  });
};

const analyzeImage = async (req, res) => {
  try {
    // Check uploaded image
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: "Please upload a furniture image."
      });
    }

    // Check image format
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: "Only JPG, PNG and WEBP images are allowed."
      });
    }

    // Connect to Gemini
    const ai = await getGeminiClient();

    const model =
      process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

    const description =
      req.body.description || "No additional description.";

    // Prompt for furniture analysis
    const prompt = `
You are FixNear AI Repair Assistant.

Your job is to help users repair furniture.

IMPORTANT:
Only answer questions related to furniture repair.
If the image does not contain furniture, politely
explain that you only support furniture repair.

Analyze the uploaded image and provide:

1. Furniture Identified
2. Damage Detected
3. Possible Causes
4. Step-by-Step Repair Instructions
5. Required Tools and Materials
6. Difficulty Level (Easy, Medium or Hard)
7. Approximate Repair Cost in Indian Rupees (INR)
8. Safety Precautions

Give simple, practical and understandable answers.

If the damage cannot be identified clearly,
mention that it is uncertain instead of guessing.

User Description: ${description}
`;

    // Send image and prompt to Gemini
    const response = await ai.models.generateContent({
      model: model,
      contents: [
        {
          inlineData: {
            mimeType: req.file.mimetype,
            data: req.file.buffer.toString("base64")
          }
        },
        {
          text: prompt
        }
      ]
    });

    const aiSuggestions = response.text;

    if (!aiSuggestions) {
      throw new Error("Gemini returned an empty response.");
    }

    // Send result to frontend
    return res.status(200).json({
      success: true,
      data: {
        aiSuggestions: aiSuggestions
      }
    });

  } catch (error) {
    console.error("Gemini Image Analysis Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Image analysis failed."
    });
  }
};

module.exports = {
  analyzeImage
};
