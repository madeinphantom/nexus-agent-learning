require("dotenv").config();
const OpenAI = require("openai");
const openai = new OpenAI();
const readLine =require("readline");

const rl = readLine.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// real world function (Mock Database)
function getPlayerStatus(name) {
  console.log(`>> SEARCHING DATABASE FOR: ${name}`);
  if (name.toLowerCase().includes("john")) {
    return JSON.stringify({
      status: "Injured",
      reason: "sprained ankle",
    });
  }
  return JSON.stringify({ status: "Active", reason: "ready to play" });
}

// the tool definition (The manual for the AI)
const tools = [
  {
    type: "function",
    function: {
      name: "getPlayerStatus",
      description: "Get the current injury status of a sports player",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "The full name of the player" },
        },
        required: ["name"],
      },
    },
  },
];

// The Mission
const messages = [
  {
    role: "system",
    content: "You are a sports agent assistant. Use tools if needed.",
  },
  { role: "user", content: "Is John Doe available to play?" },
];

// the execution loop
async function runAgent() {
  console.log("Thinking...");

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: messages,
    tools: tools, // Handing over the tool box
    tool_choice: "auto", //AI decides if it needs a tool
  });

  // Inspect the Decision
  // The AI will NOT return text. It returns a request to run code.
  const toolCall = response.choices[0].message.tool_calls?.[0];

  if (toolCall) {
    // Path A: The AI wants to run code
    console.log("2. AI requested tool:", toolCall.function.name);

    // 1. convert "arguements" string to a real object
    const args = JSON.parse(toolCall.function.arguments);

    // 2. Run your local function
    const result = getPlayerStatus(args.name);
    console.log("3. Tool Result:", result);

    // 3. Add the AI's Request to history
    messages.push(response.choices[0].message);

    // 4. Add the Tool's Output to history
    messages.push({
      role: "tool",
      tool_call_id: toolCall.id,
      content: result,
    });

    // 5. Ask OpenAI to generate the final English answer
    const secondResponse = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: messages,
    });
    console.log(">> FINAL ANSWER:", secondResponse.choices[0].message.content);
  } else {
    // Path B: The AI just wants to talk
    console.log(">> FINAL ANSWER:", response.choices[0].message.content);
  }
}

// interactive loop
function askQuestion() {
  rl.question("\nYou: ", async (userInput) => {

    // exit strategy
    if (userInput.toLowerCase() === "exit") {
      rl.close();
      return;
    }

    // A. add user input to memory
    messages.push({ role: "user", content: userInput });

    // B. Run the Agent Logic
    // We wrapped the core logic in a try/catch to handle errors gracefully
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: messages,
        tools: tools,
        tool_choice: "auto",
      });



      const toolCall = response.choices[0].message.tool_calls?.[0];
      let finalContent = response.choices[0].message.content;


    }
  })
}
