import { appConfig } from "../app/appConfig";
import { profile as profileData } from "../data/profile";
import type { Profile } from "../types/portfolio";
import { safeUrl } from "./links";

/** Phone, socials, resume, and photo follow appConfig. Profile data supplies the rest. */
export function resolveProfile(base: Profile = profileData): Profile {
  return {
    ...base,
    showPhone: appConfig.phoneVisibility && Boolean(base.phone),
    linkedinUrl: safeUrl(appConfig.socialLinks.linkedin),
    githubUrl: safeUrl(appConfig.socialLinks.github),
    instagramUrl: safeUrl(appConfig.socialLinks.instagram),
    resumeUrl: safeUrl(appConfig.resumeUrl),
    photoUrl: safeUrl(appConfig.photoUrl)
  };
}
