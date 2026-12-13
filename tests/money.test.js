// Money checks for Node: node tests/money.test.js
var assert = require("assert");
global.window = {};
require("../js/money.js");
var M = global.window.Money;

var count = 0;
function test(name, body) { body(); count++; console.log("PASS  " + name); }
function sum(o) { return Object.keys(o).reduce(function (t, k) { return t + o[k]; }, 0); }
var friends = [{ id: "a" }, { id: "b" }, { id: "c" }];
function trip(expenses, budget) { return { friends: friends, expenses: expenses, payments: [], budget: budget }; }

test("equal: 1000 among 3 is 334, 333, 333", function () {
  assert.deepStrictEqual(M.computeShares(1000, "equal", {}, ["a", "b", "c"]), { a: 334, b: 333, c: 333 });
});
test("shares: 18000 at 2:1:1 is 9000, 4500, 4500", function () {
  assert.deepStrictEqual(M.computeShares(18000, "shares", { a: 2, b: 1, c: 1 }, ["a", "b", "c"]), { a: 9000, b: 4500, c: 4500 });
});
test("shares: 1001 at 2:1 is 667, 334", function () {
  assert.deepStrictEqual(M.computeShares(1001, "shares", { a: 2, b: 1 }, ["a", "b"]), { a: 667, b: 334 });
});
test("shares: a tie goes to the first listed", function () {
  assert.deepStrictEqual(M.computeShares(100, "shares", {}, ["a", "b", "c"]), { a: 34, b: 33, c: 33 });
});
test("shares: nobody has a share", function () {
  assert.strictEqual(M.computeShares(100, "shares", { a: 0, b: 0 }, ["a", "b"]), null);
});
test("shares: always adds up to the amount", function () {
  for (var amount = 1; amount <= 3000; amount += 7) {
    assert.strictEqual(sum(M.computeShares(amount, "shares", { a: 20, b: 7, c: 0 }, ["a", "b", "c"])), amount);
  }
});
test("exact: 2500 = 700 + 700 + 700 + 400 is valid", function () {
  var got = M.computeShares(2500, "exact", { a: 700, b: 700, c: 700, d: 400 }, ["a", "b", "c", "d"]);
  assert.strictEqual(sum(got), 2500);
});
test("exact: 2400 of 2500 leaves ₹100 to assign", function () {
  var inputs = { a: 700, b: 700, c: 700, d: 300 }, ids = ["a", "b", "c", "d"];
  assert.strictEqual(M.exactStatus(2500, inputs, ids).text, "₹100 left to assign");
  assert.strictEqual(M.computeShares(2500, "exact", inputs, ids), null);
  assert.strictEqual(M.exactStatus(2300, inputs, ids).text, "₹100 too much");
});
test("exact: a number that is not whole rupees is refused", function () {
  assert.strictEqual(M.computeShares(100, "exact", { a: 100, b: "1.5" }, ["a", "b"]), null);
  assert.strictEqual(M.computeShares(100, "exact", { a: 100, b: NaN }, ["a", "b"]), null);
});
test("budget 50000, spent 2500: ₹47,500 left", function () {
  var t = trip([{ payer: "a", amount: 2500, split: ["a", "b"] }], 50000);
  assert.strictEqual(M.budgetStatus(M.total(t), t.budget).text, "₹47,500 left");
});
test("budget 50000, spent 51000: ₹1,000 over budget", function () {
  var b = M.budgetStatus(51000, 50000);
  assert.strictEqual(b.text, "₹1,000 over budget");
  assert.strictEqual(b.over, true);
});
test("the budget never changes balances or who pays whom", function () {
  var expenses = [{ payer: "a", amount: 900, split: ["a", "b", "c"] }];
  assert.deepStrictEqual(M.summary(trip(expenses, 100)), M.summary(trip(expenses)));
  assert.deepStrictEqual(M.transfers(trip(expenses, 100)), M.transfers(trip(expenses)));
});
test("an old expense with no shares field gives the same balances as before", function () {
  var people = M.summary(trip([{ payer: "a", amount: 100, split: ["a", "b", "c"] }]));
  assert.deepStrictEqual([people.a.balance, people.b.balance, people.c.balance], [66, -33, -33]);
});
test("stored shares are used when present", function () {
  var people = M.summary(trip([{ payer: "a", amount: 100, split: ["b", "c"], shares: { b: 90, c: 10 } }]));
  assert.deepStrictEqual([people.a.balance, people.b.balance, people.c.balance], [100, -90, -10]);
});

console.log("\nALL " + count + " PASSED");
