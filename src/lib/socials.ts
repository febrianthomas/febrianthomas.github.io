import { SOCIAL_PLATFORMS } from "@/constants/socials";
import type { SiteText } from "@/types/i18n";

export function getSocialLinks(socialsText: SiteText["about"]["socials"]) {
  return SOCIAL_PLATFORMS.map((platform) => ({
    ...socialsText[platform.key],
    icon: platform.icon,
    color: platform.color,
  }));
}
