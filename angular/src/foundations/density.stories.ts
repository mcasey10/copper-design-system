// Foundations/Density: a live sample, the Density tokens in both modes, and each mode's class, from the token file
// (foundations.ts).
import type { Meta, StoryObj } from "@storybook/angular";
import { DensityPage } from "./foundations";

const meta: Meta<DensityPage> = {
  title: "Foundations/Density",
  component: DensityPage,
  parameters: { controls: { disable: true } },
};
export default meta;

export const Density: StoryObj<DensityPage> = { name: "Density" };
