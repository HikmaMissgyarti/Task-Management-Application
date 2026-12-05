export function renderCalendar(root,state) {
  const now = new Date();
  let year=now.getFullYear(), month=now.getMonth();
  function draw(){
    const first=new Date(year,month,1), start=(first.getDay()+6)%7, days=new Date(year,month+1,0).getDate();
    const monthName=new Intl.DateTimeFormat("id-ID",{month:"long",year:"numeric"}).format(first);
    const cells=[];
    for(let i=0;i<start;i++)cells.push(`<div class="calendar-cell"></div>`);
    for(let day=1;day<=days;day++){
      const date=new Date(year,month,day);
      const items=(state.tasks||[]).filter(t=>t.due_date&&sameDate(t.due_date,date));
      cells.push(`<div class="calendar-cell"><div class="calendar-day ${sameDate(date,now)?"text-purple-600":""}">${day}</div>${items.slice(0,3).map(t=>`<button class="calendar-event ${t.priority==="high"?"high":t.status==="completed"?"completed":""}" data-task="${t.id}" title="${esc(t.title)}">${esc(t.title)}</button>`).join("")}</div>`);
    }
    const todayTasks=(state.tasks||[]).filter(t=>t.due_date&&sameDate(t.due_date,now));
    root.innerHTML=`<div class="flex items-start justify-between gap-3 flex-wrap mb-5"><div><h1 class="page-title">Calendar</h1><p class="page-subtitle">A little planning. A lot more breathing room.</p></div><button class="primary-btn" id="calendar-new">＋ New task</button></div>
      <div class="calendar-layout"><section class="card p-4"><div class="flex items-center justify-between mb-4"><div class="flex items-center gap-3"><h2 class="font-extrabold text-base">${monthName}</h2><button class="secondary-btn" id="prev-month">‹</button><button class="secondary-btn" id="next-month">›</button></div><button class="secondary-btn" id="today-btn">Today</button></div>
      <div class="calendar-grid text-center text-[9px] text-slate-400 font-bold mb-1">${["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map(x=>`<div class="py-2">${x}</div>`).join("")}</div><div class="calendar-grid border-t border-l border-[#F0EFF4]">${cells.join("")}</div></section>
      <aside class="card p-4"><h3 class="font-extrabold text-sm">${new Intl.DateTimeFormat("id-ID",{weekday:"long",day:"numeric",month:"long"}).format(now)}</h3><p class="text-[9px] text-slate-400 mt-1 mb-4">${todayTasks.length} task dijadwalkan hari ini</p>
      ${todayTasks.map(t=>`<div class="rounded-lg p-3 mb-2 bg-[#F1EBFF]"><div class="text-[10px] font-bold">${esc(t.title)}</div><div class="text-[9px] text-slate-400 mt-1">${esc(t.project_name||"Personal task")}</div></div>`).join("")||`<div class="empty-state">Tidak ada task due hari ini.</div>`}
      <div class="mt-6 rounded-xl bg-[#F4F0FF] p-4"><div class="text-purple-600 text-lg">✓</div><b class="text-[11px]">Leave room for the unexpected.</b><p class="text-[9px] text-slate-400 mt-1">A lighter schedule makes space for your best work.</p></div></aside></div>`;
    root.querySelector("#prev-month").onclick=()=>{month--;if(month<0){month=11;year--;}draw();};
    root.querySelector("#next-month").onclick=()=>{month++;if(month>11){month=0;year++;}draw();};
    root.querySelector("#today-btn").onclick=()=>{year=now.getFullYear();month=now.getMonth();draw();};
    root.querySelector("#calendar-new").onclick=()=>window.nebulaTaskModal();
    root.querySelectorAll("[data-task]").forEach(b=>b.onclick=()=>window.nebulaTaskModal(state.tasks.find(t=>String(t.id)===b.dataset.task)));
  }
  draw();
}
function sameDate(a,b){const d=new Date(a);return d.getFullYear()===b.getFullYear()&&d.getMonth()===b.getMonth()&&d.getDate()===b.getDate();}
function esc(v=""){return window.nebulaEscape(v);}
