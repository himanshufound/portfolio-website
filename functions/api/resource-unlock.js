import { resources } from "../../content/resources.mjs";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
const json = (data, status = 200) => Response.json(data, { status, headers });

export async function onRequestPost({ request, env }) {
  if (request.headers.get("Origin") !== new URL(request.url).origin) {
    return json({ error: "Open the Resources page to unlock this link." }, 403);
  }

  const wantsJson = request.headers.get("Accept") === "application/json";
  const fail = (error, status) => wantsJson
    ? json({ error }, status)
    : new Response(error, { status, headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" } });

  let form;
  try {
    form = await request.formData();
  } catch {
    return fail("Submit the email form on the Resources page.", 400);
  }

  const resource = resources.find(({ slug }) => slug === form.get("resource"));
  if (!resource) return fail("This resource is unavailable.", 404);

  const suppliedEmail = form.get("email");
  const email = typeof suppliedEmail === "string" ? suppliedEmail.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
    return fail("Enter a valid email address.", 400);
  }

  try {
    await env.RESOURCE_EMAILS.prepare(
      "INSERT INTO resource_unlocks (resource, email) VALUES (?, ?) ON CONFLICT(resource, email) DO NOTHING",
    ).bind(resource.slug, email).run();
  } catch {
    return fail("The link couldn’t be unlocked right now. Please try again shortly.", 503);
  }

  if (resource.links) {
    if (wantsJson) return json({ urls: resource.links.map(({ url }) => url) });

    const links = resource.links.map(({ label, url }) => `<li><a href="${url}">${label}</a></li>`).join("");
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Claude Code repositories</title><h1>Claude Code repositories</h1><ul>${links}</ul><p><a href="/resources#skills">Back to resources</a></p></html>`,
      { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } },
    );
  }

  if (wantsJson) return json({ url: resource.url });
  return new Response(null, { status: 303, headers: { ...headers, Location: resource.url } });
}
