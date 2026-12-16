// Foundations/Color: the semantic colors in both themes and the primitive ramps, from the token file (foundations.ts).
import type { Meta, StoryObj } from "@storybook/angular";
import { ColorPage } from "./foundations";

const meta: Meta<ColorPage> = {
  title: "Foundations/Color",
  component: ColorPage,
  parameters: { controls: { disable: true } },
};
export default meta;

export const Color: StoryObj<ColorPage> = { name: "Color" };
