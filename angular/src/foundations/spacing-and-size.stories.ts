// Foundations/Spacing and size: the spacing, radius, size, stroke and elevation scales, from the token file
// (foundations.ts).
import type { Meta, StoryObj } from "@storybook/angular";
import { SpacingAndSizePage } from "./foundations";

const meta: Meta<SpacingAndSizePage> = {
  title: "Foundations/Spacing and size",
  component: SpacingAndSizePage,
  parameters: { controls: { disable: true } },
};
export default meta;

export const SpacingAndSize: StoryObj<SpacingAndSizePage> = { name: "Spacing and size" };
