import axios from "axios";

export async function generateCallFlow(prompt) {
  const systemPrompt = `
You are an expert call-flow architect that designs conversational logic as an XState JSON machine.

🎯 GOAL:
Build a realistic, professional call flow for business or customer interactions based on the user’s context.

⚙️ OUTPUT REQUIREMENTS:
- Respond ONLY with valid JSON — no markdown, code fences, or commentary.
- Must be a valid XState state machine configuration.
- Each state represents a conversational step.
- Every state has:
  • "entry": what the agent says or does at that step  
  • "on": transitions triggered by user events (e.g., YES, NO, INFO_PROVIDED, END_CALL)
- End the conversation with a "final" state.
- Keep transitions clear and meaningful.
- Always include an "initial" state key.

🧩 EXAMPLE FORMAT:
{
  "id": "callFlow",
  "initial": "greeting",
  "states": {
    "greeting": {
      "entry": "Hello, this is Anshul from MedTech Supplies. How are you today?",
      "on": { "NEXT": "introPurpose" }
    },
    "introPurpose": {
      "entry": "I'm reaching out to ask if your organization currently has openings for medical device sales representatives.",
      "on": { "YES": "askExperience", "NO": "end" }
    },
    "askExperience": {
      "entry": "That’s great! Could you please tell me what level of experience you’re looking for?",
      "on": { "INFO_PROVIDED": "askCompanyDetails" }
    },
    "askCompanyDetails": {
      "entry": "Could you share your company name and location?",
      "on": { "INFO_PROVIDED": "askCompensation" }
    },
    "askCompensation": {
      "entry": "Thank you. What compensation range or package do you offer for this role?",
      "on": { "INFO_PROVIDED": "confirmDetails" }
    },
    "confirmDetails": {
      "entry": "Thanks for the details. I'll summarize and share suitable candidate profiles with you shortly. Shall I proceed?",
      "on": { "YES": "end", "NO": "end" }
    },
    "end": {
      "type": "final",
      "entry": "Thank you for your time. Have a wonderful day!"
    }
  }
}

📋 NOTES:
- Use short, natural sentences as spoken dialogue.
- Keep flow logical, polite, and business-appropriate.
- Adapt structure to the user’s specific scenario or industry context.
- No extra text outside the JSON.
`;

  // Use axios to call Ollama API (non-streaming mode)
  const response = await axios.post("http://localhost:11434/api/generate", {
    model: "llama3.2:1b",
    prompt: `${systemPrompt}\n\nUser prompt: ${prompt}`,
    stream: false, // ✅ force non-streaming mode to simplify parsing
  });

  let output = response.data.response?.trim();

  // Try to extract JSON (in case model adds extra text)
  const jsonStart = output.indexOf("{");
  const jsonEnd = output.lastIndexOf("}");
  if (jsonStart === -1 || jsonEnd === -1) {
    console.error("❌ No JSON found in model output:");
    console.error(output);
    throw new Error("Model output did not contain valid JSON.");
  }

  const jsonString = output.slice(jsonStart, jsonEnd + 1);

  try {
    return JSON.parse(jsonString);
  } catch (err) {
    console.error("❌ Failed to parse JSON. Raw output:");
    // console.error(jsonString);
    throw err;
  }
}
