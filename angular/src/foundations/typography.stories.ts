// Foundations/Typography: every text style with a specimen, from the token file (foundations.ts).
import type { Meta, StoryObj } from "@storybook/angular";
import { TypographyPage } from "./foundations";

const meta: Meta<TypographyPage> = {
  title: "Foundations/Typography",
  component: TypographyPage,
  parameters: { controls: { disable: true } },
};
export default meta;

export const Typography: StoryObj<TypographyPage> = { name: "Typography" };
