const storageKey = "launch-lantern-state-v1";

const tasks = [
  {
    id: "local-check",
    title: "Open the prototype locally",
    help: "Confirm the app runs from its project folder and all relative assets load."
  },
  {
    id: "syntax-check",
    title: "Run static checks",
    help: "Check JavaScript parsing and scan for root-only links that would break on GitHub Pages."
  },
  {
    id: "readme",
    title: "Write README and screenshot notes",
    help: "Make the prototype understandable without opening the source code."
  },
  {
    id: "standalone-repo",
    title: "Prepare standalone repo",
    help: "Copy the static files into repos/app-junky-project-name and commit the prototype."
  },
  {
    id: "github-repo",
    title: "Create GitHub repo",
    help: "Create an empty public repo using the app-junky-project-name slug."
  },
  {
    id: "pages-settings",
    title: "Enable Pages",
    help: "Use Deploy from branch, main, /(root), then wait for the Pages URL."
  },
  {
    id: "hub-links",
    title: "Update hub links",
    help: "Add repoUrl and liveUrl to the App Junky Hub catalog and push the hub."
  },
  {
    id: "final-verify",
    title: "Verify the live release",
    help: "Open the GitHub Pages URL and confirm the core workflow works."
  }
];

const projectName = document.querySelector("#projectName");
const repoSlug = document.querySelector("#repoSlug");
const ownerName = document.querySelector("#ownerName");
const checklist = document.querySelector("#checklist");
const progressLabel = document.querySelector("#progressLabel");
const progressFill = document.querySelector("#progressFill");
const countLabel = document.querySelector("#countLabel");
const notesOutput = document.querySelector("#notesOutput");
const saveLabel = document.querySelector("#saveLabel");
const copyNotes = document.querySelector("#copyNotes");
const resetAll = document.querySelector("#resetAll");

const fallbackState = {
  projectName: "Launch Lantern",
  repoSlug: "app-junky-launch-lantern",
  ownerName: "Nubles",
  done: {}
};

let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return { ...fallbackState, ...saved, done: { ...fallbackState.done, ...saved?.done } };
  } catch {
    return { ...fallbackState };
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
  saveLabel.textContent = "Saved locally";
}

function githubUrl() {
  return `https://github.com/${state.ownerName || "Nubles"}/${state.repoSlug || "app-junky-project"}`;
}

function pagesUrl() {
  return `https://${(state.ownerName || "Nubles").toLowerCase()}.github.io/${state.repoSlug || "app-junky-project"}/`;
}

function launchNotes() {
  const complete = tasks.filter((task) => state.done[task.id]);
  const remaining = tasks.filter((task) => !state.done[task.id]);
  return [
    `${state.projectName || "Untitled project"} launch notes`,
    "",
    `Repo: ${githubUrl()}`,
    `Live: ${pagesUrl()}`,
    "",
    `Progress: ${complete.length}/${tasks.length} complete`,
    "",
    "Done:",
    ...(complete.length ? complete.map((task) => `- ${task.title}`) : ["- Nothing checked yet"]),
    "",
    "Remaining:",
    ...(remaining.length ? remaining.map((task) => `- ${task.title}`) : ["- Ready to release"]),
    "",
    "Pages settings:",
    "- Source: Deploy from branch",
    "- Branch: main",
    "- Folder: /(root)"
  ].join("\n");
}

function renderChecklist() {
  checklist.innerHTML = "";
  tasks.forEach((task) => {
    const item = document.createElement("label");
    item.className = `check-item${state.done[task.id] ? " is-done" : ""}`;

    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(state.done[task.id]);
    input.addEventListener("change", () => {
      state.done[task.id] = input.checked;
      saveState();
      render();
    });

    const copy = document.createElement("span");
    copy.innerHTML = `<span class="check-title">${task.title}</span><span class="check-help">${task.help}</span>`;

    item.append(input, copy);
    checklist.append(item);
  });
}

function renderProgress() {
  const doneCount = tasks.filter((task) => state.done[task.id]).length;
  const percent = Math.round((doneCount / tasks.length) * 100);
  progressLabel.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
  countLabel.textContent = `${doneCount} of ${tasks.length} done`;
}

function render() {
  projectName.value = state.projectName;
  repoSlug.value = state.repoSlug;
  ownerName.value = state.ownerName;
  renderChecklist();
  renderProgress();
  notesOutput.textContent = launchNotes();
}

function bindField(input, key) {
  input.addEventListener("input", () => {
    state[key] = input.value.trim();
    saveState();
    renderProgress();
    notesOutput.textContent = launchNotes();
  });
}

bindField(projectName, "projectName");
bindField(repoSlug, "repoSlug");
bindField(ownerName, "ownerName");

copyNotes.addEventListener("click", async () => {
  const notes = launchNotes();
  try {
    await navigator.clipboard.writeText(notes);
    copyNotes.textContent = "Copied";
    setTimeout(() => {
      copyNotes.textContent = "Copy Notes";
    }, 1200);
  } catch {
    notesOutput.focus();
  }
});

resetAll.addEventListener("click", () => {
  state = { ...fallbackState, done: {} };
  saveState();
  render();
});

render();
