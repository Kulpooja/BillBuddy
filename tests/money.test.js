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

test("leftover rupees go to the payer", function () {
  assert.deepStrictEqual(M.computeShares(1000, "equal", {}, ["a", "b", "c"], "b"), { a: 333, b: 334, c: 333 });
  assert.deepStrictEqual(M.computeShares(100, "shares", {}, ["a", "b", "c"], "c"), { a: 33, b: 33, c: 34 });
});
test("payer not in the split: leftover goes to the first person", function () {
  assert.deepStrictEqual(M.computeShares(100, "equal", {}, ["b", "c", "d"], "a"), { b: 34, c: 33, d: 33 });
});
test("percent: 50, 30, 20 of 999, leftover to the payer", function () {
  assert.deepStrictEqual(M.computeShares(999, "percent", { a: 50, b: 30, c: 20 }, ["a", "b", "c"], "a"), { a: 501, b: 299, c: 199 });
});
test("percent: 33.33, 33.33, 33.34 is accepted; 99% is not", function () {
  assert.strictEqual(sum(M.computeShares(100, "percent", { a: 33.33, b: 33.33, c: 33.34 }, ["a", "b", "c"], "a")), 100);
  assert.strictEqual(M.computeShares(100, "percent", { a: 50, b: 49 }, ["a", "b"], "a"), null);
  assert.strictEqual(M.percentStatus({ a: 50, b: 49 }, ["a", "b"]).text, "1% left to assign");
});
test("two payers: balances use what each paid", function () {
  var people = M.summary(trip([{ payer: "a", amount: 900, paid: { a: 600, b: 300 }, split: ["a", "b", "c"], shares: { a: 300, b: 300, c: 300 } }]));
  assert.deepStrictEqual([people.a.balance, people.b.balance, people.c.balance], [300, 0, -300]);
});

// The six checks asked for with the new split screens.
var names = ["pooja", "riya", "kabir"];
function mini(expense) { return { friends: names.map(function (n) { return { id: n }; }), expenses: [expense], payments: [] }; }
test("check 1: ₹1,000 equal among 3, the payer gets the spare rupee", function () {
  assert.deepStrictEqual(M.computeShares(1000, "equal", {}, names, "pooja"), { pooja: 334, riya: 333, kabir: 333 });
});
test("check 2: ₹3,000 with Arjun unticked, two people pay ₹1,500 each", function () {
  assert.deepStrictEqual(M.computeShares(3000, "equal", {}, ["pooja", "riya"], "pooja"), { pooja: 1500, riya: 1500 });
});
test("check 3: percent is only accepted when it totals 100", function () {
  assert.strictEqual(M.computeShares(3000, "percent", { pooja: 50, riya: 30, kabir: 10 }, names, "pooja"), null);
  assert.deepStrictEqual(M.computeShares(3000, "percent", { pooja: 50, riya: 30, kabir: 20 }, names, "pooja"), { pooja: 1500, riya: 900, kabir: 600 });
});
test("check 4a: paid 2,000 + 1,000 with an exact 2,000/1,000 split, nobody owes", function () {
  var t = mini({ payer: "pooja", amount: 3000, paid: { pooja: 2000, riya: 1000 }, split: ["pooja", "riya"], shares: { pooja: 2000, riya: 1000 } });
  assert.deepStrictEqual(M.transfers(t), []);
});
test("check 4b: same payers, equal split, Riya owes Pooja ₹500", function () {
  var t = mini({ payer: "pooja", amount: 3000, paid: { pooja: 2000, riya: 1000 }, split: ["pooja", "riya"], shares: { pooja: 1500, riya: 1500 } });
  assert.deepStrictEqual(M.transfers(t), [{ from: "riya", to: "pooja", amount: 500 }]);
});
test("check 5: an old trip's balances are unchanged", function () {
  var people = M.summary(mini({ payer: "pooja", amount: 1000, split: names }));
  assert.deepStrictEqual([people.pooja.balance, people.riya.balance, people.kabir.balance], [666, -333, -333]);
});
test("check 6: exact ₹2,800 of ₹3,000 cannot be saved", function () {
  var inputs = { pooja: 1200, riya: 1000, kabir: 600 };
  assert.strictEqual(M.exactStatus(3000, inputs, names).text, "₹200 left to assign");
  assert.strictEqual(M.computeShares(3000, "exact", inputs, names, "pooja"), null);
});

test("settle: a chain of debts becomes one payment", function () {
  // Riya owes Pooja 100, Kabir owes Riya 100: Kabir can simply pay Pooja.
  var t = { friends: [{ id: "a" }, { id: "b" }, { id: "c" }], payments: [], expenses: [
    { payer: "a", amount: 100, split: ["b"], shares: { b: 100 } }, { payer: "b", amount: 100, split: ["c"], shares: { c: 100 } }] };
  assert.strictEqual(M.directDebts(t), 2);
  assert.deepStrictEqual(M.transfers(t), [{ from: "c", to: "a", amount: 100 }]);
});
test("settle: debts in both directions between two people count once", function () {
  var t = { friends: [{ id: "a" }, { id: "b" }], payments: [], expenses: [
    { payer: "a", amount: 300, split: ["b"], shares: { b: 300 } }, { payer: "b", amount: 100, split: ["a"], shares: { a: 100 } }] };
  assert.strictEqual(M.directDebts(t), 1);
  assert.deepStrictEqual(M.transfers(t), [{ from: "b", to: "a", amount: 200 }]);
});
test("settle: once paid, nothing is left", function () {
  var t = { friends: [{ id: "a" }, { id: "b" }], expenses: [{ payer: "a", amount: 200, split: ["a", "b"] }], payments: [{ from: "b", to: "a", amount: 100 }] };
  assert.deepStrictEqual(M.transfers(t), []);
});

console.log("\nALL " + count + " PASSED");
