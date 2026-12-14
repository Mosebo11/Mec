/* MEC demo application. Data is stored in localStorage, not a server/database. */
(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const KEYS = {members:"mec_demo_members_v1", messages:"mec_demo_messages_v1", media:"mec_demo_media_v1"};
  const today = () => new Date().toISOString().slice(0,10);
  const seedMedia = [
    {id:"mec-1",title:"MEC: Movement for Economic Change",type:"news",description:"An introduction to the Movement for Economic Change and its public role in Lesotho.",date:"2026-12-01",status:"published",image:"https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=900&q=80"},
    {id:"mec-2",title:"Economic opportunity and job creation",type:"announcement",description:"Public discussion around employment, enterprise development and economic opportunity.",date:"2026-11-18",status:"published",image:"https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80"},
    {id:"mec-3",title:"Agriculture and food security",type:"news",description:"A look at the importance of agriculture and stronger local food production.",date:"2026-10-26",status:"published",image:"https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80"}
  ];
  function read(key, fallback=[]) { try { const v=JSON.parse(localStorage.getItem(key)); return Array.isArray(v)?v:fallback; } catch { return fallback; } }
  function save(key, value) { localStorage.setItem(key,JSON.stringify(value)); }
  let members=read(KEYS.members), messages=read(KEYS.messages), media=read(KEYS.media,seedMedia);
  if(!localStorage.getItem(KEYS.media)) save(KEYS.media,media);
  let activeFilter="all",toastTimer;
  const escapeHTML = value => String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const showToast = message => { const el=$("#toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2600); };
  const fmtDate = d => { if(!d)return "—"; const date=new Date(d+"T00:00:00"); return isNaN(date)?d:date.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}); };

  // Public navigation
  $("#year").textContent=new Date().getFullYear();
  $("#menuToggle").addEventListener("click",()=>{const nav=$("#mainNav"),open=nav.classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(open));});
  $$("#mainNav a").forEach(a=>a.addEventListener("click",()=>{$("#mainNav").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false");}));
  const navObserver = new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){$$(".nav-link").forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+e.target.id));}}),{rootMargin:"-35% 0px -55% 0px"});
  $$(".page").forEach(s=>navObserver.observe(s));

  // Date validation and age hint
  const dob=$("#memberDob"); dob.max=today();

  // Member registration includes real contact fields instead of generating a fake number.
  $("#joinForm").addEventListener("submit",e=>{
    e.preventDefault(); const form=e.currentTarget;
    if(!form.reportValidity())return;
    const data=Object.fromEntries(new FormData(form).entries());
    if(new Date(data.dob)>new Date(today()+"T23:59:59")){ $("#joinFeedback").textContent="Date of birth cannot be in the future."; return; }
    const record={id:"MEC-"+Date.now().toString().slice(-8),...data,date:today(),status:"New"};
    delete record.consent; members.unshift(record); save(KEYS.members,members);
    form.reset(); $("#joinFeedback").textContent="Thank you. Your membership enquiry has been saved in this browser demo.";
    showToast("Membership enquiry saved locally.");
  });

  $("#contactForm").addEventListener("submit",e=>{
    e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;
    const data=Object.fromEntries(new FormData(form).entries());
    messages.unshift({id:"MSG-"+Date.now(),...data,date:today()});save(KEYS.messages,messages);
    form.reset();$("#contactFeedback").textContent="Thank you. Your message has been saved in this browser demo.";showToast("Message saved locally.");
  });

  // Public media gallery
  function renderPublicMedia(){
    const visible=media.filter(m=>m.status==="published"&&(activeFilter==="all"||m.type===activeFilter));
    $("#mediaCount").textContent=visible.length+" item"+(visible.length===1?"":"s");
    $("#publicMedia").innerHTML=visible.length?visible.map(m=>`<article class="news-card"><div class="news-image" style="background-image:url('${escapeHTML(m.image||"https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=900&q=80")}')"><span class="news-tag">${escapeHTML(m.type)}</span></div><div class="news-body"><span class="news-date">${fmtDate(m.date)}</span><h3>${escapeHTML(m.title)}</h3><p>${escapeHTML(m.description)}</p><span class="news-read">MEC UPDATE ↗</span></div></article>`).join(""):`<div class="empty-state">No published items in this category yet.</div>`;
  }
  $$("#mediaFilters button").forEach(b=>b.addEventListener("click",()=>{$$("#mediaFilters button").forEach(x=>x.classList.remove("active"));b.classList.add("active");activeFilter=b.dataset.filter;renderPublicMedia();}));
  renderPublicMedia();

  // Modal helpers
  function openModal(id){const m=$("#"+id);m.classList.add("open");m.setAttribute("aria-hidden","false");}
  function closeModal(id){const m=$("#"+id);m.classList.remove("open");m.setAttribute("aria-hidden","true");}
  $$("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal(b.dataset.close)));
  $$(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModal(m.id);}));
  document.addEventListener("keydown",e=>{if(e.key==="Escape")$$(".modal-backdrop.open").forEach(m=>closeModal(m.id));});

  // Demo admin login. This is intentionally only a UI demonstration.
  $("#loginForm").addEventListener("submit",e=>{
    e.preventDefault();
    if($("#adminUser").value==="admin"&&$("#adminPass").value==="mecdemo2026"){
      closeModal("loginModal");$("#adminShell").classList.add("open");$("#adminShell").setAttribute("aria-hidden","false");document.body.style.overflow="hidden";refreshAdmin();
    }else $("#loginError").textContent="Incorrect demo username or password.";
  });
  function logout(){ $("#adminShell").classList.remove("open");$("#adminShell").setAttribute("aria-hidden","true");document.body.style.overflow="";$("#loginForm").reset(); }
  $("#logoutBtn").addEventListener("click",logout);
  $$('a[href="#admin"],.admin-nav').forEach(a=>a.addEventListener("click",e=>{e.preventDefault();openModal("loginModal");}));
  $$("[data-panel]").forEach(b=>b.addEventListener("click",()=>switchPanel(b.dataset.panel)));
  $$("[data-goto]").forEach(b=>b.addEventListener("click",()=>switchPanel(b.dataset.goto)));
  const panelTitles={overview:"Overview",members:"Members",messages:"Messages",mediaAdmin:"Media library"};
  function switchPanel(name){$$(".admin-panel").forEach(p=>p.classList.remove("active"));$("#panel-"+name).classList.add("active");$$(".side-link").forEach(b=>b.classList.toggle("selected",b.dataset.panel===name));$("#adminPageTitle").textContent=panelTitles[name];}
  function refreshAdmin(){ $("#adminDate").textContent=new Date().toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"});$("#statMembers").textContent=members.length;$("#statMessages").textContent=messages.length;$("#statMedia").textContent=media.length;const month=new Date().toISOString().slice(0,7);$("#statNew").textContent=members.filter(m=>(m.date||"").startsWith(month)).length;$("#sideMemberCount").textContent=members.length;$("#sideMessageCount").textContent=messages.length;renderRecent();renderMembers();renderMessages();renderMediaAdmin();}
  function renderRecent(){const rows=members.slice(0,5);$("#recentMembers").innerHTML=rows.length?rows.map(m=>`<tr><td><strong>${escapeHTML(m.firstName)} ${escapeHTML(m.lastName)}</strong></td><td>${escapeHTML(m.district)}</td><td>${fmtDate(m.date)}</td></tr>`).join(""):`<tr><td colspan="3">No member submissions yet.</td></tr>`;}
  function renderMembers(){const q=$("#memberSearch").value.toLowerCase(),district=$("#districtFilter").value;const filtered=members.filter(m=>{const hay=[m.firstName,m.lastName,m.phone,m.email,m.district,m.constituency,m.id].join(" ").toLowerCase();return hay.includes(q)&&(!district||m.district===district);});$("#membersTable").innerHTML=filtered.length?filtered.map(m=>`<tr><td><strong>${escapeHTML(m.firstName)} ${escapeHTML(m.lastName)}</strong><br><small>${escapeHTML(m.id)}</small></td><td>${escapeHTML(m.phone)}<br>${escapeHTML(m.email||"—")}</td><td>${escapeHTML(m.district)}</td><td>${fmtDate(m.date)}</td><td><button class="table-action" data-view-member="${escapeHTML(m.id)}">View</button><button class="table-action danger" data-delete-member="${escapeHTML(m.id)}">Delete</button></td></tr>`).join(""):`<tr><td colspan="5">No matching member records.</td></tr>`;$("#memberResults").textContent=`Showing ${filtered.length} of ${members.length} records`;$$("[data-view-member]").forEach(b=>b.addEventListener("click",()=>viewMember(b.dataset.viewMember)));$$("[data-delete-member]").forEach(b=>b.addEventListener("click",()=>deleteMember(b.dataset.deleteMember)));}
  $("#memberSearch").addEventListener("input",renderMembers);$("#districtFilter").addEventListener("change",renderMembers);
  function viewMember(id){const m=members.find(x=>x.id===id);if(!m)return;const labels={id:"Membership reference",firstName:"First name",lastName:"Last name",dob:"Date of birth",gender:"Gender",idNumber:"National ID",occupation:"Occupation",district:"District",constituency:"Constituency",address:"Village / area",phone:"Mobile number",altPhone:"Alternative phone",email:"Email",contactMethod:"Preferred contact",contactTime:"Best time",emergencyName:"Alternate contact",emergencyPhone:"Alternate phone",emergencyRelation:"Relationship",date:"Submitted"};$("#memberDetails").innerHTML=Object.entries(labels).filter(([k])=>m[k]).map(([k,label])=>`<div class="detail-item"><small>${label}</small><b>${escapeHTML(m[k])}</b></div>`).join("");openModal("memberModal");}
  function deleteMember(id){if(!confirm("Delete this member record from this browser?"))return;members=members.filter(m=>m.id!==id);save(KEYS.members,members);refreshAdmin();showToast("Member record deleted.");}
  function renderMessages(){$("#messagesTable").innerHTML=messages.length?messages.map(m=>`<tr><td><strong>${escapeHTML(m.name)}</strong></td><td>${escapeHTML(m.replyTo)}</td><td>${escapeHTML(m.subject)}</td><td>${fmtDate(m.date)}</td><td><button class="table-action" data-read-message="${escapeHTML(m.id)}">Read</button><button class="table-action danger" data-delete-message="${escapeHTML(m.id)}">Delete</button></td></tr>`).join(""):`<tr><td colspan="5">No messages received.</td></tr>`;$$("[data-read-message]").forEach(b=>b.addEventListener("click",()=>{const m=messages.find(x=>x.id===b.dataset.readMessage);if(m)alert(`From: ${m.name}\nContact: ${m.replyTo}\nSubject: ${m.subject}\n\n${m.message}`);}));$$("[data-delete-message]").forEach(b=>b.addEventListener("click",()=>{if(confirm("Delete this message?")){messages=messages.filter(m=>m.id!==b.dataset.deleteMessage);save(KEYS.messages,messages);refreshAdmin();showToast("Message deleted.");}}));}
  function renderMediaAdmin(){$("#mediaAdminGrid").innerHTML=media.length?media.map(m=>`<article class="media-admin-card"><span class="badge-status">${escapeHTML(m.status)}</span><h4>${escapeHTML(m.title)}</h4><p>${escapeHTML(m.type)} · ${fmtDate(m.date)}</p><p>${escapeHTML(m.description)}</p><div class="admin-actions"><button data-edit-media="${escapeHTML(m.id)}">Edit</button><button data-delete-media="${escapeHTML(m.id)}">Delete</button></div></article>`).join(""):`<div class="empty-state">No media items yet.</div>`;$$("[data-edit-media]").forEach(b=>b.addEventListener("click",()=>editMedia(b.dataset.editMedia)));$$("[data-delete-media]").forEach(b=>b.addEventListener("click",()=>{if(confirm("Delete this media item?")){media=media.filter(m=>m.id!==b.dataset.deleteMedia);save(KEYS.media,media);refreshAdmin();renderPublicMedia();showToast("Media item deleted.");}}));}
  $("#addMediaBtn").addEventListener("click",()=>{ $("#mediaForm").reset();$("#mediaForm [name=id]").value="";$("#mediaModalTitle").textContent="Add media item";openModal("mediaModal");});
  function editMedia(id){const m=media.find(x=>x.id===id);if(!m)return;const f=$("#mediaForm");Object.entries(m).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v;});$("#mediaModalTitle").textContent="Edit media item";openModal("mediaModal");}
  $("#mediaForm").addEventListener("submit",e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget).entries());const item={...data,id:data.id||"mec-"+Date.now(),date:data.id?(media.find(m=>m.id===data.id)?.date||today()):today()};if(data.id)media=media.map(m=>m.id===data.id?item:m);else media.unshift(item);save(KEYS.media,media);closeModal("mediaModal");refreshAdmin();renderPublicMedia();showToast("Media item saved.");});

  // CSV export with proper quoting for spreadsheet use.
  function downloadCSV(filename,rows){if(!rows.length){showToast("There is no data to export.");return;}const cols=[...new Set(rows.flatMap(r=>Object.keys(r)))];const quote=v=>'"'+String(v??"").replace(/"/g,'""')+'"';const csv=[cols.map(quote).join(","),...rows.map(r=>cols.map(c=>quote(r[c])).join(","))].join("\r\n");const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8;"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);showToast("CSV export started.");}
  $("#exportMembers").addEventListener("click",()=>downloadCSV("mec-members.csv",members));
  $("#exportMessages").addEventListener("click",()=>downloadCSV("mec-messages.csv",messages));
})();