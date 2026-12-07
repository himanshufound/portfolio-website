export async function onRequestGet({env}){
 try {const {results}=await env.RESOURCE_EMAILS.prepare("SELECT resource, COUNT(DISTINCT visitor) AS clicks FROM library_events WHERE kind='click' AND created_at>=datetime('now','-7 days') GROUP BY resource ORDER BY clicks DESC LIMIT 100").all();return Response.json({results},{headers:{"Cache-Control":"public,max-age=60"}});}catch{return Response.json({results:[]},{headers:{"Cache-Control":"no-store"}});}
}
