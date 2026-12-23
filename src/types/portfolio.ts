import type { ReactNode } from "react";

export interface Profile {
  name: string;
  role: string;
  focus: string[];
  email: string;
  phone?: string;
  showPhone: boolean;
  linkedinUrl?: string;
  githubUrl?: string;
  instagramUrl?: string;
  resumeUrl?: string;
  photoUrl?: string;
  tagline: string;
  summary: string;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  location: string;
  role: string;
  period: string;
  responsibilities: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  location: string;
  degree: string;
  period: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer?: string;
  year?: string;
}

export interface CommunityItem {
  id: string;
  organization: string;
  period: string;
  description: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  role: string;
  technologies: string[];
  image?: string;
  liveUrl?: string;
  repositoryUrl?: string;
  featured?: boolean;
}

export interface Command {
  name: string;
  description: string;
  aliases?: string[];
  handler: (
    addToast?: (msg: string, type: "success" | "error" | "info") => void,
    args?: string[]
  ) => ReactNode;
}

export type AppMode = "cli" | "gui";

export interface TerminalRecord {
  id: string;
  command: string;
  output: ReactNode;
  timestamp: number;
}
