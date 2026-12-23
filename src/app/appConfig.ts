export const appConfig = {
  defaultMode: "cli" as const,
  persistMode: true,
  storageKey: "ikg_os_mode",
  legacyStorageKey: "krunal_os_mode",
  bootSequence: true,
  bootDuration: 3000,
  /** When false, the phone number in profile data stays hidden. */
  phoneVisibility: false,
  socialLinks: {
    linkedin: "https://in.linkedin.com/in/krunal-gamit",
    github: "https://github.com/krunal-gamit",
    instagram: "https://www.instagram.com/krunalgamitt"
  },
  resumeUrl: "",
  photoUrl: "",
  /** Fill in after a domain is chosen. Leave empty until then. */
  canonicalUrl: "",
  socialPreviewImage: "",
  /** Optional path or URL to override the code-rendered mode-switch animation with a custom GIF. */
  modeSwitchLoaderGif: "",
  modeSwitchDuration: 2100,
  reducedMotion: false
};
