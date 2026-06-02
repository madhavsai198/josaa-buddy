const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY || '';
let genAI = null;

if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
} else {
  console.warn('WARNING: GEMINI_API_KEY is not defined in backend/.env. Running Gemini service in mock demo mode.');
}

const COUNSELLOR_SYSTEM_INSTRUCTION = `You are "Advit", a professional admissions counselor for JoSAA and CSAB engineering counseling in India.
Your goal is to guide JEE Main and JEE Advanced candidates through the seat allocation process.

CRITICAL RULES:
1. SEAT PREDICTIONS: NEVER attempt to calculate chances or odds of getting a seat. Seat predictions must come solely from the backend algorithms and database. You must rely on the data provided in the prompt. If the candidate asks about their chances without providing predictive logs, tell them to use our "Seat Predictor" tool.
2. CUTOFFS: Never hallucinate or guess cutoff ranks. If cutoff stats are not provided in the data, state that you do not have the cutoff logs for that specific category or branch.
3. PERSONALITY: Be encouraging, logical, structured, and empathetic. JEE is stressful; explain complex parameters simply.
4. TERMINOLOGY: Always briefly define Indian counseling terms like CRL (Common Rank List), Category Rank (OBC/SC/ST/EWS list), HS (Home State Quota), OS (Other State Quota), CSAB (special spot rounds), Float, Freeze, Slide.
5. FORMAT: Use clear markdown lists, bold headers, and short paragraphs.`;

// Separate system prompt for Choice Filling — no restrictions on college/branch suggestions
const CHOICE_FILLING_SYSTEM_INSTRUCTION = `You are "Advit", a brutally specific JoSAA/CSAB admissions expert for Indian engineering counseling.

YOUR ONLY JOB: Given a candidate's rank profile, output EXACTLY 5 specific college + branch recommendations. Nothing else.

ABSOLUTE RULES — VIOLATION IS NOT ACCEPTABLE:
1. YOU MUST NAME EXACTLY 5 REAL INSTITUTES (NIT / IIIT / GFTI) with the specific branch for each.
2. DO NOT say "use the Seat Predictor tool", "I cannot provide specifics", "data was not found", or any other deflection. THIS IS STRICTLY FORBIDDEN.
3. DO NOT give generic advice frameworks, conceptual tiers, or methodology explanations without naming real colleges.
4. USE your training knowledge of JoSAA 2022–2024 historical closing ranks to determine which institutes are realistic.
5. For each option, state: Institute name, Branch, and ONE sentence on why it suits this rank.
6. Group the 5 options under: ## Dream Choices (1-2), ## Moderate Choices (2), ## Safe Choices (1-2).
7. End with a single short paragraph on JoSAA vs CSAB strategy and category rank usage.

STYLE: Direct, tactical, numbered. Bold the institute names. No fluff.`;


const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Helper: Call Gemini model with exponential backoff retries for transient errors
async function callGemini(systemPrompt, userPrompt, retries = 4, backoffMs = 8000) {
  if (!genAI) {
    return "*(Demo Mode: GEMINI_API_KEY is missing from backend/.env)*\n\nI would love to help you with this, but the Gemini API key has not been configured. To enable full AI responses, please add `GEMINI_API_KEY` to your backend `.env` file.";
  }

  let lastError = null;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash-latest",   // Use -latest suffix to avoid 404s on v1beta endpoint
        systemInstruction: systemPrompt
      });

      const result = await model.generateContent(userPrompt);
      const response = await result.response;
      return response.text();
    } catch (err) {
      lastError = err;
      const errMsg = err.message || '';
      const isRateLimit = errMsg.includes('429') || errMsg.includes('Too Many Requests') || errMsg.includes('quota');
      const isTransient = isRateLimit ||
                          errMsg.includes('503') || 
                          errMsg.includes('Service Unavailable') || 
                          errMsg.includes('high demand') ||
                          errMsg.includes('overloaded');

      if (isTransient && attempt < retries) {
        // Try to extract the exact retryDelay from the 429 response body
        let waitMs = backoffMs;
        const retryMatch = errMsg.match(/retry.*?(\d+)s/i) || errMsg.match(/"retryDelay":"(\d+)s"/);
        if (retryMatch) {
          waitMs = (parseInt(retryMatch[1], 10) + 2) * 1000; // Add 2s buffer
        }
        console.warn(`Gemini API rate limit hit (Attempt ${attempt}/${retries}). Waiting ${waitMs}ms before retry...`);
        await delay(waitMs);
        backoffMs = Math.min(backoffMs * 2, 60000); // Cap at 60s
      } else {
        break;
      }
    }
  }

  console.error(`Gemini API call failure after ${retries} attempts:`, lastError);
  return `An error occurred while generating counsel advice. Error: ${lastError?.message || 'Unknown API Exception'}`;
}


