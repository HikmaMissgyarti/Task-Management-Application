
import { post, put, del } from "../api.js";

const esc = value => window.nebulaEscape(value);

export function renderProjectsPage(root, state) {
  const projects = state.projects || [];
  const tasks = state.tasks || [];

  root.innerHTML = `
    <div class="flex items-start justify-between gap-3 flex-wrap mb-5">
      <div>
        <h1 class="page-title">My Projects</h1>
        <p class="page-subtitle">
          Organize your work and keep every project moving.
        </p>
      </div>
      <button class="primary-btn" id="create-project">
        ＋ New project
      </button>
    </div>

    <div class="stat-grid">
      <div class="card stat-card">
        <div>
          <div class="stat-label">Total projects</div>
          <div class="stat-value">${projects.length}</div>
          <div class="stat-note">Your workspace</div>
        </div>
        <div class="stat-icon purple-bg">▤</div>
      </div>

      <div class="card stat-card">
        <div>
          <div class="stat-label">Total tasks</div>
          <div class="stat-value">${tasks.length}</div>
          <div class="stat-note">Across all projects</div>
        </div>
        <div class="stat-icon green-bg">☑</div>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      ${
        projects.map(project => {
          const projectTasks = tasks.filter(
            task => String(task.project_id) === String(project.id)
          );

          const completed = projectTasks.filter(
            task => task.status === "completed"
          ).length;

          const progress = projectTasks.length
            ? Math.round(completed / projectTasks.length * 100)
            : 0;

          const color = window.nebulaSafeColor(project.color);

          return `
            <div class="card p-5">
              <div class="flex items-start justify-between">
                <div class="flex items-center gap-3">
                  <span
                    class="w-10 h-10 rounded-xl"
                    style="background:${color}22; border:1px solid ${color}55"
                  ></span>

                  <div>
                    <h3 class="font-extrabold text-sm">
                      ${esc(project.name)}
                    </h3>
                    <p class="text-[9px] text-slate-400 mt-1">
                      ${projectTasks.length} tasks
                    </p>
                  </div>
                </div>

                <div class="toolbar-row">
                  <button
                    class="secondary-btn"
                    data-edit-project="${project.id}"
                  >Edit</button>

                  <button
                    class="secondary-btn"
                    data-delete-project="${project.id}"
                  >Delete</button>
                </div>
              </div>

              <div class="mt-6">
                <div class="flex justify-between text-[9px] mb-2">
                  <span class="text-slate-400">Completion</span>
                  <b>${progress}%</b>
                </div>

                <div class="bar-track">
                  <div
                    class="bar-fill"
                    style="width:${progress}%; background:${color}"
                  ></div>
                </div>

                <p class="text-[9px] text-slate-400 mt-2">
                  ${completed} of ${projectTasks.length} tasks completed
                </p>
              </div>
            </div>
          `;
        }).join("")
        || `
          <div class="card empty-state md:col-span-2 xl:col-span-3">
            Belum ada project. Buat project pertamamu!
          </div>
        `
      }
    </div>
  `;

  root.querySelector("#create-project").onclick = () => {
    openProjectModal();
  };

  root.querySelectorAll("[data-edit-project]").forEach(button => {
    button.onclick = () => {
      const project = projects.find(
        item => String(item.id) === button.dataset.editProject
      );

      openProjectModal(project);
    };
  });

  root.querySelectorAll("[data-delete-project]").forEach(button => {
    button.onclick = async () => {
      const project = projects.find(
        item => String(item.id) === button.dataset.deleteProject
      );

      if (!confirm(`Hapus project "${project.name}"?`)) return;

      try {
        await del(`/projects/${project.id}`);

        window.nebulaToast("Project berhasil dihapus");
        await window.nebulaRefresh();
      } catch (error) {
        window.nebulaToast(error.message);
      }
    };
  });
}

function openProjectModal(project = null) {
  const root = document.querySelector("#modal-root");
  const editing = Boolean(project);

  root.innerHTML = `
    <div class="modal-backdrop">
      <div class="modal">
        <div class="modal-head">
          <h3>${editing ? "Edit Project" : "New Project"}</h3>
          <button class="close-btn" id="close-project">×</button>
        </div>

        <form id="project-management-form" class="modal-form">
          <label class="field-label">
            Project name
            <input
              class="field"
              name="name"
              maxlength="100"
              required
              placeholder="Website Redesign"
              value="${editing ? window.nebulaEscape(project.name) : ""}"
            >
          </label>

          <label class="field-label">
            Project color
            <input
              class="field"
              type="color"
              name="color"
              value="${editing ? window.nebulaSafeColor(project.color) : "#A78BFA"}"
            >
          </label>

          <button class="primary-btn">
            ${editing ? "Save changes" : "Create project"}
          </button>
        </form>
      </div>
    </div>
  `;

  root.querySelector("#close-project").onclick = () => {
    root.innerHTML = "";
  };

  root.querySelector(".modal-backdrop").addEventListener("click", event => {
    if (event.target.classList.contains("modal-backdrop")) {
      root.innerHTML = "";
    }
  });

  root.querySelector("#project-management-form").onsubmit = async event => {
    event.preventDefault();

    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData);

    try {
      if (editing) {
        await put(`/projects/${project.id}`, data);
      } else {
        await post("/projects", data);
      }

      root.innerHTML = "";

      window.nebulaToast(
        editing
          ? "Project berhasil diperbarui"
          : "Project berhasil dibuat"
      );

      await window.nebulaRefresh();
    } catch (error) {
      window.nebulaToast(error.message);
    }
  };
}
