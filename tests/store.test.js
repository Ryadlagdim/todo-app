/* node tests/store.test.js */
const assert = require("assert");
const { TodoStore } = require("../src/todoStore.js");

let passed = 0;
function test(name, fn) {
  try { fn(); passed += 1; console.log("ok -", name); }
  catch (err) { console.error("FAIL -", name, "-", err.message); process.exitCode = 1; }
}

test("add trims text and assigns increasing ids", () => {
  const s = new TodoStore();
  const a = s.add("  buy milk ");
  const b = s.add("write report");
  assert.strictEqual(a.text, "buy milk");
  assert.ok(b.id > a.id);
});

test("add rejects empty and overlong text", () => {
  const s = new TodoStore();
  assert.throws(() => s.add("   "));
  assert.throws(() => s.add("x".repeat(201)));
});

test("toggle flips done state", () => {
  const s = new TodoStore();
  const a = s.add("task");
  s.toggle(a.id);
  assert.strictEqual(s.list("completed").length, 1);
  s.toggle(a.id);
  assert.strictEqual(s.list("active").length, 1);
});

test("remove and clearCompleted", () => {
  const s = new TodoStore();
  const a = s.add("one");
  const b = s.add("two");
  s.toggle(a.id);
  s.clearCompleted();
  assert.deepStrictEqual(s.counts(), { total: 1, done: 0, active: 1 });
  s.remove(b.id);
  assert.strictEqual(s.counts().total, 0);
  assert.throws(() => s.remove(999));
});

test("rename validates text", () => {
  const s = new TodoStore();
  const a = s.add("old");
  s.rename(a.id, "new");
  assert.strictEqual(s.list()[0].text, "new");
  assert.throws(() => s.rename(a.id, " "));
});

test("serialize round-trips through deserialize", () => {
  const s = new TodoStore();
  s.add("persist me");
  const copy = TodoStore.deserialize(s.serialize());
  assert.strictEqual(copy.list()[0].text, "persist me");
  const later = copy.add("after reload");
  assert.ok(later.id > copy.list()[0].id, "id sequence survives reload");
});

test("priority and due date are stored and validated", () => {
  const s = new TodoStore();
  const t = s.add("pay rent", { priority: "high", due: "2026-01-05" });
  assert.strictEqual(t.priority, "high");
  assert.strictEqual(t.due, "2026-01-05");
  assert.throws(() => s.add("x", { priority: "urgent" }), /priority/);
  assert.throws(() => s.add("x", { due: "05/01/2026" }), /YYYY-MM-DD/);
  assert.strictEqual(s.add("plain").priority, "normal");
});

test("search is case-insensitive and sorting works", () => {
  const s = new TodoStore();
  s.add("Buy Milk", { due: "2026-03-01", priority: "low" });
  s.add("write report", { due: "2026-01-01", priority: "high" });
  s.add("call mom");
  assert.deepStrictEqual(s.list("all", { search: "MILK" }).map((i) => i.text), ["Buy Milk"]);
  assert.strictEqual(s.list("all", { sort: "due" })[0].text, "write report");
  assert.strictEqual(s.list("all", { sort: "due" })[2].text, "call mom");
  assert.strictEqual(s.list("all", { sort: "priority" })[0].text, "write report");
});

test("overdue ignores done items and old stored data loads with defaults", () => {
  const s = new TodoStore();
  const a = s.add("late", { due: "2026-01-01" });
  assert.ok(s.isOverdue(a, "2026-02-01"));
  s.toggle(a.id);
  assert.ok(!s.isOverdue(a, "2026-02-01"));
  const old = TodoStore.deserialize('[{"id":1,"text":"legacy","done":false}]');
  assert.strictEqual(old.list()[0].priority, "normal");
  assert.strictEqual(old.list()[0].due, null);
});

console.log(`\n${passed} tests passed`);
