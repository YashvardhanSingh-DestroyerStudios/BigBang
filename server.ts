import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
const PORT = 3000;

// Initialize Gemini Client Lazily/Safeguarded
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// -------------------------------------------------------------
// Fallback Data definitions in case Gemini API is not configured
// -------------------------------------------------------------
const FALLBACK_POSTS = [
  {
    id: "p1",
    author: {
      name: "Grand Duchess Vivienne",
      username: "vivienne.kepler",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
      citizenship: "Class I Celestial Elite",
      badgeColor: "#DFB045",
    },
    content: "Watching the nebula rings turn gold from the observation lounge of the Elysium Yacht. The interstellar champagne has an exquisite crystalline notes. Who's joining me for the quantum concert at Kepler-186 tonight?",
    timestamp: "12 mins ago",
    likes: 342,
    reposts: 89,
    category: "Orbital",
    comments: [
      {
        id: "c1",
        authorName: "Baron Sterling",
        authorUsername: "sterling.orion",
        authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
        content: "Save me a seat near the stellar projection! The flight from Mars just cleared custom wormhole procedures.",
        timestamp: "8 mins ago",
      }
    ],
  },
  {
    id: "p2",
    author: {
      name: "Commander Elon Vane",
      username: "elon.vane",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150",
      citizenship: "Mars Mining Viceroy",
      badgeColor: "#38BDF8",
    },
    content: "Our mega-drills on Asteroid 16 Psyche just completed Phase 6. Estimated raw iridium output is exceeding expectations by 45%. Mining yields are translating to huge dividends this quarter for our high-class syndicates.",
    timestamp: "1 hour ago",
    likes: 1250,
    reposts: 412,
    category: "AsteroidMining",
    comments: [],
  },
  {
    id: "p3",
    author: {
      name: "Archon Zephyr",
      username: "zephyr.andromeda",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      citizenship: "Andromeda Consort Viceroy",
      badgeColor: "#F59E0B",
    },
    content: "Establishing sub-space beacon relay for our seasonal orbital regatta. Only ships with class S-grade warp-drives are eligible to race. Registration fee: 100 interstellar credits.",
    timestamp: "3 hours ago",
    likes: 812,
    reposts: 154,
    category: "DeepSpace",
    comments: [],
  }
];

const FALLBACK_DISCOVERIES = [
  {
    id: "d1",
    title: "Liquid Stellar Diamonds Discovered in Uranus' Deep Atmosphere",
    coordinates: "SOL-UR-X902Y",
    category: "Resource",
    techUnlock: "Super-fluid Carbon Shrouding v4.2",
    status: "Verified",
    description: "Deep pressure sensors verified a vast subterranean lake composed of highly pure, ultra-pressurized liquid carbon. Under strict thermal conditions, molten diamond raindrops can be safely harvested via hyper-vessels.",
    dateStr: "May 27, 2026",
    quantumSignatures: "Q-SIG-9081-ALPHA",
    valueEstimation: "$14.8 Octillion Decacreds",
  },
  {
    id: "d2",
    title: "Anomalous Electromagnetic Pulses Confirmed Near Trappist-1e",
    coordinates: "TRAP-1E-Z502",
    category: "Anomaly",
    techUnlock: "Holographic Sub-dimension Filtering",
    status: "Under Investigation",
    description: "A continuous, ultra-wideband signal repeating in Fibonacci prime segments is radiating directly from the planetary ocean core. It suggests active geothermal computational hardware left by an ancient highly intelligent class-0 civilization.",
    dateStr: "May 25, 2026",
    quantumSignatures: "Q-SIG-1102-XI",
    valueEstimation: "Invaluable Scientific Archive",
  },
  {
    id: "d3",
    title: "High-yield Iridium Seams Mapped at 16 Psyche Crater",
    coordinates: "AST-16P-CR09",
    category: "Resource",
    techUnlock: "Seismic Laser Sieve v11",
    status: "Exploited",
    description: "Multi-point laser seismology confirms high-density platinum-group layers extending 4 kilometers below the crater basin. Asteroid harvesters are deploying automated orbital sieves to claim primary mining yields.",
    dateStr: "May 22, 2026",
    quantumSignatures: "Q-SIG-3392-BETA",
    valueEstimation: "$5.4 Quintillion Decacreds",
  }
];