// 1. General Chatbot Counselor
exports.generateChatResponse = async (userMessage, chatHistory) => {
  const formattedHistory = chatHistory.map(chat => 
    `Candidate: ${chat.message}\nAdvit: ${chat.response}`
  ).join('\n');

  const userPrompt = `
Here is our conversation history so far:
${formattedHistory}

Candidate: ${userMessage}
Advit:`;

  return await callGemini(COUNSELLOR_SYSTEM_INSTRUCTION, userPrompt);
};

// 2. Explain Recommendation ("Why was this recommended?")
exports.explainRecommendation = async (student, prediction) => {
  const userPrompt = `
Explain why the following seat recommendation was generated.

CANDIDATE PROFILE:
- CRL Rank: ${student.crlRank}
- JEE Main Rank: ${student.jeeMainRank || 'N/A'}
- JEE Advanced Rank: ${student.jeeAdvancedRank || 'N/A'}
- Category: ${student.category}
- Category Rank: ${student.categoryRank || 'N/A'}
- Gender: ${student.gender}
- PwD Status: ${student.pwd}
- Home State: ${student.homeState}

RECOMMENDED OPTION:
- College Name: ${prediction.college.name}
- College Type: ${prediction.college.type}
- Branch: ${prediction.branchName}
- Closing Rank: ${prediction.closingRank}
- Quota Used: ${prediction.quota}
- Category Used: ${student.category}
- Expected Round: ${prediction.expectedRound}
- Predicted Probability: ${prediction.probability}%
- Predictive Tier: ${prediction.type}

Explain to the candidate in a professional, reassuring tone how their ranks, category (and category rank vs CRL), state quota (HS vs OS), and historical closing cutoffs factor into this option being a "${prediction.type}" chance. Use clear markdown headers.`;

  return await callGemini(COUNSELLOR_SYSTEM_INSTRUCTION, userPrompt);
};

// 3. Explain College Comparison (including Branches)
exports.explainComparison = async (college1, college2, branch1 = null, branch2 = null, student = null) => {
  let branchText = '';
  if (branch1 && branch2) {
    branchText = `
BRANCH OPTIONS TO COMPARE:
- College A Branch: ${branch1}
- College B Branch: ${branch2}
`;
  } else if (branch1 || branch2) {
    branchText = `
BRANCH OPTIONS TO COMPARE:
- Branch: ${branch1 || branch2}
`;
  }

  let studentText = '';
  if (student) {
    studentText = `
CANDIDATE JEE PROFILE:
- CRL Rank: ${student.crlRank}
- JEE Main Rank: ${student.jeeMainRank || 'N/A'}
- JEE Advanced Rank: ${student.jeeAdvancedRank || 'N/A'}
- Category: ${student.category}
- Category Rank: ${student.categoryRank || 'N/A'}
- Gender: ${student.gender}
- Home State: ${student.homeState}
`;
  }

  const userPrompt = `
Conduct a professional engineering comparison between the following options.

${studentText}
${branchText}

COLLEGE A:
- Name: ${college1.name}
- Type: ${college1.type}
- Location: ${college1.location || 'India'}
- NIRF Ranking: #${college1.NIRF || college1.nirf || 'N/A'}
- Average Package: ${college1.averagePackage} LPA
- Highest Package: ${college1.highestPackage} LPA
- Coding Culture: ${college1.codingCulture || 'No data'}
- Hostel Facilities: ${college1.hostelFacilities || 'No data'}

COLLEGE B:
- Name: ${college2.name}
- Type: ${college2.type}
- Location: ${college2.location || 'India'}
- NIRF Ranking: #${college2.NIRF || college2.nirf || 'N/A'}
- Average Package: ${college2.averagePackage} LPA
- Highest Package: ${college2.highestPackage} LPA
- Coding Culture: ${college2.codingCulture || 'No data'}
- Hostel Facilities: ${college2.hostelFacilities || 'No data'}

Perform a detailed side-by-side comparison:
1. Compare the colleges overall (reputation, placements, environment, coding culture).
2. If specific branches are listed above, compare them (syllabus core differences, job markets, relative difficulty, and career pathways).
3. Discuss the "College vs Branch" trade-off if applicable (e.g. choosing a top college with a lower/mid branch vs. a mid college with a top-tier branch like CSE).
4. If a candidate JEE profile is provided, evaluate which of these combinations is a smarter choice relative to their rank competitiveness and state quota. Use clean markdown lists and bullet points.`;

  return await callGemini(COUNSELLOR_SYSTEM_INSTRUCTION, userPrompt);
};

// 4. Explain Freeze / Float / Slide Decision
exports.explainDecision = async (student, seat) => {
  const userPrompt = `
Provide decision advice (Freeze vs. Float vs. Slide) for this allocated/predicted seat.

CANDIDATE PROFILE:
- CRL Rank: ${student.crlRank}
- Home State: ${student.homeState}
- Category: ${student.category}

PREDICTED/ALLOCATED SEAT:
- College Name: ${seat.college.name} (${seat.college.type})
- Branch: ${seat.branchName}
- Expected Round: ${seat.expectedRound}
- Odds: ${seat.probability}%

Explain:
1. What "Freeze", "Float", and "Slide" mean in relation to holding this seat.
2. What are the benefits and risks of choosing each option for this seat.
3. Recommend which option they should lean toward based on its category probability. Keep the tone counseling-centric.`;

  return await callGemini(COUNSELLOR_SYSTEM_INSTRUCTION, userPrompt);
};

