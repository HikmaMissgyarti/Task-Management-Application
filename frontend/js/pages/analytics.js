export function renderAnalytics(root,state) {
  const tasks=state.tasks||[], total=tasks.length;
  const completed=tasks.filter(t=>t.status==="completed").length;
  const progress=tasks.filter(t=>t.status==="in_progress").length;
  const todo=tasks.filter(t=>t.status==="todo").length;
  const rate=total?Math.round(completed/total*100):0;
  const projects=state.projects||[];
  const projectStats=projects.map(p=>{const list=tasks.filter(t=>String(t.project_id)===String(p.id));const done=list.filter(t=>t.status==="completed").length;return {...p,total:list.length,done,progress:list.filter(t=>t.status==="in_progress").length,todo:list.filter(t=>t.status==="todo").length,rate:list.length?Math.round(done/list.length*100):0};});
  const lastDays=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return d;});
  const created=lastDays.map(d=>tasks.filter(t=>sameDate(t.created_at,d)).length);
  const finished=lastDays.map(d=>tasks.filter(t=>t.completed_at&&sameDate(t.completed_at,d)).length);
  const max=Math.max(1,...created,...finished);
  root.innerHTML=`<div class="flex items-start justify-between gap-3 flex-wrap"><div><h1 class="page-title">Analytics</h1><p class="page-subtitle">See your progress. Find your rhythm.</p></div><span class="secondary-btn">Last 7 days</span></div>
    <section class="stat-grid">
      ${stat("Total tasks",total,`${projects.length} projects`,"▣","purple-bg")}
      ${stat("Completed",completed,`${rate}% completion rate`,"✓","green-bg")}
      ${stat("In progress",progress,"Moving things forward","◷","yellow-bg")}
      ${stat("On-time rate",rate+"%","Based on completed tasks","↗","pink-bg")}
    </section>
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-3">
      <section class="card p-5 xl:col-span-2"><h3 class="font-extrabold text-sm">Task activity</h3><p class="text-[9px] text-slate-400 mt-1">Task created and completed in the last 7 days</p>
      <div class="analytics-chart">${lastDays.map((d,i)=>`<div class="chart-group"><div class="chart-bar" style="height:${created[i]/max*78}%"></div><div class="chart-bar alt" style="height:${finished[i]/max*78}%"></div><span class="chart-label">${d.toLocaleDateString("id-ID",{day:"numeric",month:"short"})}</span></div>`).join("")}</div>
      <div class="flex gap-4 mt-7 text-[9px] text-slate-400"><span>● Created</span><span class="text-purple-700">● Completed</span></div></section>
      <section class="card p-5"><h3 class="font-extrabold text-sm">A little more clarity.</h3><p class="text-[9px] text-slate-400 mt-1">${total} tasks, one shared direction.</p>
        <div class="flex h-3 rounded-full overflow-hidden mt-5 bg-slate-100"><div style="width:${total?completed/total*100:0}%;background:#9AB9A4"></div><div style="width:${total?progress/total*100:0}%;background:#E7C58D"></div><div style="width:${total?todo/total*100:0}%;background:#B7A0D7"></div></div>
        ${legend("Completed",completed,total,"#9AB9A4")}${legend("In progress",progress,total,"#E7C58D")}${legend("To do",todo,total,"#B7A0D7")}
      </section>
    </div>
    <section class="card p-5 mt-3"><div class="flex justify-between items-center mb-4"><h3 class="font-extrabold text-sm">Project performance</h3><span class="text-[9px] text-slate-400">All projects</span></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Project</th><th>Total</th><th>Completed</th><th>In progress</th><th>To do</th><th>Completion</th></tr></thead><tbody>
      ${projectStats.map(p=>`<tr><td><span class="inline-block w-2 h-2 rounded-full mr-2" style="background:${safeColor(p.color)}"></span>${esc(p.name)}</td><td>${p.total}</td><td>${p.done}</td><td>${p.progress}</td><td>${p.todo}</td><td><div class="flex items-center gap-2"><div class="bar-track flex-1"><div class="bar-fill" style="width:${p.rate}%"></div></div><span>${p.rate}%</span></div></td></tr>`).join("")||`<tr><td colspan="6"><div class="empty-state">Belum ada project.</div></td></tr>`}
      </tbody></table></div></section>`;
}
function stat(a,b,c,d,e){return `<div class="card stat-card"><div><div class="stat-label">${a}</div><div class="stat-value">${b}</div><div class="stat-note">${c}</div></div><div class="stat-icon ${e}">${d}</div></div>`;}
function legend(name,n,total,color){return `<div class="flex items-center justify-between mt-4 text-[10px]"><span><i class="inline-block w-2 h-2 rounded-full mr-2" style="background:${color}"></i>${name}</span><b>${n} <span class="font-normal text-slate-400">${total?Math.round(n/total*100):0}%</span></b></div>`;}
function sameDate(a,b){const d=new Date(a);return d.getFullYear()===b.getFullYear()&&d.getMonth()===b.getMonth()&&d.getDate()===b.getDate();}
function safeColor(c){return /^#[0-9A-Fa-f]{6}$/.test(c||"")?c:"#A78BFA";}
function esc(v=""){return window.nebulaEscape(v);}
