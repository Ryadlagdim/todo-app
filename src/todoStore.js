/* Todo store: pure logic, no DOM. Used by the app and by the Node tests. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TodoStore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  class TodoStore {
    constructor(items = []) {
      this.items = items.map((i) => ({ ...i }));
      this.nextId = this.items.reduce((max, i) => Math.max(max, i.id), 0) + 1;
    }

    add(text) {
      const trimmed = String(text).trim();
      if (!trimmed) throw new Error("Todo text must not be empty");
      if (trimmed.length > 200) throw new Error("Todo text too long (200 max)");
      const item = { id: this.nextId++, text: trimmed, done: false, createdAt: new Date().toISOString() };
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

    list(filter = "all") {
      if (filter === "active") return this.items.filter((i) => !i.done);
      if (filter === "completed") return this.items.filter((i) => i.done);
      return [...this.items];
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
