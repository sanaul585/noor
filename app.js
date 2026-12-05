let firebaseReady=!!window.NMAFirebase; window.addEventListener("nma-firebase-ready",()=>{firebaseReady=true;});
const KEY="noorAcademySettings",STUD="noorAcademyStudents",defaults={phone:"917309331280",upi:"",payee:"Noor-e-Ain Madani Academy",courses:[["Madani Qaida","Bunyadi Taleem",500,"Monthly"],["Nazra Quran","Sahi Padhne ki Taleem",700,"Monthly"],["Tajweed","Quran ko behtareen tarteeb se padhna",800,"Monthly"],["Duayein & Islamic Taleem","Deeni zindagi ki behtari ke liye",500,"Monthly"]],times:[["Subah","10:00 a.m. – 11:00 a.m."],["Dopahar","2:00 p.m. – 3:00 p.m."],["Raat","9:30 p.m. – 10:30 p.m."]]};
let cfg=load(KEY,defaults),students=load(STUD,[]),slides=[],slide=0,timer;
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||JSON.parse(JSON.stringify(d))}catch(e){return JSON.parse(JSON.stringify(d))}}function save(k,v){localStorage.setItem(k,JSON.stringify(v))}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}function money(n){return "₹"+Number(n||0).toLocaleString("en-IN")}
function showPublic(){document.getElementById("admin").classList.remove("active");document.getElementById("public").style.display="block";document.getElementById("footer").style.display="block";window.scrollTo(0,0);render()}
function openAdmin(){document.getElementById("public").style.display="none";document.getElementById("footer").style.display="none";document.getElementById("admin").classList.add("active");window.scrollTo(0,0)}
function closeModal(id){document.getElementById(id).classList.remove("open")}function modal(id){document.getElementById(id).classList.add("open")}
function render(){document.getElementById("phoneText").textContent=cfg.phone.replace(/^91/,"");document.getElementById("wa").href="https://wa.me/"+cfg.phone.replace(/\\D/g,"");document.getElementById("courseCards").innerHTML=cfg.courses.map((c,i)=>`<div class="card course"><div class="ico">${["۞","📖","☪","🤲"][i%4]}</div><h3>${esc(c[0])}</h3><p>${esc(c[1])}</p><div class="fee">${money(c[2])} / ${esc(c[3])}</div><button class="btn" onclick="register(${i})">Select & Register</button></div>`).join("");document.getElementById("timeCards").innerHTML=cfg.times.map(t=>`<div class="card slot"><div>☀️</div><h3>${esc(t[0])}</h3><b>${esc(t[1])}</b></div>`).join("");fillOptions()}
function fillOptions(i){let s=document.getElementById("courseSel");s.innerHTML='<option value="">Choose course</option>'+cfg.courses.map((c,n)=>`<option value="${n}">${esc(c[0])} — ${money(c[2])}/${esc(c[3])}</option>`).join("");if(i!==undefined)s.value=i;document.getElementById("batch").innerHTML='<option value="">Choose batch</option>'+cfg.times.map(t=>`<option>${esc(t[0])} (${esc(t[1])})</option>`).join("")}
function register(i){document.getElementById("regForm").reset();document.getElementById("regResult").classList.add("hidden");document.getElementById("regForm").classList.remove("hidden");fillOptions(i);modal("regModal")}
async function submitReg(e){e.preventDefault();if(!firebaseReady||!window.NMAFirebase)return alert("Database connection abhi tayyar nahi hai. Thodi der baad dobara koshish karein.");let c=cfg.courses[+document.getElementById("courseSel").value];if(!c)return alert("Please select a course.");let mode=document.getElementById("mode").value,addr=document.getElementById("address").value.trim();if(mode==="Offline"&&!addr)return alert("Please enter address for offline classes.");let s={name:document.getElementById("name").value.trim(),age:Number(document.getElementById("age").value),mobile:document.getElementById("mobile").value.trim(),email:document.getElementById("email").value.trim(),guardian:document.getElementById("guardian").value.trim(),city:document.getElementById("city").value.trim(),education:document.getElementById("education").value.trim(),course:c[0],mode,batch:document.getElementById("batch").value,address:addr,fee:c[2],feeType:c[3],admission:"Pending",payment:"Unpaid",utr:"",registrationDate:new Date().toISOString()};let btn=e.submitter;try{if(btn){btn.disabled=true;btn.textContent="Saving registration...";}let result=await window.NMAFirebase.registerStudent(s);s.roll=result.roll;s.id=result.id;s.date=s.registrationDate;regForm.classList.add("hidden");regResult.classList.remove("hidden");window.lastRegistration=s;regResult.innerHTML=`<h3>Registration successful!</h3><p>Your unique Student ID:</p><div class="roll">${esc(s.roll)}</div><p>${esc(s.name)} • ${esc(s.course)}<br>Registration date: ${new Date(s.registrationDate).toLocaleDateString("en-IN")}<br>Admission: Pending<br>Payment: <b>Unpaid</b><br>Fee: ${money(s.fee)} / ${esc(s.feeType)}</p><button class="btn" onclick="receiptFromData(window.lastRegistration)">Download Registration Receipt</button> <button class="btn gold" onclick="payNew('${s.roll}',${Number(s.fee)})">Pay Fee (Optional)</button><p class="hint">Registration is complete. You may pay the fee later.</p>`;}catch(err){console.error("Firebase registration failed:",err);alert("Registration save nahi ho saka: "+(err.code||err.message||"Firebase error")+". Firebase Firestore Rules aur database setup check karein.");}finally{if(btn){btn.disabled=false;btn.textContent="Submit Registration";}}}
function receiptFromData(s){let txt=`NOOR-E-AIN MADANI ACADEMY\nSTUDENT REGISTRATION RECEIPT\n\nStudent ID: ${s.roll}\nName: ${s.name}\nMobile: ${s.mobile}\nCourse: ${s.course}\nMode: ${s.mode}\nBatch: ${s.batch}\nRegistration date: ${new Date(s.registrationDate).toLocaleDateString("en-IN")}\nFee: ${money(s.fee)} / ${s.feeType}\nPayment: Unpaid\n\nRegistration receipt only; not proof of fee payment.`;let a=document.createElement("a"),u=URL.createObjectURL(new Blob([txt],{type:"text/plain"}));a.href=u;a.download=s.roll+"-receipt.txt";a.click();URL.revokeObjectURL(u)}
function payNew(roll,fee){if(!cfg.upi)return alert("Academy's UPI ID is not configured. Contact the academy or pay later.");let q=new URLSearchParams({pa:cfg.upi,pn:cfg.payee,am:fee,cu:"INR",tn:"Fee "+roll,tr:roll});location.href="upi://pay?"+q.toString()}
function studentPortal(){rollLookup.value="";phoneLookup.value="";portalResult.innerHTML="";modal("portalModal")}
function lookup(){let r=rollLookup.value.trim().toUpperCase(),p=phoneLookup.value.replace(/\\D/g,""),s=students.find(x=>x.roll===r&&x.mobile.replace(/\\D/g,"")===p);if(!s){portalResult.innerHTML='<p style="color:#a33">Student not found. Check your ID and mobile number.</p>';return}portalResult.innerHTML=`<div class="success"><h3>${esc(s.name)}</h3><div class="roll">${s.roll}</div><p>Course: ${esc(s.course)}<br>Mode: ${esc(s.mode)}<br>Batch: ${esc(s.batch)}<br>Fee: ${money(s.fee)}<br>Admission: <b>${s.admission}</b><br>Payment: <b>${s.payment}</b></p><button class="btn" onclick="receipt('${s.roll}')">Download Receipt</button> ${s.payment!=="Paid"?`<button class="btn gold" onclick="pay('${s.roll}')">Pay Fee via UPI</button>`:""}</div>`}
function pay(r){let s=students.find(x=>x.roll===r);if(!cfg.upi)return alert("Academy's UPI ID is not configured. Contact the academy.");let q=new URLSearchParams({pa:cfg.upi,pn:cfg.payee,am:s.fee,cu:"INR",tn:"Fee "+s.roll,tr:s.roll});location.href="upi://pay?"+q.toString();setTimeout(()=>{let u=prompt("After paying, enter UPI UTR / transaction reference. Leave blank if you will share it later.");if(u){s.utr=u;save(STUD,students);alert("Reference submitted. Admin will verify before marking Paid.")}},1200)}
function receipt(r){let s=students.find(x=>x.roll===r);let txt=`NOOR-E-AIN MADANI ACADEMY\\nSTUDENT REGISTRATION RECEIPT\\n\\nStudent ID: ${s.roll}\\nName: ${s.name}\\nMobile: ${s.mobile}\\nCourse: ${s.course}\\nMode: ${s.mode}\\nBatch: ${s.batch}\\nFee: ${money(s.fee)} / ${s.feeType}\\nAdmission: ${s.admission}\\nPayment: ${s.payment}\\n\\nThis is not proof of fee payment.`;let a=document.createElement("a"),u=URL.createObjectURL(new Blob([txt],{type:"text/plain"}));a.href=u;a.download=s.roll+"-receipt.txt";a.click();URL.revokeObjectURL(u)}
async function loginAdmin(){try{if(!firebaseReady||!window.NMAFirebase)throw new Error("Firebase abhi load nahi hua.");await window.NMAFirebase.adminLogin(au.value.trim(),ap.value);login.classList.add("hidden");dash.classList.remove("hidden");await renderAdmin()}catch(err){loginErr.textContent="Login failed: "+(err.code||err.message||"Check admin email/password and Firebase Authentication.");}}
async function logoutAdmin(){try{if(window.NMAFirebase)await window.NMAFirebase.adminLogout()}catch(e){}dash.classList.add("hidden");login.classList.remove("hidden");ap.value=""}
function tab(id,b){
  document.querySelectorAll("#dash .panel").forEach(x=>{
    x.classList.add("hidden");
  });

  const selected = document.getElementById(id);

  if(selected){
    selected.classList.remove("hidden");
  }

  document.querySelectorAll("#dash .tab").forEach(x=>{
    x.classList.remove("active");
  });

  if(b){
    b.classList.add("active");
  }
}
async function renderAdmin(){
  try {
    students = await window.NMAFirebase.getStudents();
    renderStudents();
  } catch(e) {
    console.error("STUDENTS ERROR:", e);
    alert("Students Error: " + (e.code || e.message));
    return;
  }

  try {
    let remote = await window.NMAFirebase.getSettings();
    if(remote.phone) cfg.phone = remote.phone;
    if(remote.upi) cfg.upi = remote.upi;
    if(remote.payee) cfg.payee = remote.payee;
  } catch(e) {
    console.error("SETTINGS ERROR:", e);
    alert("Settings Error: " + (e.code || e.message));
  }

  renderCourses();
  setPhone.value = cfg.phone;
  setUpi.value = cfg.upi;
  setPayee.value = cfg.payee;
  renderBannerList();
}async function renderAdmin(){
  try {
    students = await window.NMAFirebase.getStudents();
    renderStudents();
  } catch(e) {
    console.error("STUDENTS ERROR:", e);
    alert("Students Error: " + (e.code || e.message));
    return;
  }

  try {
    let remote = await window.NMAFirebase.getSettings();
    if(remote.phone) cfg.phone = remote.phone;
    if(remote.upi) cfg.upi = remote.upi;
    if(remote.payee) cfg.payee = remote.payee;
  } catch(e) {
    console.error("SETTINGS ERROR:", e);
    alert("Settings Error: " + (e.code || e.message));
  }

  renderCourses();
  setPhone.value = cfg.phone;
  setUpi.value = cfg.upi;
  setPayee.value = cfg.payee;
  renderBannerList();
}async function renderAdmin(){
  try {
    students = await window.NMAFirebase.getStudents();
    renderStudents();
  } catch(e) {
    console.error("STUDENTS ERROR:", e);
    alert("Students Error: " + (e.code || e.message));
    return;
  }

  try {
    let remote = await window.NMAFirebase.getSettings();
    if(remote.phone) cfg.phone = remote.phone;
    if(remote.upi) cfg.upi = remote.upi;
    if(remote.payee) cfg.payee = remote.payee;
  } catch(e) {
    console.error("SETTINGS ERROR:", e);
    alert("Settings Error: " + (e.code || e.message));
  }

  renderCourses();
  setPhone.value = cfg.phone;
  setUpi.value = cfg.upi;
  setPayee.value = cfg.payee;
  renderBannerList();
}async function renderAdmin(){
  try {
    students = await window.NMAFirebase.getStudents();
    renderStudents();
  } catch(e) {
    console.error("STUDENTS ERROR:", e);
    alert("Students Error: " + (e.code || e.message));
    return;
  }

  try {
    let remote = await window.NMAFirebase.getSettings();
    if(remote.phone) cfg.phone = remote.phone;
    if(remote.upi) cfg.upi = remote.upi;
    if(remote.payee) cfg.payee = remote.payee;
  } catch(e) {
    console.error("SETTINGS ERROR:", e);
    alert("Settings Error: " + (e.code || e.message));
  }

  renderCourses();
  setPhone.value = cfg.phone;
  setUpi.value = cfg.upi;
  setPayee.value = cfg.payee;
  renderBannerList();
}
function renderStudents(){let q=(search.value||"").toLowerCase();studentRows.innerHTML=students.filter(s=>(s.name+s.mobile+s.roll).toLowerCase().includes(q)).map(s=>`<tr><td>${s.roll}</td><td>${esc(s.name)}<br>${esc(s.mobile)}</td><td>${esc(s.course)}<br>${esc(s.mode)}</td><td>${money(s.fee)}</td><td>${s.registrationDate?new Date(s.registrationDate).toLocaleDateString("en-IN"):"—"}</td><td><select onchange="changeStatus('${s.roll}','admission',this.value)"><option ${(s.admissionStatus||s.admission)==="Pending"?"selected":""}>Pending</option><option ${(s.admissionStatus||s.admission)==="Approved"?"selected":""}>Approved</option><option ${(s.admissionStatus||s.admission)==="Rejected"?"selected":""}>Rejected</option></select></td><td><select onchange="changeStatus('${s.roll}','payment',this.value)"><option ${(s.paymentStatus||s.payment)==="Unpaid"?"selected":""}>Unpaid</option><option ${(s.paymentStatus||s.payment)==="Partial"?"selected":""}>Partial</option><option ${(s.paymentStatus||s.payment)==="Pending Verification"?"selected":""}>Pending Verification</option><option ${(s.paymentStatus||s.payment)==="Paid"?"selected":""}>Paid</option></select><br><small>${esc(s.utr)}</small></td></tr>`).join("")||'<tr><td colspan="6">No registrations yet.</td></tr>'}
async function changeStatus(r,k,v){let s=students.find(x=>x.roll===r);if(!s)return;s[k]=v;let key=k==="payment"?"paymentStatus":"admissionStatus";try{await window.NMAFirebase.updateStudent(s.id,{[key]:v});}catch(e){alert("Status update failed: "+(e.code||e.message));}}
function renderCourses(){courseManage.innerHTML=cfg.courses.map((c,i)=>`<div class="card"><div class="row"><input id="n${i}" value="${esc(c[0])}"><input id="d${i}" value="${esc(c[1])}"><input id="f${i}" type="number" value="${c[2]}"><select id="t${i}"><option ${c[3]==="Monthly"?"selected":""}>Monthly</option><option ${c[3]==="One-time"?"selected":""}>One-time</option><option ${c[3]==="Quarterly"?"selected":""}>Quarterly</option></select></div><button class="btn" onclick="saveCourse(${i})">Save</button> <button class="btn" style="background:#a33" onclick="delCourse(${i})">Delete</button></div>`).join("")}
function saveCourse(i){cfg.courses[i]=[document.getElementById("n"+i).value,document.getElementById("d"+i).value,+document.getElementById("f"+i).value,document.getElementById("t"+i).value];save(KEY,cfg);renderCourses();render()}
function addCourse(){if(!cn.value.trim())return alert("Enter course name");cfg.courses.push([cn.value,cd.value,+cf.value,ct.value]);save(KEY,cfg);cn.value=cd.value=cf.value="";renderCourses();render()}
function delCourse(i){if(confirm("Delete course?")){cfg.courses.splice(i,1);save(KEY,cfg);renderCourses();render()}}
function saveSettings(){cfg.phone=setPhone.value.replace(/\\s/g,"");cfg.upi=setUpi.value.trim();cfg.payee=setPayee.value.trim();save(KEY,cfg);render();alert("Settings saved in this browser.")}
function exportCSV(){let cols=["roll","name","mobile","course","mode","batch","fee","admission","payment","utr"];let csv=[cols.join(","),...students.map(s=>cols.map(k=>'"'+String(s[k]||"").replace(/"/g,'""')+'"').join(","))].join("\\n");let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="academy-students.csv";a.click()}
function db(){return new Promise((ok,no)=>{let r=indexedDB.open("NMA_Banners",1);r.onupgradeneeded=()=>r.result.createObjectStore("images",{keyPath:"id",autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function banners(){let d=await db();return new Promise(ok=>{let r=d.transaction("images").objectStore("images").getAll();r.onsuccess=()=>ok(r.result)})}
function resize(file){return new Promise(ok=>{let im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{let k=Math.min(1,1600/im.width),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);c.toBlob(b=>{URL.revokeObjectURL(u);ok(b||file)},"image/jpeg",.8)};im.src=u})}
async function uploadBanners(){let files=[...bannerFiles.files];if(!files.length)return alert("Choose images first.");let d=await db(),tx=d.transaction("images","readwrite"),st=tx.objectStore("images");for(let f of files)if(f.type.startsWith("image/"))st.add({blob:await resize(f),title:f.name});tx.oncomplete=async()=>{bannerFiles.value="";bannerMsg.textContent="Images uploaded.";await renderBannerList();await renderSlider()}}
async function renderBannerList(){let arr=await banners();bannerList.innerHTML=arr.map(x=>`<div><img src="${URL.createObjectURL(x.blob)}"><p>${esc(x.title)} <button class="btn" onclick="deleteBanner(${x.id})">Delete</button></p></div>`).join("")||"<p>No uploaded banners. Default poster is shown.</p>"}
async function deleteBanner(id){let d=await db(),tx=d.transaction("images","readwrite");tx.objectStore("images").delete(id);tx.oncomplete=async()=>{await renderBannerList();await renderSlider()}}
async function renderSlider(){let arr=await banners();slides=arr.map(x=>({url:URL.createObjectURL(x.blob),title:x.title}));if(!slides.length)slides=[{url:"assets/academy-poster.jpg",title:"Noor-e-Ain Madani Academy"}];slide=0;document.getElementById("slides").innerHTML=slides.map(x=>`<div class="slide"><img src="${x.url}"><div class="caption">${esc(x.title)}</div></div>`).join("");updateSlide();if(timer)clearInterval(timer);timer=setInterval(()=>move(1),4500)}
function updateSlide(){document.getElementById("slides").style.transform=`translateX(-${slide*100}%)`}function move(n){slide=(slide+n+slides.length)%slides.length;updateSlide()}
render();renderSlider();
