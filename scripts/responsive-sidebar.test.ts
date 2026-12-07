import assert from "node:assert/strict";
import test from "node:test";
import {
	computeGridColumns,
	type GridColumnsInput,
} from "../src/utils/responsive-utils";

const both: GridColumnsInput = {
	enabled: true,
	position: "both",
	tabletSidebar: "left",
	hideSidebarOnPostPage: false,
	isPostPage: true,
	hasLeftWidgets: true,
	hasRightWidgets: true,
	noSidebarContentWidth: 0.6,
};

for (const preferred of ["left", "right"] as const) {
	test(`tablet falls back when the ${preferred} sidebar is empty on this page`, () => {
		const other = preferred === "left" ? "right" : "left";
		const input = { ...both, tabletSidebar: preferred };
		const full = computeGridColumns(input);
		assert.equal(full[`--${preferred}-display-md`], "contents");
		assert.equal(full[`--${other}-display-md`], "none");

		const emptyPreferred = {
			...input,
			hasLeftWidgets: preferred !== "left",
			hasRightWidgets: preferred !== "right",
		};
		const fallback = computeGridColumns(emptyPreferred);
		assert.equal(fallback[`--${other}-display-md`], "contents");
		assert.equal(fallback["--content-ratio-md"], 1);
		const hidden = computeGridColumns({
			...emptyPreferred,
			hideSidebarOnPostPage: true,
		});
		assert.equal(hidden[`--${other}-display-md`], "none");
		assert.equal(hidden["--content-ratio-md"], 0.6);
	});
}