// -------------------------------------------------------------
// Procedural Space Content Synthesizer (High-fidelity dynamic local fallback engine)
// Ensures the feed remains fully functional, endlessly dynamic, and customized to user inputs
// even when Gemini key is hitting quota limits (429) or is not fully configured.
// -------------------------------------------------------------
function getProceduralFeed(userPrompt?: string) {
  const authors = [
    { name: "Grand Duchess Vivienne", username: "vivienne.kepler", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150", citizenship: "Class I Celestial Elite", badgeColor: "#DFB045" },
    { name: "Commander Elon Vane", username: "elon.vane", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150", citizenship: "Mars Mining Viceroy", badgeColor: "#38BDF8" },
    { name: "Archon Zephyr", username: "zephyr.andromeda", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150", citizenship: "Andromeda Consort Viceroy", badgeColor: "#F59E0B" },
    { name: "Lady Seraphina Moon", username: "seraphina.luna", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150", citizenship: "Lunar Haute-Couture Patron", badgeColor: "#C084FC" },
    { name: "Baron Sterling", username: "sterling.orion", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150", citizenship: "Astro-Finance Syndicate Lead", badgeColor: "#10B981" },
    { name: "Captain Orion Drake", username: "orion.drake", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150", citizenship: "Deep Nebula Expeditionary", badgeColor: "#6366F1" }
  ];

  const locations = ["Kepler-186f", "Trappist-1e", "16 Psyche Crater", "Andromeda Void Sector", "Vega-9 Orbitals", "Uranus Sub-shrouds", "Mars Olympus Vista", "Hyperion Pier-Alpha"];

  const templates = [
    "Watching the nebula rings turn gold from the observation lounge of the Elysium Yacht over {location}. The interstellar champagne has exquisite crystalline notes. Who's joining me for the quantum concert tonight?",
    "Our mega-drills on Asteroid 16 Psyche just completed Phase 6. Estimated raw iridium output is exceeding expectations by 45%. Mining yields are translating to huge dividends this quarter for our high-class syndicates near {location}.",
    "Cruising past the orbital rings of {location} today. The refraction of gravity waves on my ship's viewport is absolutely sublime. Interstellar champagne tastes better in micro-gravity.",
    "Just settled a new real-estate deed on {location}. The vista overlooking the primary plasma storms is breathtaking. Exclusive lounges are opening for Class I Citizens next cycle.",
    "Hosting a mid-summer celestial ball at {location}'s lower-orbit space station near {location}. All S-grade cruiser docking bays are reserved. Dressed in gold-accented pressure suits.",
    "Our expedition to {location} has confirmed the existence of multi-chromatic gravity filaments. The quantum energy reading is spectacular! Archon science teams are moving in to study.",
    "Warp drive testing around the {location} sector succeeded today. We achieved 4.2x speed of flight with minimal core displacement. Elite interstellar racing clubs will love this.",
    "Receiving a strange signal sequence from {location}. Telemetry suggests ancient alien computational relays deeply embedded under the methane seas. Investigating with laser probes.",
    "Spectrochemical mapping of Asteroid Crater {location} shows vast deposits of liquid carbon and compressed diamonds. Fleet deployment of laser sieves starting shortly.",
    "Heavy industrial drills at the core of Asteroid {location} have reached the iridium seam. Mining dividends are projected to double. Sovereign syndicates are securing shares.",
    "A new asteroid belt near {location} was cataloged. It contains highly dense radioactive metals, valuable for next-generation gravity shielding. Viceroy mining fleets have already departed.",
    "Successfully stabilized a micro-wormhole connecting Kepler-186f with our private lounge at {location}. Subspace messages are now practically instantaneous. Perfect connection.",
    "Tuning my star-yacht's hyper-reactor at {location} station. Fluid dark matter injection is looking exceptionally clean. Power output cleared for long-range void glider transits.",
    "Installing high-grid quantum shielding around my estate on {location}. No more solar wind disruptions or subspace radiation telemetry leaks forever. Extreme focus state achieved."
  ];

  const categories = ["Orbital", "DeepSpace", "AsteroidMining", "Quantum"];

  const posts = [];

  // Create a beautiful custom post matching user's prompt
  if (userPrompt) {
    const matchedCategory = categories[Math.floor(Math.random() * categories.length)];
    const randomLoc = locations[Math.floor(Math.random() * locations.length)];
    const cleanPrompt = userPrompt.trim();
    
    posts.push({
      id: `p_user_${Date.now()}`,
      author: {
        name: "Sovereign Astro-Investor",
        username: "astro.sovereign",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
        citizenship: "Class I Celestial Lead",
        badgeColor: "#DFB045"
      },
      content: `[Simulated Celestial Network Broadcast] Regulating hyper-phase parameters for: "${cleanPrompt}". Our deep space receptors at the ${randomLoc} sector have stabilized coordinates. All Class-I assets are cleared for coordinate alignment of local stellar structures.`,
      timestamp: "Just now",
      likes: 38,
      reposts: 9,
      category: matchedCategory,
      comments: [
        {
          id: `c_user_autocom_${Date.now()}`,
          authorName: "Nova Station AI Core",
          authorUsername: "nova.core",
          authorAvatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150",
          content: `Real-time query trace verified for "${cleanPrompt}". Activating backup quantum network simulation.`,
          timestamp: "Just now"
        }
      ]
    });
  }

  // Pick 3 random authors and templates for a fresh live feel
  const shuffledAuthors = [...authors].sort(() => 0.5 - Math.random());
  const shuffledTemplates = [...templates].sort(() => 0.5 - Math.random());

  for (let i = 0; i < 3; i++) {
    const author = shuffledAuthors[i % shuffledAuthors.length];
    const template = shuffledTemplates[i % shuffledTemplates.length];
    const loc = locations[Math.floor(Math.random() * locations.length)];
    const finalContent = template.replace(/{location}/g, loc);

    const matchCategory = 
      template.includes("mining") || template.includes("drills") || template.includes("iridium") ? "AsteroidMining" :
      template.includes("Warp") || template.includes("expedition") || template.includes("signal") ? "DeepSpace" :
      template.includes("wormhole") || template.includes("reactor") || template.includes("shielding") ? "Quantum" : "Orbital";

    posts.push({
      id: `p_proc_${i}_${Date.now()}`,
      author: {
        name: author.name,
        username: author.username,
        avatar: author.avatar,
        citizenship: author.citizenship,
        badgeColor: author.badgeColor
      },
      content: finalContent,
      timestamp: `${i + 1}h ago`,
      likes: Math.floor(Math.random() * 850) + 150,
      reposts: Math.floor(Math.random() * 220) + 20,
      category: matchCategory,
      comments: [
        {
          id: `c_proc_com_${i}_${Date.now()}`,
          authorName: authors[(authors.indexOf(author) + 1) % authors.length].name,
          authorUsername: authors[(authors.indexOf(author) + 1) % authors.length].username,
          authorAvatar: authors[(authors.indexOf(author) + 1) % authors.length].avatar,
          content: "Gravitational alignments match stellar calculations beautifully. Approved.",
          timestamp: `${i + 1}h ago`
        }
      ]
    });
  }

  return posts;
}

// -------------------------------------------------------------
// POST /api/space/generate-feed
// -------------------------------------------------------------
app.post("/api/space/generate-feed", async (req, res) => {
  const { userPrompt } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    // Generate a beautiful, dynamic, custom-simulated space feed
    const posts = getProceduralFeed(userPrompt);
    return res.json({ posts });
  }

  try {
    const prompt = `You are a creative writer for a luxury, premium space-inspired social network app called "Celestial Elite," catering to VIP space citizens, planetary investors, billionaires, and high-class scientists of the future (year 2026+).
Generate an array of 3-4 space posts. Return STRICT JSON conforming to this TypeScript definition:

interface Post {
  id: string;
  author: {
    name: string;
    username: string;
    avatar: string;
    citizenship: string; // luxurious, elite title
    badgeColor: string; // Hex color for user label, e.g. '#DFB045' or '#38BDF8'
  };
  content: string; // ultra-classy, premium, sci-fi rich, space yacht lifestyle, asteroid mining, quantum tech, planetary observation posts.
  timestamp: string;
  likes: number;
  reposts: number;
  category: "Orbital" | "DeepSpace" | "AsteroidMining" | "Quantum";
  comments: Array<{
    id: string;
    authorName: string;
    authorUsername: string;
    authorAvatar: string;
    content: string;
    timestamp: string;
  }>;
}

${userPrompt ? `Please incorporate custom inspiration or custom theme requested by user: "${userPrompt}" as the primary first post!` : ""}
Return ONLY the JSON. No explanation, no wrap in code blocks besides raw json. Ensure the user's name is futuristic. Use high quality unsplash links for avatars if needed.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.85,
      }
    });

    const parsedJson = JSON.parse(response.text || "[]");
    return res.json({ posts: parsedJson });
  } catch (error: any) {
    // Check if it is a 429 rate limit or quota exceeded
    const isQuotaError = error?.message?.includes("quota") || error?.message?.includes("429") || error?.status === "RESOURCE_EXHAUSTED";
    if (isQuotaError) {
      console.warn("[Gemini API Quota Exceeded // 429]. Initializing backup procedural simulation engine.");
    } else {
      console.error("Gemini feed generation failed:", error.message || error);
    }
    
    // Fall back to beautifully generated custom procedural posts
    const fallbackDynamicPosts = getProceduralFeed(userPrompt);
    return res.json({ posts: fallbackDynamicPosts, error: error.message });
  }
});

// -------------------------------------------------------------
// POST /api/space/generate-comment
// -------------------------------------------------------------
app.post("/api/space/generate-comment", async (req, res) => {
  const { postContent, userComment } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    const simulatedReply = {
      id: `c_gen_${Date.now()}`,
      authorName: "A.R.E.S. Host AI",
      authorUsername: "ares.station.admin",
      authorAvatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150",
      content: `Fascinating perspective on our orbital broadcast channel. Your status feed transmission has been relayed through sub-space nodes.`,
      timestamp: "Just now",
    };
    return res.json({ comment: simulatedReply });
  }

  try {
    const prompt = `The user posted a comment/reaction: "${userComment}" on an interstellar status post update: "${postContent}".
Act as an elite space-station VIP (e.g. asteroid tycoon, warp drive architect, deep space explorer, lunar socialite).
Generate a witty, classy, highly customized orbital reply. Conform strictly to JSON:
{
  "id": "string",
  "authorName": "futuristic name",
  "authorUsername": "galaxy handle",
  "authorAvatar": "unsplash image URL",
  "content": "classy space-luxury reply",
  "timestamp": "Just now"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.9,
      }
    });

    const comment = JSON.parse(response.text || "{}");
    return res.json({ comment });
  } catch (err: any) {
    return res.json({
      comment: {
        id: `c_err_${Date.now()}`,
        authorName: "Station AI",
        authorUsername: "nova.core",
        authorAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
        content: "Relay transmission delayed due to gravity wave interference. Verified.",
        timestamp: "Just now",
      }
    });
  }
});

// -------------------------------------------------------------
// POST /api/space/chat-reply
// -------------------------------------------------------------
app.post("/api/space/chat-reply", async (req, res) => {
  const { contactName, contactRank, messageHistory, userInput } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    // Generate simulated smart response
    const repliesMap: Record<string, string[]> = {
      "Viceroy of Mars": [
        "Warp trails look busy today. We are accelerating diamond shipments out of the belt.",
        "Your message arrived faster than our sub-space telemetry stream. Splendid quantum speed.",
        "Let us schedule our hyperbaric golf flight. I have loaded Kepler course predictions into my viewport."
      ],
      "Lunar Viceroy": [
        "The lunar night is stunning under Earthlight. Our regolith dome is perfect for the banquet.",
        "Worthy ideas. I am consulting our interstellar treasury board for credits licensing.",
        "Your space-yacht has dock authorization clear for Pier-Alpha on Lunar Base."
      ],
      "Orion Cybernetica": [
        "Quantum frequencies aligned. Core processing metrics show high optimization.",
        "The sub-space stream holds high value. Our neural nodes are pleased.",
        "Acknowledged. Scanning trajectory vectors for asteroid mining vessels."
      ]
    };

    const options = repliesMap[contactName as string] || [
      "Fascinating coordinates. Indeed, we find orbital prestige demands strict precision.",
      "The Dyson sphere is functioning beautifully, providing infinite power to our luxury sectors.",
      "Indeed. Sub-space alignment metrics are green."
    ];
    const randomIndex = Math.floor(Math.random() * options.length);

    const replyMsg = {
      id: `m_sim_${Date.now()}`,
      senderId: "contact",
      text: options[randomIndex],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false
    };

    return res.json({ reply: replyMsg });
  }

  try {
    const formattedHistory = messageHistory.map((m: any) => `${m.senderId === 'user' ? 'Celestial User' : contactName}: ${m.text}`).join("\n");
    const prompt = `You are playing the role of "${contactName}", a highly elite space citizen with the title/rank: "${contactRank}".
The user is talking to you on a ultra-classy private holographic messaging system.
Message History:
${formattedHistory}

Latest User Input: "${userInput}"

Write a fitting, extremely premium, characteristic response in 1-2 elegant sentences. Express futuristic high status, intelligence, class, and absolute composure. Do not use generic assistant tones. Be an actual character.
Reply in raw text. Keep it brief.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.9,
      }
    });

    const replyMsg = {
      id: `m_gen_${Date.now()}`,
      senderId: "contact",
      text: response.text?.trim() || "Gravitational radiation is slightly interrupting my receiver grid. Continue our dialog.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false
    };

    return res.json({ reply: replyMsg });
  } catch (error: any) {
    return res.json({
      reply: {
        id: `m_err_${Date.now()}`,
        senderId: "contact",
        text: "Quantum encryption re-aligning. Beautiful telemetry.",
        timestamp: "Just now",
        isRead: false
      }
    });
  }
});

// -------------------------------------------------------------
// POST /api/space/breakthroughs
// -------------------------------------------------------------
app.post("/api/space/breakthroughs", async (req, res) => {
  const { filterCategory } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    if (filterCategory && filterCategory !== "All") {
      return res.json({ breakthroughs: FALLBACK_DISCOVERIES.filter(d => d.category === filterCategory) });
    }
    return res.json({ breakthroughs: FALLBACK_DISCOVERIES });
  }

  try {
    const prompt = `You are a futuristic astrophysicist research AI logging the latest scientific breakthroughs for the "Celestial Elite" network channel.
Generate 3 premium breakthroughs. Re-generate creative ideas (e.g. Dyson megastructure telemetry, biological alien artifacts on Titan, blackhole gravity harness, diamond lakes, hyperspace routes).
Return STRICT JSON conforming to this TypeScript definition:

interface DiscoveryBreakthrough {
  id: string;
  title: string;
  coordinates: string;
  category: "Anomaly" | "Biosignatures" | "Astrophysics" | "Xenology" | "Resource";
  techUnlock: string; // futuristic sci-fi tech term
  status: "Verified" | "Under Investigation" | "Exploited";
  description: string; // rich narrative, very classy, elite-focused mining context or scientific marvels.
  dateStr: string;
  quantumSignatures: string;
  valueEstimation?: string; // futuristic dollar estimation (e.g., "$1.2 Quintillion Gold Decacreds")
}

Return ONLY raw JSON, no markup blocks besides raw json. Ensure high quality.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.8,
      }
    });

    let parsed = JSON.parse(response.text || "[]");
    if (filterCategory && filterCategory !== "All") {
      parsed = parsed.filter((d: any) => d.category === filterCategory);
    }
    return res.json({ breakthroughs: parsed });
  } catch (err: any) {
    return res.json({ breakthroughs: FALLBACK_DISCOVERIES });
  }
});

// -------------------------------------------------------------
// Vite Dev Server / Static Hosting configuration
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Celestial Station] High-Grid interface running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
