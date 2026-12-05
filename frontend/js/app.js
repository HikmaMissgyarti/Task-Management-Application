
import { post, get, setToken, clearToken } from "./api.js";
import { renderOverview } from "./pages/overview.js";
import { renderTasks } from "./pages/tasks.js";
import { renderCalendar } from "./pages/calendar.js";
import { renderAnalytics } from "./pages/analytics.js";
import { renderProjectsPage } from "./pages/projects.js";

const $ = selector => document.querySelector(selector);

const state = {
  page: "overview",
  user: null,
  projects: [],
  tasks: [],
  dashboard: null,
  search: ""
};

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}

window.nebulaToast = toast;
window.nebulaState = state;
window.nebulaRefresh = loadData;

function showAuth() {
  $("#auth-screen").classList.remove("hidden");
  $("#app-shell").classList.add("hidden");
}

function showApp() {
  $("#auth-screen").classList.add("hidden");
  $("#app-shell").classList.remove("hidden");
}

// LOAD DATA
async function loadData() {
  try {
    const [tasksRes, projectsRes, dashboardRes] = await Promise.all([
      get("/tasks"),
      get("/projects"),
      get("/dashboard")
    ]);

    state.tasks = tasksRes.data || [];
    state.projects = projectsRes.data || [];
    state.dashboard = dashboardRes.data || {};

    $("#nav-open-count").textContent =
      state.tasks.filter(t => t.status !== "completed").length;

    renderProjects();
    renderPage();

  } catch (error) {
    toast(error.message);
  }
}

// SIDEBAR PROJECT LIST
function renderProjects() {
  const target = $("#project-list");

  target.innerHTML = state.projects.map(p => `
    <button class="project-item" data-project="${p.id}">
      <span class="project-dot" style="background:${safeColor(p.color)}"></span>
      ${escapeHtml(p.name)}
    </button>
  `).join("");

  target.querySelectorAll("[data-project]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.page = "tasks";
      state.projectFilter = btn.dataset.project;
      renderPage();
      setActiveNav();
    });
  });
}

