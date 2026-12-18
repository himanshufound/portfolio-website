// Dates are original catalog commit dates, not assumed video publication dates.
export const resourceMeta = {
 "cli-anything": {date:"2026-12-15",categories:["AI Agents","Automation"],price:"Open source",keywords:"cli terminal desktop apps software command line"},
 "claude-wrapped": {date:"2026-12-10",categories:["Claude Code","Vibe Coding"],price:"Open source",keywords:"2026 annual recap spotify wrapped tokens sessions local analytics"},
 company: {date:"2026-12-09",categories:["AI Agents","Claude Code"],price:"Open source",keywords:"paperclip org chart ceo codex budgets templates"},
 taste: {date:"2026-12-08",categories:["Vibe Coding","Claude Code"],price:"Open source",keywords:"frontend design UI UX skills"},
 "agent-reach": {date:"2026-12-07", categories:["AI Agents","Automation"], price:"Open source", keywords:"internet web search github youtube"},
 arena: {date:"2026-12-07", categories:["Claude Code","AI Agents"], price:"Open source", keywords:"tournament subagents competition"},
 higgsfield: {date:"2026-12-06", categories:["Video & Animation"], price:"Freemium / paid", affiliate:true, keywords:"cinematic ads video generator"},
 "beomap-lab": {date:"2026-12-06", categories:["Claude Code","Video & Animation"], price:"Open source", keywords:"zelva animated storyboard"},
 "project-nomad": {date:"2026-12-05", categories:["AI Agents","Productivity"], price:"Open source", keywords:"offline survival local AI"},
 "gta-kitty": {date:"2026-12-03", categories:["Automation","Video & Animation"], price:"Open source", keywords:"gaming twitch highlights"},
 phonebox: {date:"2026-12-02", categories:["Vibe Coding","Productivity"], price:"Open source", keywords:"android desktop control"},
 "google-ai-pro": {date:"2026-12-01", categories:["Productivity"], price:"Check provider", keywords:"google gemini coursera course"},
 wifi: {date:"2026-11-30", categories:["Claude Code","Prompts"], price:"Free", keywords:"router wifi troubleshooting"},
 skills: {date:"2026-11-30", categories:["Claude Code","Vibe Coding"], price:"Open source", keywords:"caveman ponytail codegraph tokens"},
 "one-piece": {date:"2026-11-29", categories:["Claude Code","Video & Animation"], price:"Open source", keywords:"don film animation", videos:{Instagram:"https://www.instagram.com/reel/DgUzkaXPDlE/"}}
};

// Verified published destinations from Buffer's externalLink records (2026-12-08).
Object.assign(resourceMeta.higgsfield,{videos:{Instagram:"https://www.instagram.com/reel/DgmjwYGysv5/",YouTube:"https://www.youtube.com/shorts/yq1n8V3tVQY"}});
Object.assign(resourceMeta["beomap-lab"],{videos:{Instagram:"https://www.instagram.com/reel/Dgj4ZudydNu/"}});
Object.assign(resourceMeta["project-nomad"],{videos:{YouTube:"https://www.youtube.com/shorts/9PdfzEM2Oic"}});
Object.assign(resourceMeta["gta-kitty"],{videos:{Instagram:"https://www.instagram.com/reel/DgfxaBYPDtK/"}});
Object.assign(resourceMeta.phonebox,{videos:{Instagram:"https://www.instagram.com/reel/DgeZEQLyhx2/",YouTube:"https://www.youtube.com/shorts/LiZdrTg-y7Y"}});
Object.assign(resourceMeta["google-ai-pro"],{videos:{Instagram:"https://www.instagram.com/reel/DgaxC8ivfqC/"}});
Object.assign(resourceMeta.wifi,{videos:{Instagram:"https://www.instagram.com/reel/DgX1Cc3y3i4/",YouTube:"https://www.youtube.com/shorts/HWz4GA7hQUs"}});
Object.assign(resourceMeta.skills,{videos:{Instagram:"https://www.instagram.com/reel/DgVT3jThgqv/",YouTube:"https://www.youtube.com/shorts/9XJY6yihG0s"}});
resourceMeta["one-piece"].videos.YouTube="https://www.youtube.com/shorts/gZAig33DBs0";
Object.assign(resourceMeta.arena,{videos:{...resourceMeta.arena.videos,Instagram:"https://www.instagram.com/reel/Dgpnz-mSj0M/"}});
Object.assign(resourceMeta["beomap-lab"],{videos:{...resourceMeta["beomap-lab"].videos,YouTube:"https://www.youtube.com/shorts/Mqq3gw6U1Yc"}});

