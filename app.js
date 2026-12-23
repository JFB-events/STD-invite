
const $=id=>document.getElementById(id),
  DEADLINE=Date.parse("2027-04-05T23:59:00+09:30"),
  WEDDING=Date.parse("2027-08-05T00:00:00+09:30"),
  L={coming:"Coming",declined:"Not coming",pending:"Pending"},
  ord={coming:0,pending:1,declined:2};
let att=null,sub=false,busy=false,db=null,rows=[],isAdmin=false,realtimeChannel=null;
document.body.style.overflow="hidden";

/* images */
$("bk").style.backgroundImage=`url(${IMG.b})`;
$("tblImg").setAttribute("href",IMG.t);
document.querySelectorAll("img[data-logo]").forEach(i=>i.src=IMG.l);
document.querySelectorAll(".door i").forEach(e=>e.style.backgroundImage=`url(${IMG.p})`);


/* intro: couple photo → stained-glass double doors → doors swing open onto the invitation */
const intro=$("intro");let st=0,io;
function startReveal(){if(io)return;io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll(".rv").forEach(el=>io.observe(el))}
function openUp(){if(st)return;st=1;intro.classList.add("s1");setTimeout(unravel,1900)}
function unravel(){if(st!==1)return;st=2;intro.classList.add("s2");document.body.style.overflow="";startReveal();setTimeout(()=>{if(st===2)intro.classList.add("gone")},2100)}
intro.addEventListener("click",openUp);
function shutEnv(r){   // declined: the doors close again
  st=3;document.body.style.overflow="hidden";$("shutBox").hidden=false;
  intro.classList.remove("s2","gone");intro.classList.add("shut");
  $("envMsg").textContent="We're so sorry you can't make it — you'll be in our hearts on the day.";
  deliver(r,$("envSend"));
}


