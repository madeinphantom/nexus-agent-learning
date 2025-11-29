// Load the environment variables (API key)
require("dotenv").config();

// import openai library and connect
const OpenAI = require("openai");
const openai = new OpenAI();

// define agent's state (memory)
const messages = [
  {
    role: "system",
    content:
      "You are a legal data extractor. Output ONLY valid JSON. Extract: {'athlete_name': string, 'contract_value': number, 'duration_years': number }.",
  },
  {
    role: "user",
    content:
      "We agreed to sign John Doe for 3 seasons. Total package is 15 million dollars starting next year.",
  },
];

// async function
// async first so we can use 'await' command inside
async function runAgent() {
  console.log("Thinking...");

  // pause: 'await' the result from internet
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: messages,
    response_format: { type: "json_object" }, // forces clean data
  });

  const rawText = response.choices[0].message.content;

  // convert text to real data
  // API returns a string that LOOKS like an object
  // we use JSON.parse() to turn it into a real JavaScript Object we can use
  const contractData = JSON.parse(rawText);

  console.log("Athlete:", contractData.athlete_name);
  console.log("Value:", contractData.contract_value);
}

// trigger function
runAgent();
