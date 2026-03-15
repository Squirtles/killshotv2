// netlify/functions/auth.js
// Validates admin password and returns a session token
// Set ADMIN_PASSWORD and ADMIN_SECRET in Netlify environment variables

exports.handler = async (event, context) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  try {
    const { password } = JSON.parse(event.body || "{}");
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
    const adminSecret   = process.env.ADMIN_SECRET   || "changeme123";

    if (password === adminPassword) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          ok: true,
          token: adminSecret,
          message: "Authenticated"
        })
      };
    } else {
      // Artificial delay to slow brute force
      await new Promise(r => setTimeout(r, 800));
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ ok: false, message: "Invalid password" })
      };
    }
  } catch (e) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Bad request" }) };
  }
};