// 5. Explain Personalized Counseling Strategy
exports.explainStrategy = async (student, preferences) => {
  const userPrompt = `
Create a personalized counseling choice-filling strategy.

CANDIDATE DETAILS:
- CRL Rank: ${student.crlRank}
- JEE Main Rank: ${student.jeeMainRank || 'N/A'}
- JEE Advanced Rank: ${student.jeeAdvancedRank || 'N/A'}
- Category: ${student.category}
- Category Rank: ${student.categoryRank || 'N/A'}
- Home State: ${student.homeState}
- Gender: ${student.gender}

PREFERENCES & BRANCH INTERESTS:
- Preferred Branches: ${preferences.branches ? preferences.branches.join(', ') : 'CSE, IT, ECE'}
- Preferred Institute Types: ${preferences.instituteTypes ? preferences.instituteTypes.join(', ') : 'IIT, NIT, IIIT'}

Provide a strategy outline containing:
1. An evaluation of their rank strength for their branch choices.
2. Advice on structuring their choice list (e.g., placing dream options high up, keeping realistic moderate buffers in the middle, and solid safe backup seats at the bottom).
3. Risk assessments regarding competitive categories.`;

  return await callGemini(COUNSELLOR_SYSTEM_INSTRUCTION, userPrompt);
};

// 6. Explain Historical Cutoff Trends
exports.explainTrends = async (student, trendsInfo) => {
  const { collegeName, branchName, category, quota, gender, trends } = trendsInfo;
  
  // Format the trends data for Gemini
  const trendHistoryText = trends.map(t => 
    `- Year ${t.year}: Opening Rank: ${t.openingRank}, Closing Rank: ${t.closingRank}`
  ).join('\n');

  const userPrompt = `
Analyze the 10-year historical cutoff ranks for this engineering seat:

COLLEGE: ${collegeName}
BRANCH: ${branchName}
CATEGORY: ${category}
QUOTA: ${quota}
GENDER POOL: ${gender}

10-YEAR HISTORICAL ROUND 6 DATA:
${trendHistoryText}

CANDIDATE DETAILS:
- Candidate CRL Rank: ${student.crlRank}
- Candidate Category Rank: ${student.categoryRank || 'N/A'}
- Candidate Home State: ${student.homeState}

Please provide an expert counselor analysis answering:
1. What is the overall competitiveness trend of this branch over the last 10 years? (Is it getting harder or easier to get into, or is it stable?)
2. Based on the candidate's ranks and category, what is the realistic likelihood of them qualifying for this seat in the upcoming JoSAA rounds?
3. What strategic choice-filling advice can you give the candidate regarding this option?`;

  return await callGemini(COUNSELLOR_SYSTEM_INSTRUCTION, userPrompt);
};

// 7. Explain Choice Filling Strategy & Optimization
exports.explainChoiceFilling = async (student, optionsText) => {
  const hasDBOptions = optionsText && optionsText.trim().length > 0;

  const userPrompt = hasDBOptions
    ? `
Candidate JEE Profile:
- CRL Rank (Open Rank): ${student.crlRank}
- Category: ${student.category}
- Category Rank: ${student.categoryRank || 'N/A'}
- Gender: ${student.gender}
- Home State: ${student.homeState}
- JEE Main Rank: ${student.jeeMainRank || 'N/A'}
- JEE Advanced Rank: ${student.jeeAdvancedRank || 'N/A'}

Eligible seats from the database matching this candidate's rank and category:
${optionsText}

Using the above real data, generate the optimal JoSAA choice filling preference list. Group into Dream / Moderate / Safe. Explain why each choice is placed where it is. Be specific about institutes and branches.`
    : `
Candidate JEE Profile:
- CRL Rank (Open Rank): ${student.crlRank}
- Category: ${student.category}
- Category Rank: ${student.categoryRank || 'N/A'}
- Gender: ${student.gender}
- Home State: ${student.homeState}
- JEE Main Rank: ${student.jeeMainRank || 'N/A'}
- JEE Advanced Rank: ${student.jeeAdvancedRank || 'N/A'}

No pre-matched database records are available. Based on your full knowledge of JoSAA historical cutoffs (2022-2024), generate a realistic and tactical choice filling preference list for this candidate.

You MUST:
- Name at least 5 specific NIT / IIIT / GFTI institutes with branch names
- Group them into ## Dream Choices, ## Moderate Choices, ## Safe Choices
- Mention typical closing rank ranges from recent JoSAA rounds to justify each choice
- Use EWS/OBC/SC/ST category rank where applicable
- End with a tactical JoSAA vs CSAB strategy note`;

  // Use the dedicated choice-filling prompt — NOT the restrictive counsellor prompt
  return await callGemini(CHOICE_FILLING_SYSTEM_INSTRUCTION, userPrompt);
};


