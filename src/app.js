/* Browser glue: renders the TodoStore into the DOM, persists to localStorage. */
(function () {
  "use strict";
  const { TodoStore } = window.TodoStore;
  const STORAGE_KEY = "todo-app-items";

  let store;
  try {
    store = TodoStore.deserialize(window.localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (e) {
    store = new TodoStore();
  }

  let filter = "all";
  const today = () => new Date().toLocaleDateString("en-CA");
  const el = {
    form: document.getElementById("add-form"),
    input: document.getElementById("new-todo"),
    list: document.getElementById("todo-list"),
    counts: document.getElementById("counts"),
    clear: document.getElementById("clear-completed"),
    filters: document.querySelectorAll(".filter"),
    due: document.getElementById("new-due"),
    priority: document.getElementById("new-priority"),
    search: document.getElementById("search"),
    sort: document.getElementById("sort"),
  };

  function save() {
    window.localStorage.setItem(STORAGE_KEY, store.serialize());
  }

  function render() {
    el.list.innerHTML = "";
    for (const item of store.list(filter, { search: el.search.value, sort: el.sort.value })) {
      const li = document.createElement("li");
      li.className = item.done ? "done" : "";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = item.done;
      checkbox.addEventListener("change", () => { store.toggle(item.id); save(); render(); });

      const text = document.createElement("span");
      text.textContent = item.text;
      text.className = "text";
      text.title = "Double-click to edit";
      text.addEventListener("dblclick", () => edit(li, item));

      const meta = document.createElement("span");
      meta.className = "meta";
      const pr = document.createElement("span");
      pr.className = "badge " + item.priority;
      pr.textContent = item.priority;
      meta.appendChild(pr);
      if (item.due) {
        const d = document.createElement("span");
        d.className = "due" + (store.isOverdue(item, today()) ? " overdue" : "");
        d.textContent = (store.isOverdue(item, today()) ? "Overdue " : "Due ") + item.due;
        meta.appendChild(d);
      }

      const del = document.createElement("button");
      del.textContent = "×";
      del.className = "delete";
      del.setAttribute("aria-label", "Delete task");
      del.addEventListener("click", () => { store.remove(item.id); save(); render(); });

      li.appendChild(checkbox);
      li.appendChild(text);
      li.appendChild(meta);
      li.appendChild(del);
      el.list.appendChild(li);
    }
    const c = store.counts();
    el.counts.textContent = `${c.active} active · ${c.done} done`;
    el.filters.forEach((b) => b.classList.toggle("active", b.dataset.filter === filter));
  }

  function edit(li, item) {
    const input = document.createElement("input");
    input.type = "text";
    input.value = item.text;
    input.className = "edit";
    li.replaceChild(input, li.querySelector(".text"));
    input.focus();
    const commit = () => {
      try { store.rename(item.id, input.value); save(); } catch (e) { /* keep old */ }
      render();
    };
    input.addEventListener("blur", commit);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") commit();
      if (e.key === "Escape") render();
    });
  }

  el.form.addEventListener("submit", (e) => {
    e.preventDefault();
    try {
      store.add(el.input.value, { due: el.due.value || null, priority: el.priority.value });
      el.due.value = "";
      el.input.value = "";
      save();
      render();
    } catch (err) {
      el.input.placeholder = err.message;
    }
  });

  el.clear.addEventListener("click", () => { store.clearCompleted(); save(); render(); });
  el.filters.forEach((b) => b.addEventListener("click", () => { filter = b.dataset.filter; render(); }));

  el.search.addEventListener("input", render);
  el.sort.addEventListener("change", render);

  render();
})();
