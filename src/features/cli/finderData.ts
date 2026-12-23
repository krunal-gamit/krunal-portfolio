import type { Profile } from "../../types/portfolio";
import { experience } from "../../data/experience";
import { skills } from "../../data/skills";
import { projects } from "../../data/projects";
import { education } from "../../data/education";
import { certifications } from "../../data/certifications";
import { community } from "../../data/community";
import { isSafeUrl } from "../../utils/links";
import { GOOD_NEWS_NOTE } from "./gospelNotes";

export type FinderFolderId =
  | "home"
  | "profile"
  | "experience"
  | "skills"
  | "projects"
  | "education"
  | "certifications"
  | "community";

export type FinderItemKind = "folder" | "markdown" | "json" | "contact" | "skills" | "project" | "cert";

export interface FinderItem {
  id: string;
  name: string;
  kind: FinderItemKind;
  folderId: FinderFolderId;
  targetFolder?: FinderFolderId;
  meta: string;
  dateLabel: string;
  terminalCommand?: string;
  title: string;
  subtitle?: string;
  body?: string;
  bullets?: string[];
  tags?: string[];
  email?: string;
  phone?: string;
  links?: Array<{ label: string; url: string }>;
  hidden?: boolean;
  searchKeywords?: string[];
}

export interface FinderFolder {
  id: FinderFolderId;
  label: string;
  emptyMessage?: string;
  terminalCommand?: string;
  items: FinderItem[];
}

