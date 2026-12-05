async function onRequestGet({ env }) {
  const stats = await env.AMARA_STATS.get("network", "json");

  if (!stats) {
    return Response.json(
      { error: "Statistics not available yet" },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" }
      }
    );
  }

  return Response.json(stats, {
    headers: { "Cache-Control": "no-store" }
  });
}

async function onRequestPost({ request, env }) {
  const authorization = request.headers.get("Authorization");

  if (authorization !== `Bearer ${env.STATS_SECRET}`) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  let data;

  try {
    data = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON" },
      { status: 400 }
    );
  }

  const { servers, users } = data;

  if (
    !Number.isSafeInteger(servers) ||
    !Number.isSafeInteger(users) ||
    servers < 0 ||
    users < 0
  ) {
    return Response.json(
      { error: "Invalid statistics data" },
      { status: 400 }
    );
  }

  const stats = {
    servers,
    users,
    updatedAt: new Date().toISOString()
  };

  await env.AMARA_STATS.put("network", JSON.stringify(stats));

  return Response.json({ success: true });
}

export { onRequestGet, onRequestPost };