// HELPER
function safeColor(color) {
  return /^#[0-9A-Fa-f]{6}$/.test(color || "")
    ? color
    : "#A78BFA";
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

window.nebulaEscape = escapeHtml;
window.nebulaSafeColor = safeColor;

// NAVIGATION
function setActiveNav() {
  document.querySelectorAll("[data-page]").forEach(el => {
    el.classList.toggle("active", el.dataset.page === state.page);
  });

  const names = {
    overview: "Overview",
    tasks: "My tasks",
    calendar: "Calendar",
    analytics: "Analytics",
    projects: "Manage Projects"
  };

  $("#breadcrumb-current").textContent =
    names[state.page] || "Overview";
}

function renderPage() {
  setActiveNav();

  const root = $("#page-content");

  if (state.page === "overview") renderOverview(root, state);
  else if (state.page === "tasks") renderTasks(root, state);
  else if (state.page === "calendar") renderCalendar(root, state);
  else if (state.page === "analytics") renderAnalytics(root, state);
  else if (state.page === "projects") renderProjectsPage(root, state);
}

document.querySelectorAll("[data-page]").forEach(el => {
  el.addEventListener("click", e => {
    e.preventDefault();

    state.page = el.dataset.page;
    state.projectFilter = null;

    renderPage();
    setActiveNav();
  });
});

// LOGIN
$("#login-form").addEventListener("submit", async e => {
  e.preventDefault();

  try {
    const result = await post("/auth/login", {
      email: $("#login-email").value.trim(),
      password: $("#login-password").value
    });

    setToken(result.data.token);
    state.user = result.data.user || null;

    $("#user-name").textContent =
      state.user?.name || "My account";

    $("#user-name").title =
      state.user?.email || "";

    showApp();
    await loadData();

  } catch (error) {
    toast(error.message);
  }
});

// LOGOUT
$("#logout-btn").addEventListener("click", () => {
  clearToken();
  state.tasks = [];
  state.projects = [];
  showAuth();
});

window.addEventListener("nebula:unauthorized", showAuth);

// SEARCH
$("#global-search").addEventListener("input", e => {
  state.search = e.target.value.trim().toLowerCase();

  if (state.page === "tasks") {
    renderPage();
  }
});

// QUICK CREATE PROJECT
$("#add-project-btn").addEventListener("click", () => {
  const root = $("#modal-root");

  root.innerHTML = `
    <div class="modal-backdrop">
      <div class="modal">
        <div class="modal-head">
          <h3>New project</h3>
          <button class="close-btn" data-close>×</button>
        </div>

        <form id="project-form" class="modal-form">
          <label class="field-label">
            Project name
            <input
              class="field"
              name="name"
              required
              maxlength="100"
              placeholder="Website redesign"
            >
          </label>

          <label class="field-label">
            Color
            <input
              class="field"
              name="color"
              type="color"
              value="#A78BFA"
            >
          </label>

          <button class="primary-btn">Create project</button>
        </form>
      </div>
    </div>
  `;

  root.querySelector("[data-close]").onclick = () => {
    root.innerHTML = "";
  };

  root.querySelector(".modal-backdrop").addEventListener("click", e => {
    if (e.target.classList.contains("modal-backdrop")) {
      root.innerHTML = "";
    }
  });

  $("#project-form").addEventListener("submit", async e => {
    e.preventDefault();

    const fd = new FormData(e.target);

    try {
      await post("/projects", Object.fromEntries(fd));

      root.innerHTML = "";
      toast("Project berhasil dibuat");

      await loadData();

    } catch (err) {
      toast(err.message);
    }
  });
});

// SETTINGS
$("#settings-btn").addEventListener("click", () => {
  toast("Pengaturan akun belum tersedia di API.");
});

$("#user-menu").addEventListener("click", () => {
  toast("Kamu sedang berada di Personal workspace.");
});

// TASK MODAL: CREATE & EDIT
window.nebulaTaskModal = function (task = {}) {
  const root = $("#modal-root");
  const editing = Boolean(task.id);
  const projects = state.projects || [];

  const dateValue = task.due_date
    ? String(task.due_date).slice(0, 10)
    : "";

  root.innerHTML = `
    <div class="modal-backdrop">
      <div class="modal">

        <div class="modal-head">
          <h3>${editing ? "Edit task" : "New task"}</h3>
          <button class="close-btn" data-close>×</button>
        </div>

        <form id="task-form" class="modal-form">

          <label class="field-label">
            Task title
            <input
              class="field"
              name="title"
              required
              maxlength="200"
              value="${window.nebulaEscape(task.title || "")}"
              placeholder="What needs to be done?"
            >
          </label>

          <label class="field-label">
            Description
            <textarea
              class="field"
              name="description"
              rows="3"
              placeholder="Add a little detail..."
            >${window.nebulaEscape(task.description || "")}</textarea>
          </label>

          <div class="grid grid-cols-2 gap-3">

            <label class="field-label">
              Status
              <select class="select-field" name="status">
                ${[
                  ["todo", "To do"],
                  ["in_progress", "In progress"],
                  ["completed", "Completed"]
                ].map(([v, l]) => `
                  <option value="${v}" ${
                    (task.status || "todo") === v ? "selected" : ""
                  }>${l}</option>
                `).join("")}
              </select>
            </label>

            <label class="field-label">
              Priority
              <select class="select-field" name="priority">
                ${["low", "medium", "high"].map(v => `
                  <option value="${v}" ${
                    (task.priority || "medium") === v ? "selected" : ""
                  }>${v}</option>
                `).join("")}
              </select>
            </label>

          </div>

          <label class="field-label">
            Project
            <select class="select-field" name="project_id">
              <option value="">No project</option>
              ${projects.map(p => `
                <option
                  value="${p.id}"
                  ${String(task.project_id || "") === String(p.id) ? "selected" : ""}
                >
                  ${window.nebulaEscape(p.name)}
                </option>
              `).join("")}
            </select>
          </label>

          <label class="field-label">
            Due date
            <input
              class="field"
              type="date"
              name="due_date"
              value="${dateValue}"
            >
          </label>

          <button class="primary-btn">
            ${editing ? "Save changes" : "Create task"}
          </button>

          ${editing ? `
            <button
              type="button"
              id="delete-current-task"
              class="secondary-btn"
            >
              Delete task
            </button>
          ` : ""}

        </form>
      </div>
    </div>
  `;

  root.querySelector("[data-close]").onclick = () => {
    root.innerHTML = "";
  };

  root.querySelector(".modal-backdrop").addEventListener("click", e => {
    if (e.target.classList.contains("modal-backdrop")) {
      root.innerHTML = "";
    }
  });

  // SAVE TASK
  $("#task-form").addEventListener("submit", async e => {
    e.preventDefault();

    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd);

    data.project_id = data.project_id
      ? Number(data.project_id)
      : null;

    // Category tidak digunakan
    data.category_id = null;

    data.due_date = data.due_date || null;

    try {
      const { put } = await import("./api.js");

      if (editing) {
        await put(`/tasks/${task.id}`, data);
      } else {
        await post("/tasks", data);
      }

      root.innerHTML = "";

      toast(editing
        ? "Task diperbarui"
        : "Task berhasil dibuat"
      );

      await loadData();

    } catch (err) {
      toast(err.message);
    }
  });

  // DELETE TASK
  const delButton = $("#delete-current-task");

  if (delButton) {
    delButton.onclick = async () => {
      if (!confirm("Hapus task ini?")) return;

      try {
        const { del } = await import("./api.js");

        await del(`/tasks/${task.id}`);

        root.innerHTML = "";
        toast("Task dihapus");

        await loadData();

      } catch (err) {
        toast(err.message);
      }
    };
  }
};

// BOOT APPLICATION
async function boot() {
  if (!localStorage.getItem("nebula_token")) {
    return showAuth();
  }

  try {
    const profile = await get("/auth/profile");

    state.user = profile.data;

    $("#user-name").textContent =
      state.user.name || "My account";

    showApp();
    await loadData();

  } catch {
    clearToken();
    showAuth();
  }
}

boot();