export const SIDEBAR_FOLDERS: Array<{ id: FinderFolderId; label: string }> = [
  { id: "home", label: "Home" },
  { id: "profile", label: "Profile" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certifications" },
  { id: "community", label: "Community" }
];

export function buildFinderFolders(profile: Profile): Record<FinderFolderId, FinderFolder> {
  const primaryEdu = education[0];

  const profileItems: FinderItem[] = [
    {
      id: "about-md",
      name: "about.md",
      kind: "markdown",
      folderId: "profile",
      meta: "Markdown · Developer profile",
      dateLabel: "Profile",
      terminalCommand: "about",
      title: profile.name,
      subtitle: `${profile.role} · ${profile.focus.join(" · ")}`,
      body: profile.summary
    },
    {
      id: "whoami-json",
      name: "whoami.json",
      kind: "json",
      folderId: "profile",
      meta: "JSON · Identity record",
      dateLabel: "Identity",
      terminalCommand: "whoami",
      title: "IDENTITY RECORD",
      subtitle: profile.tagline,
      bullets: [
        `Name: ${profile.name}`,
        `Role: ${profile.role}`,
        `Focus: ${profile.focus.join(", ")}`,
        ...(primaryEdu
          ? [
              `Education: ${primaryEdu.degree}`,
              `University: ${primaryEdu.institution}${primaryEdu.location ? `, ${primaryEdu.location}` : ""}`
            ]
          : [])
      ]
    },
    {
      id: "contact-vcf",
      name: "contact.vcf",
      kind: "contact",
      folderId: "profile",
      meta: "vCard · Contact channels",
      dateLabel: "Contact",
      terminalCommand: "contact",
      title: "Contact Channels",
      subtitle: profile.email,
      email: profile.email,
      phone: profile.showPhone ? profile.phone : undefined,
      links: [
        ...(isSafeUrl(profile.linkedinUrl) ? [{ label: "LinkedIn", url: profile.linkedinUrl }] : []),
        ...(isSafeUrl(profile.githubUrl) ? [{ label: "GitHub", url: profile.githubUrl }] : []),
        ...(isSafeUrl(profile.instagramUrl)
          ? [{ label: "Instagram", url: profile.instagramUrl }]
          : []),
        ...(isSafeUrl(profile.resumeUrl) ? [{ label: "Resume PDF", url: profile.resumeUrl }] : [])
      ]
    },
    {
      id: "dot-light",
      name: GOOD_NEWS_NOTE.fileName,
      kind: "markdown",
      folderId: "profile",
      meta: "Hidden note · Markdown",
      dateLabel: GOOD_NEWS_NOTE.reference,
      terminalCommand: `cat ${GOOD_NEWS_NOTE.fileName}`,
      title: GOOD_NEWS_NOTE.title,
      subtitle: GOOD_NEWS_NOTE.subtitle,
      body: `${GOOD_NEWS_NOTE.lines.join("\n\n")}\n\n“${GOOD_NEWS_NOTE.verse}” — ${GOOD_NEWS_NOTE.reference}`,
      hidden: true,
      searchKeywords: ["light", "good news", "gospel", "grace", "hope", "peace", "truth", "jesus", "john 3:16", "sdg"]
    }
  ];

  const experienceItems: FinderItem[] = experience.map((job) => ({
    id: `exp-${job.id}`,
    name: `${job.organization}.md`,
    kind: "markdown",
    folderId: "experience",
    meta: `${job.role} · ${job.location}`,
    dateLabel: job.period,
    terminalCommand: "experience",
    title: `${job.organization} · ${job.location}`,
    subtitle: `${job.role} | ${job.period}`,
    bullets: job.responsibilities
  }));

  const skillItems: FinderItem[] = skills.map((group) => ({
    id: `skill-${group.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name: `${group.category}.txt`,
    kind: "skills",
    folderId: "skills",
    meta: `${group.items.length} items`,
    dateLabel: "Skills",
    terminalCommand: "skills",
    title: group.category,
    subtitle: `${group.items.length} technologies & tools`,
    tags: group.items
  }));

  const projectItems: FinderItem[] = projects.map((project) => ({
    id: `proj-${project.id}`,
    name: `${project.title}.app`,
    kind: "project",
    folderId: "projects",
    meta: project.role,
    dateLabel: "Project",
    terminalCommand: "projects",
    title: project.title,
    subtitle: project.role,
    body: project.description,
    tags: project.technologies,
    links: [
      ...(isSafeUrl(project.liveUrl) ? [{ label: "Live Demo", url: project.liveUrl }] : []),
      ...(isSafeUrl(project.repositoryUrl) ? [{ label: "Repository", url: project.repositoryUrl }] : [])
    ]
  }));

  const educationItems: FinderItem[] = education.map((edu) => ({
    id: `edu-${edu.id}`,
    name: `${edu.institution}.md`,
    kind: "markdown",
    folderId: "education",
    meta: edu.degree,
    dateLabel: edu.period,
    terminalCommand: "education",
    title: `${edu.institution}${edu.location ? ` · ${edu.location}` : ""}`,
    subtitle: edu.degree,
    body: `Period: ${edu.period}`
  }));

  const certificationItems: FinderItem[] = certifications.map((cert) => ({
    id: `cert-${cert.id}`,
    name: `${cert.name}.cert`,
    kind: "cert",
    folderId: "certifications",
    meta: cert.issuer ?? "Certification",
    dateLabel: cert.year ?? "Verified",
    terminalCommand: "certifications",
    title: cert.name,
    subtitle: cert.issuer,
    body: cert.year ? `Year: ${cert.year}` : "Credential details available upon request."
  }));

  const communityItems: FinderItem[] = community.map((item) => ({
    id: `comm-${item.id}`,
    name: `${item.organization}.md`,
    kind: "markdown",
    folderId: "community",
    meta: "Community work",
    dateLabel: item.period,
    terminalCommand: "community",
    title: item.organization,
    subtitle: item.period,
    body: item.description
  }));

  const homeItems: FinderItem[] = [
    {
      id: "folder-profile",
      name: "Profile",
      kind: "folder",
      folderId: "home",
      targetFolder: "profile",
      meta: `${profileItems.filter((item) => !item.hidden).length} items`,
      dateLabel: "Folder",
      title: "Profile",
      subtitle: "Developer summary, identity record, and contact info"
    },
    {
      id: "folder-experience",
      name: "Experience",
      kind: "folder",
      folderId: "home",
      targetFolder: "experience",
      meta: `${experienceItems.length} roles`,
      dateLabel: "Folder",
      title: "Experience",
      subtitle: "Professional employment history"
    },
    {
      id: "folder-skills",
      name: "Skills",
      kind: "folder",
      folderId: "home",
      targetFolder: "skills",
      meta: `${skills.reduce((sum, g) => sum + g.items.length, 0)} skills`,
      dateLabel: "Folder",
      title: "Skills",
      subtitle: "Grouped technologies, OS, and tools"
    },
    {
      id: "folder-projects",
      name: "Projects",
      kind: "folder",
      folderId: "home",
      targetFolder: "projects",
      meta: projectItems.length > 0 ? `${projectItems.length} projects` : "Empty",
      dateLabel: "Folder",
      title: "Projects",
      subtitle:
        projectItems.length > 0
          ? "Selected portfolio projects"
          : "No project records configured yet"
    },
    {
      id: "folder-education",
      name: "Education",
      kind: "folder",
      folderId: "home",
      targetFolder: "education",
      meta: educationItems.length === 1 ? "1 record" : `${educationItems.length} records`,
      dateLabel: "Folder",
      title: "Education",
      subtitle: "Academic background"
    },
    {
      id: "folder-certifications",
      name: "Certifications",
      kind: "folder",
      folderId: "home",
      targetFolder: "certifications",
      meta: `${certificationItems.length} certificates`,
      dateLabel: "Folder",
      title: "Certifications",
      subtitle: "Completed certifications"
    },
    {
      id: "folder-community",
      name: "Community",
      kind: "folder",
      folderId: "home",
      targetFolder: "community",
      meta: `${communityItems.length} record`,
      dateLabel: "Folder",
      title: "Community",
      subtitle: "Volunteer and social welfare work"
    }
  ];

  return {
    home: { id: "home", label: "Home", items: homeItems },
    profile: { id: "profile", label: "Profile", terminalCommand: "about", items: profileItems },
    experience: { id: "experience", label: "Experience", terminalCommand: "experience", items: experienceItems },
    skills: { id: "skills", label: "Skills", terminalCommand: "skills", items: skillItems },
    projects: {
      id: "projects",
      label: "Projects",
      terminalCommand: "projects",
      emptyMessage:
        "No project records have been added yet. Entries will appear here once configured in src/data/projects.ts.",
      items: projectItems
    },
    education: { id: "education", label: "Education", terminalCommand: "education", items: educationItems },
    certifications: {
      id: "certifications",
      label: "Certifications",
      terminalCommand: "certifications",
      items: certificationItems
    },
    community: { id: "community", label: "Community", terminalCommand: "community", items: communityItems }
  };
}
