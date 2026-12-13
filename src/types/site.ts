import type { SUPPORT_BUTTON_IDS } from "@/constants/post";

export type SupportButtonId = (typeof SUPPORT_BUTTON_IDS)[number];

export type SupportButtonStatus = Partial<Record<SupportButtonId, boolean>>;

export type AboutItem = {
  name: string;
  image: string;
  details?: string[];
};

export type AboutSection = {
  title: string;
  empty: string;
  items: AboutItem[];
};
