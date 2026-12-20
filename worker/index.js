const cors = (request, env) => {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGIN || "").split(",").map(x=>x.trim()).filter(Boolean);
  const ok = allowed.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : (allowed[0] || "null"),
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,X-Admin-Token",
    "Vary": "Origin"
  };
};
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json",...headers}});
const clean=s=>String(s??"").trim();
function valid(p){
 if(!clean(p.squadName)||!clean(p.captainName)||!/^[0-9]{10}$/.test(clean(p.phone))||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean(p.email)))return false;
 if(!Array.isArray(p.players)||p.players.length!==4)return false;
 if(p.players.some(x=>!clean(x.ign)||!clean(x.uid)))return false;
 return p.consent===true;
}
export default {
 async fetch(request,env){
  const headers=cors(request,env);if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
  const url=new URL(request.url);
  if(url.pathname==="/api/health")return json({ok:true,service:"DAKOR registration API"},200,headers);
  if(url.pathname==="/api/register"&&request.method==="POST"){
   try{
    const p=await request.json();if(!valid(p))return json({error:"Please complete all fields correctly and accept the rules."},400,headers);
    const id="DAK-"+crypto.randomUUID().replaceAll("-","").slice(0,10).toUpperCase();
    const now=new Date().toISOString();
    const summary=p.players.map((x,i)=>`P${i+1}: ${clean(x.ign)} (${clean(x.uid)})`).join(" | ");
    await env.DB.prepare("INSERT INTO registrations (registration_id,squad_name,captain_name,phone,email,players_json,players_summary,created_at,status) VALUES (?,?,?,?,?,?,?,?,?)")
     .bind(id,clean(p.squadName),clean(p.captainName),clean(p.phone),clean(p.email),JSON.stringify(p.players),summary,now,"REGISTERED").run();
    if(env.SHEETS_WEB_APP_URL&&env.SHEETS_SYNC_SECRET){
     try{await fetch(env.SHEETS_WEB_APP_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({secret:env.SHEETS_SYNC_SECRET,registrationId:id,squadName:clean(p.squadName),captainName:clean(p.captainName),phone:clean(p.phone),email:clean(p.email),players:p.players,createdAt:now,status:"REGISTERED"})})}catch(e){/* database remains source of truth; sync can be retried */}}
    return json({success:true,registrationId:id},201,headers);
   }catch(e){return json({error:"Could not save registration. Please try again."},500,headers)}
  }
  if(url.pathname==="/api/admin/registrations"&&request.method==="GET"){
   if(!env.ADMIN_TOKEN||request.headers.get("X-Admin-Token")!==env.ADMIN_TOKEN)return json({error:"Unauthorized"},401,headers);
   const {results=[]}=await env.DB.prepare("SELECT registration_id,squad_name,captain_name,phone,email,players_summary,created_at,status FROM registrations ORDER BY created_at DESC").all();
   return json({registrations:results},200,headers);
  }
  return json({error:"Not found"},404,headers);
 }
};