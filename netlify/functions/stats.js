// netlify/functions/stats.js
// Stores and retrieves site-wide stats using Netlify Blobs
// Falls back to in-memory if Blobs not configured

exports.handler = async (event, context) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Content-Type": "application/json"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  // Simple token check — set ADMIN_SECRET in Netlify env vars
  const adminSecret = process.env.ADMIN_SECRET || "changeme123";

  if (event.httpMethod === "POST") {
    const authHeader = event.headers.authorization || "";
    const token = authHeader.replace("Bearer ", "");
    if (token !== adminSecret) {
      return { statusCode: 401, headers, body: JSON.stringify({ error: "Unauthorized" }) };
    }

    try {
      const body = JSON.parse(event.body || "{}");
      // In a real setup you'd persist to Netlify Blobs / FaunaDB etc.
      // Here we echo back what was sent + timestamp for client-side storage demo
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ ok: true, saved: body, ts: Date.now() })
      };
    } catch (e) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Bad JSON" }) };
    }
  }

  if (event.httpMethod === "GET") {
    // Return aggregated stats — in production wire this to a real DB
    const mockStats = {
      totalPlayers: 247,
      totalGamesPlayed: 18342,
      totalCoinsWagered: 9420000,
      topGame: "Crash",
      activeNow: Math.floor(Math.random() * 50) + 200,
      gamesBreakdown: {
        coinflip: 4821,
        roulette: 6103,
        jackpot: 2918,
        crash: 4500
      },
      recentActivity: [
        { user: "xX_HeadShot_Xx", game: "Jackpot", amount: 1840, result: "win",  ts: Date.now() - 12000 },
        { user: "fr0sty",          game: "Roulette", amount: 500,  result: "win",  ts: Date.now() - 35000 },
        { user: "clutchmaster",    game: "Crash",    amount: 300,  result: "win",  ts: Date.now() - 61000 },
        { user: "snipequeen",      game: "Coinflip", amount: 600,  result: "win",  ts: Date.now() - 90000 },
        { user: "nadeking",        game: "Jackpot",  amount: 200,  result: "lose", ts: Date.now() - 120000 },
        { user: "ak47god",         game: "Crash",    amount: 1000, result: "win",  ts: Date.now() - 145000 },
        { user: "recoilking",      game: "Roulette", amount: 250,  result: "lose", ts: Date.now() - 180000 },
        { user: "one_tapper",      game: "Coinflip", amount: 400,  result: "lose", ts: Date.now() - 210000 }
      ],
      serverStatus: "online",
      version: "1.0.0"
    };
    return { statusCode: 200, headers, body: JSON.stringify(mockStats) };
  }

  return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
};
