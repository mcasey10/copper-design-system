// Text at 200%, for a story: what a browser's text-size setting does, which makes the text larger and nothing else. Every
// element's font size and line height, as the page computed them, are doubled; widths, paddings and icons stay. Browser zoom
// is another thing: it makes the page narrower, which a narrow page shows already.
import { expect } from "storybook/test";

/** Doubles the size of all the text inside an element. */
export function doubleText(root: HTMLElement): void {
  const sizes = [...root.querySelectorAll<HTMLElement>("*")].map((element) => {
    const { fontSize, lineHeight } = getComputedStyle(element);
    return { element, fontSize: parseFloat(fontSize), lineHeight: parseFloat(lineHeight) };
  });
  for (const { element, fontSize, lineHeight } of sizes) {
    element.style.fontSize = `${fontSize * 2}px`;
    if (!Number.isNaN(lineHeight)) element.style.lineHeight = `${lineHeight * 2}px`;
  }
}

/** Nothing in an element is cut or sticks out of it: each box inside is as wide and as tall as what it holds. */
export async function expectNothingCut(root: HTMLElement): Promise<void> {
  const edge = root.getBoundingClientRect();
  for (const element of root.querySelectorAll<HTMLElement>("*")) {
    // An element that isn't drawn (a slot with nothing in it, or what a closed part holds) has no place to be in.
    if (element.getClientRects().length === 0) continue;
    // Nor has one only a screen reader gets.
    if (getComputedStyle(element).clipPath === "inset(50%)") continue;
    const box = element.getBoundingClientRect();
    const name = `${element.tagName.toLowerCase()}.${element.getAttribute("class") ?? ""}`;
    await expect(box.left, `${name} starts inside the frame`).toBeGreaterThanOrEqual(edge.left - 0.5);
    await expect(box.right, `${name} ends inside the frame`).toBeLessThanOrEqual(edge.right + 0.5);
    // An inline element has no box of its own to measure, and a field scrolls what it holds.
    if (getComputedStyle(element).display === "inline" || element instanceof HTMLInputElement || element instanceof SVGElement) continue;
    await expect(element.scrollHeight, `${name} is as tall as its text`).toBeLessThanOrEqual(element.clientHeight + 1);
    await expect(element.scrollWidth, `${name} is as wide as its text`).toBeLessThanOrEqual(element.clientWidth + 1);
  }
}