// Resource cards for verified published videos, added 2026-12-18.
Object.assign(resourceMeta, {
  "ecc": {
    "date": "2026-12-18",
    "categories": [
      "Claude Code",
      "AI Agents"
    ],
    "price": "Open source",
    "keywords": "ecc skills",
    "videos": {
      "Instagram": "https://www.instagram.com/reel/DhDL3txABDc/"
    }
  },
  "music": {
    "date": "2026-12-18",
    "categories": [
      "Productivity"
    ],
    "price": "Open source",
    "keywords": "mochy music",
    "videos": {
      "Instagram": "https://www.instagram.com/reel/Dg40qygyzkB/"
    }
  },
  "instagram": {
    "date": "2026-12-18",
    "categories": [
      "Claude Code",
      "Video & Animation"
    ],
    "price": "Open source",
    "keywords": "instagram agent skill",
    "videos": {
      "Instagram": "https://www.instagram.com/reel/Dg2be7_uzT4/",
      "YouTube": "https://www.youtube.com/shorts/L9taWJbW9j0"
    }
  },
  "gsap": {
    "date": "2026-12-18",
    "categories": [
      "Vibe Coding",
      "Video & Animation"
    ],
    "price": "Free",
    "keywords": "gsap showcase",
    "videos": {
      "Instagram": "https://www.instagram.com/reel/Dg7fg5zSNDs/"
    }
  },
  "battle": {
    "date": "2026-12-18",
    "categories": [
      "Vibe Coding",
      "Video & Animation"
    ],
    "price": "Free",
    "keywords": "claude vs. chatgpt: code animation",
    "videos": {
      "Instagram": "https://www.instagram.com/reel/DgsHs-oylpk/",
      "YouTube": "https://www.youtube.com/shorts/0lsp80JgqJQ"
    }
  },
  "animation": {
    "date": "2026-12-18",
    "categories": [
      "Claude Code",
      "Video & Animation"
    ],
    "price": "Open source",
    "keywords": "six claude animation skills",
    "videos": {
      "Instagram": "https://www.instagram.com/reel/DgtLd8wupXT/"
    }
  },
  "town": {
    "date": "2026-12-18",
    "categories": [
      "Claude Code",
      "Video & Animation"
    ],
    "price": "Open source",
    "keywords": "in this town: roblox-style story skill",
    "videos": {
      "Instagram": "https://www.instagram.com/reel/Dgv5YVeSA4F/",
      "YouTube": "https://www.youtube.com/shorts/OXIuMlDU4tE"
    }
  },
  "gojo": {
    "date": "2026-12-18",
    "categories": [
      "Vibe Coding",
      "Video & Animation"
    ],
    "price": "Open source",
    "keywords": "jujutsu kaisen: gojo animation in code",
    "videos": {
      "Instagram": "https://www.instagram.com/reel/DgzgBw9SOuT/"
    }
  }
});

Object.assign(resourceMeta, {"astra-63-showcase":{"date":"2026-12-18","categories":["Vibe Coding","Video & Animation"],"price":"Free","keywords":"astra 6.3 creator demos games animations code showcase","videos":{"Instagram":"https://www.instagram.com/reel/DhFTyCxIFvd/"}}});

// Verified public posts, 2026-12-18.
Object.assign(resourceMeta, {
  "openmausbot": {
    "date": "2026-12-18",
    "categories": [
      "AI Agents",
      "Automation"
    ],
    "price": "Open source",
    "keywords": "openmausbot bots workspaces",
    "videos": {
      "Instagram": "https://www.instagram.com/reel/DhFw2I7s4gb/"
    }
  },
  "png-hidden-message": {
    "date": "2026-12-18",
    "categories": [
      "Vibe Coding"
    ],
    "price": "Free",
    "keywords": "png metadata text chunks",
    "videos": {
      "YouTube": "https://www.youtube.com/shorts/CPFWjzAdFGI"
    }
  }
});
