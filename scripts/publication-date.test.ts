import assert from "node:assert/strict";
import test from "node:test";
import { formatDateToYYYYMMDD } from "../src/utils/date-utils";

test("archive dates roll over at Shanghai midnight, not UTC midnight", () => {
	assert.equal(
		formatDateToYYYYMMDD(new Date("2025-12-31T15:59:59Z")),
		"2025-12-31",
	);
	assert.equal(
		formatDateToYYYYMMDD(new Date("2025-12-31T16:00:00Z")),
		"2026-01-01",
	);
});

test("date-only frontmatter keeps its original calendar day", () => {
	assert.equal(formatDateToYYYYMMDD(new Date("2020-01-01")), "2020-01-01");
});
