import assert from "node:assert/strict";
import test from "node:test";
import { remarkImageGrid } from "../src/plugins/remark-image-grid.js";

test("an MDX container keeps prose surrounding a grid without blank lines", () => {
	const img = { type: "image", url: "./cover.webp", alt: "Cover" };
	const empty = { type: "mdxJsxFlowElement", name: "Divider", children: [] };
	const container = {
		type: "mdxJsxFlowElement",
		name: "Section",
		children: [
			{
				type: "paragraph",
				children: [
					{ type: "text", value: "Before\n[grid]\n" },
					img,
					{ type: "text", value: "\n[/grid]\nAfter" },
				],
			},
			empty,
		],
	};
	remarkImageGrid()({ type: "root", children: [container] });
	const [before, grid, after, divider] = container.children;
	assert.equal(before.children[0].value, "Before");
	assert.ok(grid.data.hProperties.className.includes("image-grid"));
	assert.deepEqual(grid.children, [img]);
	assert.equal(after.children[0].value, "After");
	assert.equal(divider, empty);
});
