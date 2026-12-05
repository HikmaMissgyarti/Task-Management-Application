import { post, put, del } from "../api.js";
const esc = value => window.nebulaEscape(value);
const label = s => s==="in_progress"?"In progress":s==="completed"?"Completed":"To do";
const pill = s => s==="in_progress"?"pill-progress":s==="completed"?"pill-completed":"pill-todo";

export function renderTasks(root,state) {
  let tasks = [...(state.tasks||[])];
  if(state.projectFilter) tasks=tasks.filter(t=>String(t.project_id)===String(state.projectFilter));
  if(state.search) tasks=tasks.filter(t=>(t.title||"").toLowerCase().includes(state.search)||(t.description||"").toLowerCase().includes(state.search));
  root.innerHTML = `
    <div class="flex items-start justify-between gap-3 flex-wrap"><div><h1 class="page-title">My tasks</h1><p class="page-subtitle">A clear view of what's next, and space to focus.</p></div><button class="primary-btn" id="task-create">＋ New task</button></div>
    <section class="stat-grid">
      ${mini("Open tasks",tasks.filter(t=>t.status!=="completed").length,"Assigned to you","▣","purple-bg")}
      ${mini("Due today",tasks.filter(t=>t.due_date && sameDay(t.due_date)).length,"Your next priorities","◷","yellow-bg")}
      ${mini("High priority",tasks.filter(t=>t.priority==="high"&&t.status!=="completed").length,"Give these a little focus","↗","pink-bg")}
      ${mini("Completed",tasks.filter(t=>t.status==="completed").length,"Across your workspace","✓","green-bg")}
    </section>
    <section class="card p-4">
      <div class="flex items-center justify-between gap-3 flex-wrap mb-3"><div class="toolbar-row"><button class="secondary-btn" id="filter-open">Open · ${tasks.filter(t=>t.status!=="completed").length}</button><button class="secondary-btn" id="filter-done">Completed · ${tasks.filter(t=>t.status==="completed").length}</button><button class="secondary-btn" id="filter-all">All tasks</button></div>
      <div class="toolbar-row"><select id="status-filter" class="select-field" style="width:130px"><option value="">All status</option><option value="todo">To do</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select><select id="priority-filter" class="select-field" style="width:130px"><option value="">All priority</option><option>high</option><option>medium</option><option>low</option></select></div></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Task</th><th>Project</th><th>Status</th><th>Priority</th><th>Due</th><th>Actions</th></tr></thead><tbody id="task-table-body">
      ${tasks.map(t=>row(t)).join("") || `<tr><td colspan="6"><div class="empty-state">Belum ada task. Klik New task untuk membuat task pertamamu.</div></td></tr>`}
      </tbody></table></div>
    </section>`;
  let view="all";
  const apply=()=>{ let list=[...(state.tasks||[])]; if(state.projectFilter)list=list.filter(t=>String(t.project_id)===String(state.projectFilter)); if(state.search)list=list.filter(t=>(t.title||"").toLowerCase().includes(state.search)||(t.description||"").toLowerCase().includes(state.search)); if(view==="open")list=list.filter(t=>t.status!=="completed");if(view==="done")list=list.filter(t=>t.status==="completed");const s=root.querySelector("#status-filter").value,p=root.querySelector("#priority-filter").value;if(s)list=list.filter(t=>t.status===s);if(p)list=list.filter(t=>t.priority===p);root.querySelector("#task-table-body").innerHTML=list.map(row).join("")||`<tr><td colspan="6"><div class="empty-state">Tidak ada task yang cocok.</div></td></tr>`;bindRows();};
  root.querySelector("#filter-open").onclick=()=>{view="open";apply();};
  root.querySelector("#filter-done").onclick=()=>{view="done";apply();};
  root.querySelector("#filter-all").onclick=()=>{view="all";apply();};
  root.querySelector("#status-filter").onchange=apply;root.querySelector("#priority-filter").onchange=apply;
  root.querySelector("#task-create").onclick=()=>window.nebulaTaskModal();
  function bindRows(){root.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>window.nebulaTaskModal(state.tasks.find(t=>String(t.id)===b.dataset.edit)));root.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(!confirm("Hapus task ini?"))return;try{await del(`/tasks/${b.dataset.delete}`);window.nebulaToast("Task dihapus");await window.nebulaRefresh();}catch(e){window.nebulaToast(e.message);}});}
  bindRows();
}
function row(t){return `<tr><td><div class="font-bold text-slate-700">${esc(t.title)}</div><div class="text-[9px] text-slate-400 mt-1">${esc(t.description||"")}</div></td><td>${esc(t.project_name||"—")}</td><td><span class="pill ${pill(t.status)}">${label(t.status)}</span></td><td><span class="priority-${t.priority}">${esc(t.priority||"medium")}</span></td><td>${t.due_date?new Date(t.due_date).toLocaleDateString("id-ID"):"—"}</td><td><div class="toolbar-row"><button class="secondary-btn" data-edit="${t.id}">Edit</button><button class="secondary-btn" data-delete="${t.id}">Delete</button></div></td></tr>`;}
function mini(a,b,c,d,e){return `<div class="card stat-card"><div><div class="stat-label">${a}</div><div class="stat-value">${b}</div><div class="stat-note">${c}</div></div><div class="stat-icon ${e}">${d}</div></div>`;}
function sameDay(date){const d=new Date(date);const n=new Date();return d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()&&d.getDate()===n.getDate();}
