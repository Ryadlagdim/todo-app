/* Todo store: pure logic, no DOM. Used by the app and by the Node tests. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TodoStore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const PRIORITIES = ["high", "normal", "low"];
  const RANK = { high: 0, normal: 1, low: 2 };

  class TodoStore {
    constructor(items = []) {
      this.items = items.map((i) => ({ priority: "normal", due: null, ...i }));
      this.nextId = this.items.reduce((max, i) => Math.max(max, i.id), 0) + 1;
    }

    add(text, opts = {}) {
      const trimmed = String(text).trim();
      if (!trimmed) throw new Error("Todo text must not be empty");
      if (trimmed.length > 200) throw new Error("Todo text too long (200 max)");
      const priority = opts.priority || "normal";
      if (!PRIORITIES.includes(priority)) throw new Error("Invalid priority");
      const due = opts.due || null;
      if (due !== null && !/^\d{4}-\d{2}-\d{2}$/.test(due)) throw new Error("Due date must be YYYY-MM-DD");
      const item = { id: this.nextId++, text: trimmed, done: false, priority, due, createdAt: new Date().toISOString() };
      this.items.push(item);
      return item;
    }

    toggle(id) {
      const item = this._find(id);
      item.done = !item.done;
      return item;
    }

    rename(id, text) {
      const trimmed = String(text).trim();
      if (!trimmed) throw new Error("Todo text must not be empty");
      this._find(id).text = trimmed;
    }

    remove(id) {
      const before = this.items.length;
      this.items = this.items.filter((i) => i.id !== id);
      if (this.items.length === before) throw new Error(`No todo with id ${id}`);
    }

    clearCompleted() {
      this.items = this.items.filter((i) => !i.done);
    }

    list(filter = "all", opts = {}) {
      let out = [...this.items];
      if (filter === "active") out = out.filter((i) => !i.done);
      if (filter === "completed") out = out.filter((i) => i.done);
      const q = (opts.search || "").trim().toLowerCase();
      if (q) out = out.filter((i) => i.text.toLowerCase().includes(q));
      if (opts.sort === "due") {
        out.sort((a, b) => (a.due || "9999") .localeCompare(b.due || "9999") || a.id - b.id);
      } else if (opts.sort === "priority") {
        out.sort((a, b) => RANK[a.priority] - RANK[b.priority] || a.id - b.id);
      }
      return out;
    }

    isOverdue(item, today) {
      return !item.done && !!item.due && item.due < today;
    }

    setDue(id, due) {
      if (due !== null && !/^\d{4}-\d{2}-\d{2}$/.test(due)) throw new Error("Due date must be YYYY-MM-DD");
      this._find(id).due = due;
    }

    setPriority(id, priority) {
      if (!PRIORITIES.includes(priority)) throw new Error("Invalid priority");
      this._find(id).priority = priority;
    }

    counts() {
      const done = this.items.filter((i) => i.done).length;
      return { total: this.items.length, done, active: this.items.length - done };
    }

    serialize() {
      return JSON.stringify(this.items);
    }

    static deserialize(json) {
      const parsed = JSON.parse(json);
      if (!Array.isArray(parsed)) throw new Error("stored data is not a list");
      return new TodoStore(parsed);
    }

    _find(id) {
      const item = this.items.find((i) => i.id === id);
      if (!item) throw new Error(`No todo with id ${id}`);
      return item;
    }
  }

  return { TodoStore };
});