/* dress code swatches */
const SWI={"#482653":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAABdWlDQ1BJQ0MgUHJvZmlsZQAAeJx1kT1Lw1AUhp9Wi1IrDjqIOHRQcWhBFMRR6+BSRKqCVZcmNq3QpCFJEXEVXBwEB9HFr8F/oKvgqiAIiiDi7OjXIhLPbYUWaW+4OQ/vve/h5A0EkwXddJvHwbQ8JzWViC6kF6Mtr7QRIUyIcEZ37YmZmSQN19c9AVXv4qpX43t1V9tK1tUh0Co8qtuOJyzTkFzzbMXbwl16PrMifCQcc2RA4WulaxV+UZyr8IdiZy41CUHVM5qrYa2G9bxjCg8K95mFkv43j/qSSNaan5XaI7sXlxRTJIiiUWKVAh5xqZZkVt83VPZNUxSPLm+bdRxx5MiLNyZqSbpmpRqiZ+UpsK5y/5+na4wMV7pHEhB69v33fmjZhZ8d3/8+9v2fE2h6gkur6i9KTmOfou9Utb5D6NiE86uqpu3BxRZ0P9oZJ1OWmmQHDQPezqA9DZ23EF6qZPV3zukDzG3IL7qB/QMYkPsdy7+iTWfeaAw8RQAAAFJJREFUeNrtzzENADAIADCYGLTw49/LVHCQtA6aXROXvThOQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAYN8HocMBQRi0dw0AAAAASUVORK5CYII=","#7D321D":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAABdWlDQ1BJQ0MgUHJvZmlsZQAAeJx1kT1Lw1AUhp9Wi1IrDjqIOHRQcWhBFMRR6+BSRKqCVZcmNq3QpCFJEXEVXBwEB9HFr8F/oKvgqiAIiiDi7OjXIhLPbYUWaW+4OQ/vve/h5A0EkwXddJvHwbQ8JzWViC6kF6Mtr7QRIUyIcEZ37YmZmSQN19c9AVXv4qpX43t1V9tK1tUh0Co8qtuOJyzTkFzzbMXbwl16PrMifCQcc2RA4WulaxV+UZyr8IdiZy41CUHVM5qrYa2G9bxjCg8K95mFkv43j/qSSNaan5XaI7sXlxRTJIiiUWKVAh5xqZZkVt83VPZNUxSPLm+bdRxx5MiLNyZqSbpmpRqiZ+UpsK5y/5+na4wMV7pHEhB69v33fmjZhZ8d3/8+9v2fE2h6gkur6i9KTmOfou9Utb5D6NiE86uqpu3BxRZ0P9oZJ1OWmmQHDQPezqA9DZ23EF6qZPV3zukDzG3IL7qB/QMYkPsdy7+iTWfeaAw8RQAAAFFJREFUeNrtzzENADAIADCYD0zgD+9TwUHSOmhOV1z24jgBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQGBfR+09gFMtxdqHgAAAABJRU5ErkJggg==","#A47E2B":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAABdWlDQ1BJQ0MgUHJvZmlsZQAAeJx1kT1Lw1AUhp9Wi1IrDjqIOHRQcWhBFMRR6+BSRKqCVZcmNq3QpCFJEXEVXBwEB9HFr8F/oKvgqiAIiiDi7OjXIhLPbYUWaW+4OQ/vve/h5A0EkwXddJvHwbQ8JzWViC6kF6Mtr7QRIUyIcEZ37YmZmSQN19c9AVXv4qpX43t1V9tK1tUh0Co8qtuOJyzTkFzzbMXbwl16PrMifCQcc2RA4WulaxV+UZyr8IdiZy41CUHVM5qrYa2G9bxjCg8K95mFkv43j/qSSNaan5XaI7sXlxRTJIiiUWKVAh5xqZZkVt83VPZNUxSPLm+bdRxx5MiLNyZqSbpmpRqiZ+UpsK5y/5+na4wMV7pHEhB69v33fmjZhZ8d3/8+9v2fE2h6gkur6i9KTmOfou9Utb5D6NiE86uqpu3BxRZ0P9oZJ1OWmmQHDQPezqA9DZ23EF6qZPV3zukDzG3IL7qB/QMYkPsdy7+iTWfeaAw8RQAAAFFJREFUeNrtzzENADAIADCYHTyiBqFTwUHSOmhOV1z24jgBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQGBfR8FxAHNKnrcFQAAAABJRU5ErkJggg==","#753F22":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAABdWlDQ1BJQ0MgUHJvZmlsZQAAeJx1kT1Lw1AUhp9Wi1IrDjqIOHRQcWhBFMRR6+BSRKqCVZcmNq3QpCFJEXEVXBwEB9HFr8F/oKvgqiAIiiDi7OjXIhLPbYUWaW+4OQ/vve/h5A0EkwXddJvHwbQ8JzWViC6kF6Mtr7QRIUyIcEZ37YmZmSQN19c9AVXv4qpX43t1V9tK1tUh0Co8qtuOJyzTkFzzbMXbwl16PrMifCQcc2RA4WulaxV+UZyr8IdiZy41CUHVM5qrYa2G9bxjCg8K95mFkv43j/qSSNaan5XaI7sXlxRTJIiiUWKVAh5xqZZkVt83VPZNUxSPLm+bdRxx5MiLNyZqSbpmpRqiZ+UpsK5y/5+na4wMV7pHEhB69v33fmjZhZ8d3/8+9v2fE2h6gkur6i9KTmOfou9Utb5D6NiE86uqpu3BxRZ0P9oZJ1OWmmQHDQPezqA9DZ23EF6qZPV3zukDzG3IL7qB/QMYkPsdy7+iTWfeaAw8RQAAAFFJREFUeNrtzzENADAIADCYFIygCv9TwUHSOmhOV1z24jgBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQGBfR+XcwFWopnzNwAAAABJRU5ErkJggg==","#986872":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAABdWlDQ1BJQ0MgUHJvZmlsZQAAeJx1kT1Lw1AUhp9Wi1IrDjqIOHRQcWhBFMRR6+BSRKqCVZcmNq3QpCFJEXEVXBwEB9HFr8F/oKvgqiAIiiDi7OjXIhLPbYUWaW+4OQ/vve/h5A0EkwXddJvHwbQ8JzWViC6kF6Mtr7QRIUyIcEZ37YmZmSQN19c9AVXv4qpX43t1V9tK1tUh0Co8qtuOJyzTkFzzbMXbwl16PrMifCQcc2RA4WulaxV+UZyr8IdiZy41CUHVM5qrYa2G9bxjCg8K95mFkv43j/qSSNaan5XaI7sXlxRTJIiiUWKVAh5xqZZkVt83VPZNUxSPLm+bdRxx5MiLNyZqSbpmpRqiZ+UpsK5y/5+na4wMV7pHEhB69v33fmjZhZ8d3/8+9v2fE2h6gkur6i9KTmOfou9Utb5D6NiE86uqpu3BxRZ0P9oZJ1OWmmQHDQPezqA9DZ23EF6qZPV3zukDzG3IL7qB/QMYkPsdy7+iTWfeaAw8RQAAAFFJREFUeNrtzzENADAIADCYWm7UIHcqOEhaB82pjsteHCcgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICCw7wP+wQHy0NRquQAAAABJRU5ErkJggg=="};
$("sw").innerHTML=[["Amethyst","#482653"],["Terracotta","#7D321D"],["Mustard","#A47E2B"],["Cinnamon","#753F22"],["Dusty Rose","#986872"]]
  .map(([n,h])=>`<div class="w-[5.5rem]"><img class="sw mx-auto" alt="${n} colour swatch ${h}" src="${SWI[h]}"><p class="f text-lg g2 mt-2 leading-tight">${n}</p><p class="text-[.7rem] opacity-90 tracking-wider">${h}</p></div>`).join("");

/* Countdown and RSVP deadline — Adelaide and Alice Springs are both ACST on these dates. */
function chk(){
  const open=Date.now()<=DEADLINE;
  $("closedBox").hidden=open;
  $("formWrap").hidden=!open||sub;
  $("formWrap").inert=!open||sub;
}
function tick(){
  const d=WEDDING-Date.now();
  if(d<=0){$("cd").innerHTML='<p class="f text-3xl italic g2 col-span-4">Today, we are united.</p>';}
  else{
    const v=[["Days",Math.floor(d/864e5)],["Hours",Math.floor(d/36e5)%24],["Mins",Math.floor(d/6e4)%60],["Secs",Math.floor(d/1e3)%60]];
    $("cd").innerHTML=v.map(([l,n])=>`<div class="panel !p-3"><p class="f text-3xl g2" style="font-variant-numeric:tabular-nums">${n}</p><p class="label !mb-0 !tracking-[.12em] !text-[.6rem]">${l}</p></div>`).join("");
  }
  chk();
}
tick();setInterval(tick,1000);

/* Shared RSVP database connection. The public anon key is designed for browser use;
   database permissions are enforced by Supabase Row Level Security. */
const cfg=window.APP_CONFIG||{};
const configured=Boolean(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&
  !String(cfg.SUPABASE_URL).includes("YOUR-PROJECT")&&
  !String(cfg.SUPABASE_ANON_KEY).includes("YOUR-ANON-KEY"));
if(configured&&window.supabase?.createClient){
  db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
}

const err=t=>$("err").textContent=t;
function localDate(){
  const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Darwin",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
  const v=Object.fromEntries(p.map(x=>[x.type,x.value]));
  return `${v.year}-${v.month}-${v.day}`;
}
function resetForm(){
  att=null;
  ["bYes","bNo"].forEach(i=>$(i).classList.remove("on"));
  $("contact").hidden=$("sure").hidden=true;
  err("");
}
function pick(a){
  const n=$("nm").value.trim();
  if(!n){err("Please enter your name first.");$("nm").focus();return;}
  err("");att=a;
  $("bYes").classList.toggle("on",a==="yes");
  $("bNo").classList.toggle("on",a==="no");
  $("contact").hidden=a!=="yes";
  $("sure").hidden=a!=="no";
}
$("bYes").onclick=()=>pick("yes");
$("bNo").onclick=()=>pick("no");
$("sNo").onclick=resetForm;

function rsvpErrorMessage(error){
  const message=String(error?.message||error||"");
  if(/already been received|already been recorded|already submitted/i.test(message))
    return "We have already received an RSVP under that name. Please contact JB & FM directly if you need to change it.";
  if(/Failed to fetch|NetworkError|Load failed/i.test(message))
    return "We couldn't connect to the RSVP service. Please check your internet connection and try again.";
  return "We couldn't save your RSVP just now. Please try again, or contact JB & FM directly.";
}
async function saveRSVP(r){
  if(!db)throw new Error("The RSVP service has not been connected yet.");
  const {data,error}=await db.rpc("submit_rsvp",{
    p_name:r.name,
    p_status:r.att==="yes"?"coming":"declined",
    p_email:r.email||null,
    p_phone:r.phone||null
  });
  if(error)throw error;
  return data;
}
$("go").onclick=async()=>{
  if(busy)return;
  const r={name:$("nm").value.trim(),att:"yes",email:$("em").value.trim(),phone:$("ph").value.trim()};
  if(!r.name)return err("Please enter your name.");
  if(!/^\S+@\S+\.\S+$/.test(r.email))return err("Please enter a valid email address.");
  if(r.phone.replace(/\D/g,"").length<8)return err("Please enter a valid phone number.");
  if(!db)return err("The RSVP system is not connected yet. Please contact JB & FM directly.");
  busy=true;$("go").disabled=true;$("go").textContent="Submitting…";err("");
  try{
    await saveRSVP(r);
    sub=true;chk();$("dn").textContent=r.name;$("done").hidden=false;
    $("done").scrollIntoView({behavior:"smooth",block:"center"});
  }catch(e){err(rsvpErrorMessage(e));}
  finally{busy=false;$("go").disabled=false;$("go").textContent="Submit RSVP";}
};
$("sYes").onclick=async()=>{
  if(busy)return;
  const r={name:$("nm").value.trim(),att:"no"};
  if(!r.name)return err("Please enter your name.");
  if(!db)return err("The RSVP system is not connected yet. Please contact JB & FM directly.");
  busy=true;$("sYes").disabled=true;err("");
  try{
    await saveRSVP(r);
    sub=true;chk();shutEnv(r);
  }catch(e){err(rsvpErrorMessage(e));}
  finally{busy=false;$("sYes").disabled=false;}
};
function shutEnv(r){
  st=3;document.body.style.overflow="hidden";
  $("shutBox").hidden=false;
  intro.classList.remove("s2","gone");intro.classList.add("shut");
  $("envMsg").textContent="We're so sorry you can't make it — you'll be in our hearts on the day. Your response has been recorded.";
  $("envSend").replaceChildren();
}

/* Host dashboard authentication and guest management. */
const hostPill=$("hostPill"),adm=$("adm"),loginPanel=$("loginPanel"),adminPanel=$("adminPanel");
hostPill.hidden=false;
hostPill.style.zIndex="60";
hostPill.addEventListener("click",()=>{
  adm.hidden=false;
  if(st<2){st=2;intro.classList.add("s1","s2","gone");document.body.style.overflow="";startReveal();}
  setTimeout(()=>adm.scrollIntoView({behavior:"smooth",block:"start"}),30);
});
const note=t=>$("admNote").textContent=t;
function showLoggedOut(message=""){
  isAdmin=false;loginPanel.hidden=false;adminPanel.hidden=true;
  if(message)$("loginNote").textContent=message;
}
function showLoggedIn(){
  isAdmin=true;loginPanel.hidden=true;adminPanel.hidden=false;
  $("loginNote").textContent="";
  loadRows();subscribeRows();
}
function subscribeRows(){
  if(!db||!isAdmin)return;
  if(realtimeChannel)db.removeChannel(realtimeChannel);
  realtimeChannel=db.channel("jb-fm-rsvp-updates")
    .on("postgres_changes",{event:"*",schema:"public",table:"rsvps"},()=>{if(isAdmin)loadRows();})
    .subscribe();
}
async function verifyAdmin(user){
  if(!user||!db)return false;
  const {data,error}=await db.from("admin_users").select("user_id").eq("user_id",user.id).maybeSingle();
  if(error||!data)return false;
  return true;
}
async function handleLogin(){
  if(!db){$("loginNote").textContent="Add your Supabase project URL and anon key to config.js, then reload the page.";return;}
  const email=$("hostEmail").value.trim(),password=$("hostPassword").value;
  if(!email||!password){$("loginNote").textContent="Enter your host email and password.";return;}
  $("loginBtn").disabled=true;$("loginNote").textContent="Signing in…";
  const {data,error}=await db.auth.signInWithPassword({email,password});
  $("loginBtn").disabled=false;
  if(error){$("loginNote").textContent="Sign-in failed. Check your email and password.";return;}
  if(!(await verifyAdmin(data.user))){
    await db.auth.signOut();
    $("loginNote").textContent="This account does not have host dashboard access.";
    return;
  }
  showLoggedIn();
}
$("loginBtn").onclick=handleLogin;
$("hostPassword").addEventListener("keydown",e=>{if(e.key==="Enter")handleLogin();});
$("logoutBtn").onclick=async()=>{
  isAdmin=false;
  if(db&&realtimeChannel){await db.removeChannel(realtimeChannel);realtimeChannel=null;}
  if(db)await db.auth.signOut();
  showLoggedOut("You have signed out.");
};
$("refreshBtn").onclick=loadRows;

async function loadRows(){
  if(!db||!isAdmin)return;
  note("Loading guest list…");
  const {data,error}=await db.from("rsvps").select("id,name,status,email,phone,responded_at,created_at").order("name",{ascending:true});
  if(error){note("Could not load the guest list. Check the Supabase table and access policies.");return;}
  rows=data||[];paint();note(`${rows.length} guest record${rows.length===1?"":"s"} loaded.`);
}
function paint(){
  const c=k=>rows.filter(r=>r.status===k).length;
  $("stats").innerHTML=[["Coming",c("coming")],["Not coming",c("declined")],["Pending",c("pending")]]
    .map(([l,n])=>`<div class="panel !p-3"><p class="f text-3xl g2">${n}</p><p class="label !mb-0 !tracking-[.12em] !text-[.6rem]">${l}</p></div>`).join("");
  $("list").replaceChildren();
  [...rows].sort((a,b)=>ord[a.status]-ord[b.status]||String(a.name).localeCompare(String(b.name))).forEach(r=>{
    const d=document.createElement("div");d.className="panel !p-3 flex items-center gap-2";
    const info=document.createElement("div");info.className="flex-1 min-w-0";
    const name=document.createElement("p");name.className="g2 font-normal truncate";name.textContent=r.name;
    const details=document.createElement("p");details.className="text-xs opacity-80";
    details.textContent=[r.email,r.phone,r.responded_at?`RSVP: ${r.responded_at}`:""].filter(Boolean).join(" · ")||"No contact details";
    info.append(name,details);
    const sel=document.createElement("select");sel.className="fld !min-h-11 !w-auto !py-1 text-sm";sel.setAttribute("aria-label","Status for "+r.name);
    Object.entries(L).forEach(([k,v])=>sel.add(new Option(v,k)));sel.value=r.status;
    sel.onchange=async()=>{
      sel.disabled=true;
      const next=sel.value;
      const update={status:next,responded_at:next==="pending"?null:(r.responded_at||localDate())};
      const {error}=await db.from("rsvps").update(update).eq("id",r.id);
      sel.disabled=false;
      if(error){note("Could not update this guest. Please refresh and try again.");sel.value=r.status;return;}
      r.status=next;r.responded_at=update.responded_at;paint();note("Guest status updated.");
    };
    const del=document.createElement("button");del.className="btn !min-h-11 !px-3";del.textContent="×";del.setAttribute("aria-label","Remove "+r.name);
    del.onclick=async()=>{
      if(del.dataset.confirm!=="yes"){del.dataset.confirm="yes";del.textContent="Sure?";setTimeout(()=>{del.dataset.confirm="";del.textContent="×"},3000);return;}
      del.disabled=true;
      const {error}=await db.from("rsvps").delete().eq("id",r.id);
      if(error){note("Could not remove this guest.");del.disabled=false;return;}
      rows=rows.filter(x=>x.id!==r.id);paint();note("Guest removed.");
    };
    d.append(info,sel,del);$("list").append(d);
  });
}
function parseOldRsvp(line){
  const m=line.match(/\[RSVP\]\s*([^|]*)\|\s*(YES|NO)\s*\|\s*([^|]*)\|\s*([^|]*)\|?\s*([^|\s]*)/i);
  if(!m)return null;
  return {name:m[1].trim(),status:/YES/i.test(m[2])?"coming":"declined",email:m[3].trim(),phone:m[4].trim(),responded_at:m[5]||localDate()};
}
$("addBtn").onclick=async()=>{
  if(!isAdmin)return;
  const lines=$("addTxt").value.split("\n").map(s=>s.trim()).filter(Boolean);
  if(!lines.length){note("Enter one or more guest names first.");return;}
  let added=0,skipped=0;
  $("addBtn").disabled=true;
  for(const line of lines){
    const parsed=parseOldRsvp(line);
    const rec=parsed||{name:line,status:"pending",email:null,phone:null,responded_at:null};
    if(!rec.name||rec.name.length>100){skipped++;continue;}
    const {error}=await db.from("rsvps").insert({name:rec.name,status:rec.status,email:rec.email||null,phone:rec.phone||null,responded_at:rec.responded_at||null});
    if(error){if(error.code==="23505")skipped++;else{note("Some records could not be added. Check the database connection and try again.");}}
    else added++;
  }
  $("addBtn").disabled=false;$("addTxt").value="";
  await loadRows();note(`${added} added${skipped?`; ${skipped} duplicate/invalid entries skipped`:""}.`);
};
$("exp").onclick=()=>{
  if(!isAdmin)return;
  const cell=value=>{
    let v=String(value??"");
    if(/^[=+\-@]/.test(v)||/^0\d/.test(v)||v.startsWith("+"))v="'"+v;
    return '"'+v.replace(/"/g,'""')+'"';
  };
  const csv="\ufeff"+["Name,Status,Email,Phone,Responded"].concat(
    [...rows].sort((a,b)=>ord[a.status]-ord[b.status]||String(a.name).localeCompare(String(b.name)))
      .map(r=>[cell(r.name),cell(L[r.status]||r.status),cell(r.email),cell(r.phone),cell(r.responded_at)].join(","))
  ).join("\r\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="JB-FM-wedding-RSVPs.csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
};

/* Restore a valid existing host session on page load. */
(async()=>{
  if(!configured||!db){showLoggedOut("Host dashboard is not connected yet. Configure config.js first.");return;}
  try{
    const {data:{session}}=await db.auth.getSession();
    if(session&&await verifyAdmin(session.user))showLoggedIn();
    else showLoggedOut();
  }catch(_){showLoggedOut("Could not verify the host session.");}
})();
