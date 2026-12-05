import { post } from "../api.js";
const esc = value => window.nebulaEscape(value);
const statusLabel = s => s === "in_progress" ? "In progress" : s === "completed" ? "Done" : "To do";
const statusClass = s => s === "in_progress" ? "pill-progress" : s === "completed" ? "pill-completed" : "pill-todo";

export function renderOverview(root, state) {
  const d = state.dashboard || {};
  const tasks = state.tasks || [];
  const groups = [
    {key:"todo",title:"To do",items:tasks.filter(t=>t.status==="todo")},
    {key:"in_progress",title:"In progress",items:tasks.filter(t=>t.status==="in_progress")},
    {key:"completed",title:"Done",items:tasks.filter(t=>t.status==="completed")}
  ];
  root.innerHTML = `
    <div><h1 class="page-title">Make room for great work.</h1><p class="page-subtitle">Your day, your priorities. Let's make things happen.</p></div>
    <section class="hero-banner mt-5">
      <div><div class="hero-kicker">A LITTLE FOCUS. A LOT OF POSSIBILITY.</div><h2>Find your flow, one task at a time.</h2>
      <p>You have ${tasks.filter(t=>t.status!=="completed").length} tasks on your radar today. Let's take a look at what matters.</p>
      <button class="primary-btn mt-3" id="hero-tasks">View my tasks <span>→</span></button></div>
    </section>
    <section class="stat-grid">
      ${stat("Total tasks",d.total_tasks ?? tasks.length,"This workspace","▣","purple-bg")}
      ${stat("In progress",d.in_progress_tasks ?? 0,"Moving things forward","◷","yellow-bg")}
      ${stat("Completed",d.completed_tasks ?? 0,"A little win today","✓","green-bg")}
      ${stat("High priority",d.priority?.high ?? tasks.filter(t=>t.priority==="high").length,"Give these a little focus","↗","pink-bg")}
    </section>
    <div class="board-toolbar"><h3>Project board</h3><div class="toolbar-row"><button class="secondary-btn" id="board-refresh">↻ Refresh</button><button class="primary-btn" id="new-task">＋ New task</button></div></div>
    <section class="board-columns">
      ${groups.map(g=>`<div class="board-column"><div class="column-head"><span>${g.title} <span class="text-slate-400">${g.items.length}</span></span><button data-add-status="${g.key}">＋</button></div>
        ${g.items.slice(0,5).map(t=>`<article class="task-card" data-edit-task="${t.id}"><span class="pill ${statusClass(t.status)}">${statusLabel(t.status)}</span><h4>${esc(t.title)}</h4><div class="task-meta"><span class="priority-${t.priority}">${esc(t.priority||"medium")}</span><span>${t.due_date ? new Date(t.due_date).toLocaleDateString("id-ID") : "No due date"}</span></div></article>`).join("") || `<div class="empty-state">No tasks here yet</div>`}
      </div>`).join("")}
    </section>`;
  root.querySelector("#hero-tasks").onclick = () => { document.querySelector('[data-page="tasks"]').click(); };
  root.querySelector("#board-refresh").onclick = () => window.nebulaRefresh();
  root.querySelector("#new-task").onclick = () => window.nebulaTaskModal();
  root.querySelectorAll("[data-add-status]").forEach(b=>b.onclick=()=>window.nebulaTaskModal({status:b.dataset.addStatus}));
  root.querySelectorAll("[data-edit-task]").forEach(b=>b.onclick=()=>window.nebulaTaskModal(state.tasks.find(t=>String(t.id)===b.dataset.editTask)));
}
function stat(label,value,note,icon,color) {
  return `<div class="card stat-card"><div><div class="stat-label">${label}</div><div class="stat-value">${Number(value)||0}</div><div class="stat-note">${note}</div></div><div class="stat-icon ${color}">${icon}</div></div>`;
}
