// Reads the data in progress.js and draws the page.

const allSteps = PROGRESS.stages.flatMap(stage => stage.steps);
const isDone = step => step.status === "done";
const doneCount = allSteps.filter(isDone).length;

const find = id => document.getElementById(id);

// Make an HTML element with a class and some text
function make(tag, className = "", text = "") {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function whatAndWhy(step) {
  return [["What", step.what], ["Why", step.why]].map(([label, text]) => {
    const line = make("p");
    line.append(make("strong", "", label + ": "), text);
    return line;
  });
}

function showTimeLeft() {
  const milliseconds = new Date(PROGRESS.deadline) - new Date();
  const hours = Math.floor(milliseconds / 3600000);
  find("time-left").textContent = hours < 0 ? "Finished" : `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

function showNow() {
  const waiting = allSteps.filter(step => !isDone(step));
  const current = waiting.find(step => step.status === "doing") || waiting[0];
  if (!current) {
    find("now-name").textContent = "Everything is finished";
    document.querySelector(".next").hidden = true;
    return;
  }
  const next = allSteps.slice(allSteps.indexOf(current) + 1).find(step => !isDone(step));
  find("now-name").textContent = current.name;
  find("next-name").textContent = next ? next.name : "nothing, this is the last step";
  find("now-details").append(...whatAndWhy(current));
}

function showResearch() {
  const { problem, gap, aim, questions, papers } = PROGRESS.research;
  find("problem").textContent = problem;
  find("gap").textContent = gap;
  find("aim").textContent = aim;
  find("questions").append(...questions.map(question => make("li", "", question)));

  for (const paper of papers) {
    const item = make("li");
    const did = make("p");
    did.append(make("strong", "", "Did: "), paper.did);
    const missing = make("p");
    missing.append(make("strong", "", "Missing: "), paper.missing);
    item.append(make("h4", "", paper.name), did, missing);
    find("papers").append(item);
  }
}

function showStages() {
  for (const stage of PROGRESS.stages) {
    const done = stage.steps.filter(isDone).length;
    const box = make("details");
    box.open = stage.steps.some(step => step.status === "doing");

    const bar = make("div", "bar");
    const fill = make("span");
    fill.style.width = `${100 * done / stage.steps.length}%`;
    bar.append(fill);

    const heading = make("summary");
    heading.append(make("h3", "", stage.name), bar, make("span", "count", `${done} of ${stage.steps.length}`));

    const list = make("ul", "steps");
    for (const step of stage.steps) {
      const item = make("li", step.status);
      const label = { done: "Done", doing: "Working on it", todo: "Not started" }[step.status];
      const mark = make("span", "mark");
      mark.setAttribute("role", "img");
      mark.setAttribute("aria-label", label);

      const name = make("p", "step-name", step.name);
      if (step.status === "doing") name.append(make("em", "", " (now)"));

      const text = make("div");
      text.append(name, ...whatAndWhy(step));
      item.append(mark, text);
      list.append(item);
    }
    box.append(heading, list);
    find("stages").append(box);
  }
}

function showFeatures(chosen = "All") {
  const names = ["All", "Completed", "In progress", "Not started"];
  find("filters").replaceChildren(...names.map(name => {
    const count = PROGRESS.features.filter(f => name === "All" || f.status === name).length;
    const button = make("button", "", `${name} (${count})`);
    button.setAttribute("aria-pressed", name === chosen);
    button.onclick = () => {
      showFeatures(name);
      find("filters").children[names.indexOf(name)].focus();
    };
    return button;
  }));

  const shown = PROGRESS.features.filter(f => chosen === "All" || f.status === chosen);
  find("feature-list").replaceChildren(...shown.map(feature => {
    const item = make("li");
    const statusClass = feature.status.toLowerCase().replace(" ", "-");
    item.append(make("span", "", feature.name), make("span", `status ${statusClass}`, feature.status));
    return item;
  }));
  if (!shown.length) find("feature-list").append(make("li", "", "Nothing here yet."));
}

function showDiary() {
  for (const entry of PROGRESS.diary) {
    const item = make("li");
    item.append(make("time", "", entry.date), make("span", "", entry.text));
    find("diary").append(item);
  }
}

find("steps-done").textContent = `${doneCount} of ${allSteps.length}`;
find("deadline-label").textContent = PROGRESS.deadlineLabel;
find("started").textContent = PROGRESS.started;
find("updated").textContent = PROGRESS.updated;
showTimeLeft();
setInterval(showTimeLeft, 60000);
showNow();
showResearch();
showStages();
showFeatures();
showDiary();

// Light follows the mouse across the panels
document.addEventListener("pointermove", event => {
  const panel = event.target.closest?.(".glass");
  if (!panel) return;
  const box = panel.getBoundingClientRect();
  panel.style.setProperty("--x", `${event.clientX - box.left}px`);
  panel.style.setProperty("--y", `${event.clientY - box.top}px`);
});
