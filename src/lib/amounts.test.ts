import assert from "node:assert/strict";
import { test } from "node:test";
import { formatAmount, toBase } from "./amounts.ts";

test("toBase converts entry units to grams, millilitres or a count", () => {
	assert.deepEqual(toBase(4, "dl"), [400, "volume"]);
	assert.deepEqual(toBase(1.5, "tsp"), [7.5, "volume"]);
	assert.deepEqual(toBase(2, "tbsp"), [30, "volume"]);
	assert.deepEqual(toBase(1.2, "kg"), [1200, "weight"]);
	assert.deepEqual(toBase(16, "cl"), [160, "drink"]);
	assert.deepEqual(toBase(2), [2, "count"]);
});

test("volume picks the unit you would measure with", () => {
	const cases: [number, string][] = [
		[1500, "1 1/2 l"],
		[400, "4 dl"],
		[175, "1 3/4 dl"],
		[180, "1.8 dl"],
		[112.5, "1.1 dl"],
		[50, "1/2 dl"],
		[75, "5 tbsp"],
		[30, "2 tbsp"],
		[22.5, "1 1/2 tbsp"],
		[20, "1 1/3 tbsp"],
		[16, "1 tbsp"],
		[10, "2 tsp"],
		[7.5, "1 1/2 tsp"],
		[2.5, "1/2 tsp"],
		[4, "4 ml"],
		[2, "2 ml"],
	];
	for (const [ml, expected] of cases)
		assert.equal(formatAmount(ml, "volume", "en"), expected, `${ml} ml`);
});

test("scaled amounts stay readable", () => {
	// 4 dl for 12 servings, scaled to 14 and to 10.
	assert.equal(formatAmount((400 / 12) * 14, "volume", "en"), "4 2/3 dl");
	assert.equal(formatAmount((400 / 12) * 10, "volume", "en"), "3 1/3 dl");
	// 1/2 tsp for 12 servings, scaled to 14: no friendly fraction of a spoon.
	assert.equal(formatAmount((2.5 / 12) * 14, "volume", "en"), "2.9 ml");
	assert.equal(formatAmount((480 / 12) * 14, "weight", "en"), "560 g");
	assert.equal(formatAmount((1 / 12) * 14, "count", "en"), "1.2");
	assert.equal(formatAmount((4 / 6) * 9, "count", "en"), "6");
});

test("weight, drinks and counts", () => {
	assert.equal(formatAmount(480, "weight", "en"), "480 g");
	assert.equal(formatAmount(1250, "weight", "en"), "1.25 kg");
	assert.equal(formatAmount(160, "drink", "en"), "16 cl");
	assert.equal(formatAmount(10, "drink", "en"), "10 ml");
	assert.equal(formatAmount(0.5, "count", "en"), "1/2");
	assert.equal(formatAmount(5, "count", "en"), "5");
});

test("Swedish labels and decimal comma", () => {
	assert.equal(formatAmount(30, "volume", "sv"), "2 msk");
	assert.equal(formatAmount(7.5, "volume", "sv"), "1 1/2 tsk");
	assert.equal(formatAmount(2, "volume", "sv"), "2 krm");
	assert.equal(formatAmount(180, "volume", "sv"), "1,8 dl");
	assert.equal(formatAmount(1250, "weight", "sv"), "1,25 kg");
});
