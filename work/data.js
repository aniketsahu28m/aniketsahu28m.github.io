// The work side. Every number here is checked against the repos or a written record
// (see the notes next to each one). Edit this file, not the HTML.
// title = the big name shown on the page; name = the project's own name.

window.WORK = {
  name: "Aniket Sahu",
  email: "sahuaniket2128@gmail.com",
  github: "aniketsahu28m",
  linkedin: "https://www.linkedin.com/in/aniketsahu28",
  tz: "Asia/Kolkata",
  status: "Open to full-time roles from January 2027",

  // 38 clips: ~/Documents/clipper/output/*/clips. 5 agents: prepbot/agents/interview_coach/agent.py.
  // 180+ tests: 45 (market sim) + 18 (Sentinel) + 9 (PrepBot) + 80 (Tributary) + 19 (SmartCrop) + 11 (EmployeeConnect) = 182.
  stats: [
    { n: 38, label: "short-form clips cut by my AI pipeline" },
    { n: 5, label: "agents working together in PrepBot" },
    { n: 0.94, dec: 2, label: "AUPRC at Samsung R&D, vs 0.81 for XGBoost" },
    { n: 180, plus: true, label: "automated tests across my repos" },
  ],

  // the cursors that wander over the top of the page: real agent names from PrepBot, plus the clipper
  agents: [
    { name: "jd_analyst", color: "#ff4b1f", says: ["reading the JD", "focus: APIs, SQL"] },
    { name: "interviewer", color: "#d4b06a", says: ["asking a follow-up", "that answer was thin"] },
    { name: "evaluator", color: "#7fb8ff", says: ["scoring: 8 / 10", "clarity 7"] },
    { name: "coach", color: "#efe8dc", says: ["7-day plan ready", "weak spot found"] },
    { name: "clipper", color: "#b6f09c", says: ["found a hook", "cut at 12:31"] },
  ],

  // The flagship. Source: ~/Documents/clipper/auto_clip.py (local, not on GitHub).
  flagship: {
    name: "Clipper",
    title: "Agentic AI clipping engine",
    when: "Sep 2026 · Aniket Media House",
    text: "Give it a long YouTube video. An AI model reads the whole transcript and picks the moments worth clipping, with a hook title for each. ffmpeg then cuts every moment into a 1080×1920 Short with word-by-word captions.",
    steps: [
      ["Download", "yt-dlp pulls the video and its word-timed captions."],
      ["Pick", "An AI model reads the transcript and returns the best moments as JSON: start, end, hook, caption."],
      ["Trim", "Each cut is stretched to the next natural pause, so no clip ends mid-word."],
      ["Reframe", "Stacks the facecam over the content for 9:16, and spots full-screen camera cutaways so they get their own crop."],
      ["Caption", "Writes three-word caption chunks and burns them in, with the hook title on top."],
    ],
    numbers: [["38", "clips"], ["5", "episodes in"], ["1080×1920", "vertical output"], ["1", "command"]],
    stack: ["Python", "LLM", "ffmpeg", "yt-dlp", "ASS captions"],
  },

  // Big cards with a live demo each. demo = which animation in demos.js.
  systems: [
    {
      name: "PrepBot", title: "Multi-agent AI interview coach", repo: "prepbot", when: "Oct 2026", demo: "prepbot",
      text: "A team of agents on Google's Agent Development Kit. A root agent hands off to four specialists: one reads the job description, one interviews you (by voice or text), one scores every answer, and one writes your coaching plan. Midway it role-plays a non-technical customer whose software is broken.",
      numbers: [["5", "agents: 1 root, 4 specialists"], ["4", "scores per answer"], ["9", "tests"]],
      stack: ["Python", "Google ADK", "Gemini", "Voice mode"],
    },
    {
      name: "Sentinel", title: "AI security scanner with encrypted alerts", repo: "SENTINEL", when: "Aug to Sep 2026", demo: "sentinel",
      text: "A Flask security scanner. It validates the target, scans with retries, diffs against the last scan to flag anomalies, has an LLM (OpenAI, Gemini or a local Ollama model) explain the findings, and emails PGP-encrypted alerts with a symmetric fallback.",
      numbers: [["29", "API routes"], ["18", "pytest tests"], ["3", "swappable LLM providers"]],
      stack: ["Python", "Flask", "bcrypt", "PGP", "APScheduler", "LLM APIs"],
    },
    {
      name: "market-making-simulator", title: "Market-making engine and limit order book", repo: "market-making-simulator", when: "Sep 2026", demo: "market",
      text: "A limit order book and matching engine written from scratch (price-time priority; limit, market, IOC and cancel), with pluggable market-making strategies. Every strategy's profit is split exactly into spread capture, adverse selection and inventory.",
      numbers: [["47%", "lower inventory volatility vs baseline"], ["1,000", "simulated sessions, paired t-tests"], ["45", "pytest cases in GitHub Actions"]],
      stack: ["Python", "NumPy", "multiprocessing", "pytest", "GitHub Actions"],
    },
    {
      name: "Samsung PRISM", title: "AI risk scoring for 5G security", repo: "", when: "May to Nov 2025 · Samsung R&D", demo: "prism",
      text: "Research at Samsung R&D Institute India. A 14.7k-parameter neural model scores each 5G session for risk, so encryption is spent only on the risky ones. Benchmarked on 100,000 simulated sessions; paper submitted to IEEE ICC.",
      numbers: [["0.94", "AUPRC, vs 0.81 for XGBoost"], ["0.26 ms", "added latency"], ["14.7k", "parameters"]],
      stack: ["Python", "Neural network", "XGBoost", "SMOTE", "AES-CTR"],
    },
  ],

  // Every project, for the carousel. Numbers from the repos (checked Oct–Nov 2026).
  projects: [
    { title: "Agentic AI clipping engine", name: "Clipper", repo: "", when: "Sep 2026", text: "Long video in, captioned 9:16 Shorts out. 38 clips from 5 episodes.", stack: "Python · LLM · ffmpeg", icon: "scissors" },
    { title: "Multi-agent AI interview coach", name: "PrepBot", repo: "prepbot", when: "Oct 2026", text: "Five agents on Google ADK: interviews you, role-plays a customer, scores you, coaches you.", stack: "Google ADK · Gemini", icon: "message-chatbot" },
    { title: "AI security scanner", name: "Sentinel", repo: "SENTINEL", when: "Sep 2026", text: "Scans, diffs, explains with an LLM, alerts over PGP. 29 routes, 18 tests.", stack: "Flask · PGP · LLMs", icon: "shield-lock" },
    { title: "Market-making engine", name: "market-making-simulator", repo: "market-making-simulator", when: "Sep 2026", text: "Order book and matching engine from scratch. 1,000 sessions, 45 tests in CI.", stack: "Python · NumPy · CI", icon: "chart-candle" },
    { title: "FHIR health-data platform", name: "Tributary", repo: "tributary", when: "Sep 2026", text: "Solo build for the IEEE OneAquaHealth hackathon. FHIR R4B, 14 endpoints, 80 tests.", stack: "FastAPI · React · TypeScript", icon: "heartbeat" },
    { title: "LLM jailbreak detector", name: "llm-jailbreak-detection-dl", repo: "llm-jailbreak-detection-dl", when: "Oct 2026", text: "Team project. I built the transformer classifier, its trainer and the attention-rollout view.", stack: "Python · Transformers", icon: "brain" },
    { title: "Real-time pay-to-rank marketplace", name: "BidBoard", repo: "bidboard", when: "Oct 2026", text: "Live leaderboard over server-sent events. Stripe with HMAC-checked webhooks, SSRF guard, rate limits.", stack: "Node.js · Stripe · SSE", icon: "trophy" },
    { title: "ML crop intelligence API", name: "SmartCrop", repo: "SmartCrop", when: "Jan 2026", text: "8 models compared; tuned random forest at 99.3% on held-out data. 7 endpoints, 19 tests, Docker.", stack: "scikit-learn · Flask · Docker", icon: "plant-2" },
    { title: "Native Android GPS fitness tracker", name: "Zephyr", repo: "zephyr", when: "Oct 2026", text: "Draws your route on a live map as you run.", stack: "Kotlin · Compose · Room · Hilt", icon: "run" },
    { title: "GenAI fraud-risk segmentation", name: "Optomarket", repo: "optomarket", when: "Nov 2025", text: "Clusters 10,267 card transactions into four risk segments; Gemini explains each one.", stack: "scikit-learn · Gemini · Streamlit", icon: "chart-dots-3" },
    { title: "Full-stack HR and payroll platform", name: "EmployeeConnect", repo: "EmplyeeConnect", when: "Apr 2025", text: "17-table MySQL schema, 50-route Flask API, React front end, 11 tests.", stack: "MySQL · Flask · React", icon: "users-group" },
  ],

  experience: [
    {
      org: "Samsung R&D Institute India", word: "Samsung",
      role: "Research intern, PRISM programme", when: "May to Nov 2025", where: "Bengaluru, remote",
      points: [
        "Built a 14.7k-parameter neural model that scores 5G sessions for risk, and benchmarked it on 100,000 simulated sessions. It beat XGBoost on AUPRC, 0.94 vs 0.81.",
        "Made the case for encrypting only high-risk traffic: about 0.26 ms of added latency, and a key exchange three times faster than the baseline in simulation.",
        "Revised three research worklets after reviews from Samsung engineers, and co-wrote the paper, submitted to IEEE ICC.",
      ],
    },
    {
      org: "Aniket Media House", word: "Founder",
      role: "Founder", when: "Sep 2026 to now", where: "Bengaluru",
      points: ["A short-form clipping studio. I built the clipping engine above; it produced 38 clips from 5 podcast episodes."],
    },
    {
      org: "AIESEC in MAHE", word: "AIESEC",
      role: "Team member, Outgoing Global Volunteer", when: "Aug 2024 to Feb 2025", where: "Manipal",
      points: [
        "Ran calls with students applying to volunteer abroad, and did outreach to host organisations.",
        "Kept a shared tracker of 500+ applicant leads across 8 countries to see where applications stalled.",
      ],
    },
    {
      org: "TechTatva'24", word: "TechTatva",
      role: "Organising committee, Conclave, AV and Publicity", when: "Jul to Oct 2024", where: "MIT Manipal",
      points: ["Made reels and posters for registrations and helped bring in speakers and performers. The Proshow sold 1,600+ tickets."],
    },
    {
      org: "Finova, MIT Manipal", word: "Finova",
      role: "Founding member, finance and operations", when: "Oct to Nov 2023", where: "Manipal",
      points: ["Built the club's first budget and helped write its operating framework."],
    },
  ],

  // Waiting on Aniket for the full list (asked 6 Dec 2026). draft: true shows a small "draft" tag.
  workshops: [
    { title: "Finova's first workshops", where: "MIT Manipal", when: "2023", role: "Founding team, finance and operations", draft: true },
  ],

  research: [
    { kind: "Paper", title: "AI risk scoring for 5G security", where: "Samsung PRISM · submitted to IEEE ICC", text: "Score each session for risk, and spend encryption only where it matters. Co-written with the PRISM team." },
  ],

  skills: [
    ["Languages", ["Python", "SQL", "Java", "C", "JavaScript", "TypeScript", "Kotlin"]],
    ["Data and ML", ["Pandas", "NumPy", "scikit-learn", "XGBoost", "Streamlit"]],
    ["Backend", ["Flask", "FastAPI", "Node.js", "MySQL", "REST APIs", "Stripe"]],
    ["AI", ["Google ADK", "Gemini API", "OpenAI API", "Ollama", "LLM agents"]],
    ["Tools", ["Git", "GitHub Actions", "Docker", "pytest", "ffmpeg", "Android Studio"]],
  ],

  education: [
    { school: "Manipal Institute of Technology", what: "B.Tech, Computer Science and Communication Engineering", when: "2023 to 2027", note: "CGPA 8.14. Databases, data structures, operating systems, big data, deep learning, graph analytics." },
    { school: "St. Xavier's Collegiate School, Kolkata", what: "ISC 90.25%, ICSE 97.2%", when: "Until 2023", note: "" },
  ],
};
