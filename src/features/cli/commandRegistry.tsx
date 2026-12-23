import type { Command, Profile, Project } from "../../types/portfolio";
import { resolveProfile } from "../../utils/publicContent";
import { copyTextToClipboard } from "../../utils/clipboard";
import { isSafeUrl } from "../../utils/links";
import { experience } from "../../data/experience";
import { skills } from "../../data/skills";
import { education } from "../../data/education";
import { certifications } from "../../data/certifications";
import { community } from "../../data/community";
import { projects } from "../../data/projects";
import { GOOD_NEWS_NOTE, QUIET_VERSES } from "./gospelNotes";

export const aliases: Record<string, string> = {
  me: "whoami",
  work: "experience",
  stack: "skills",
  edu: "education",
  mail: "contact",
  tictactoe: "ttt",
  "pac-man": "pacman",
  minesweeper: "mines",
  lofi: "music",
  hymns: "music"
};

export const completableCommands = [
  "help",
  "whoami",
  "about",
  "experience",
  "education",
  "skills",
  "certifications",
  "community",
  "projects",
  "contact",
  "socials",
  "resume",
  "ls",
  "cat",
  "cat about.md",
  "cat whoami.json",
  "cat contact.vcf",
  "cat skills.txt",
  "cat experience.md",
  "cat education.md",
  "cat certifications.md",
  "cat community.md",
  "cat projects.md",
  "open",
  "open finder",
  "open gui",
  "open github",
  "open linkedin",
  "open instagram",
  "open projects",
  "finder",
  "pwd",
  "date",
  "guitar",
  "games",
  "music",
  "lofi",
  "snake",
  "pacman",
  "2048",
  "flappy",
  "mines",
  "ttt",
  "memory",
  "rps",
  "clear",
  "gui",
  "cli",
  "me",
  "work",
  "stack",
  "edu",
  "mail",
  "hire-me",
  "sudo hire-me"
];

function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      {isSafeUrl(project.liveUrl) ? (
        <div>
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
            Live demo
          </a>
        </div>
      ) : null}
      {isSafeUrl(project.repositoryUrl) ? (
        <div>
          <a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">
            Repository
          </a>
        </div>
      ) : null}
    </>
  );
}

const outputClass = "whitespace-pre-wrap font-mono text-[13px] leading-[1.7] text-ink";
const outputHeaderClass = "mt-1 mb-2 text-green-bright";
const labelClass = "text-green-muted sm:min-w-[105px]";
const helpRowClass = "my-1 flex flex-col pl-2 sm:my-0.5 sm:flex-row sm:gap-3";
const helpCmdClass = "text-green-bright sm:min-w-[132px]";
const kvRowClass = "my-1 flex flex-col sm:flex-row sm:gap-3";
const contactBtnClass =
  "min-h-11 cursor-pointer rounded-md border border-green/70 bg-green/5 px-4 py-2 font-mono text-xs text-green transition-all duration-150 hover:bg-green hover:text-bg";

function renderGoodNewsOutput() {
  return (
    <div className={outputClass}>
      <div className={outputHeaderClass}>┌──[ {GOOD_NEWS_NOTE.fileName} · {GOOD_NEWS_NOTE.title.toUpperCase()} ]</div>
      <div className="space-y-2.5 pl-2 text-ink-muted">
        {GOOD_NEWS_NOTE.lines.map((line, idx) => (
          <p key={idx}>{line}</p>
        ))}
        <div className="border-l-2 border-green/50 pl-3 text-ink italic">
          “{GOOD_NEWS_NOTE.verse}”
          <div className="mt-0.5 text-xs not-italic text-green-bright">
            — {GOOD_NEWS_NOTE.reference}
          </div>
        </div>
        <div className="pt-1 text-xs text-ink-dim">
          [*] Type <span className="text-green">stillness</span> to open a quiet gift and Gospel path.
        </div>
      </div>
    </div>
  );
}

function renderQuietVerse(keyword: string) {
  const match =
    QUIET_VERSES.find((v) => v.keywords.includes(keyword)) ?? QUIET_VERSES[0];
  return (
    <div className={outputClass}>
      <div className="border-l-2 border-green/50 pl-3 italic text-ink">
        “{match.text}”
      </div>
      <div className="mt-1 pl-3 text-xs text-green-bright">— {match.reference}</div>
      <div className="mt-2 pl-3 text-xs text-ink-dim">
        [*] Quiet file: <span className="text-green">cat {GOOD_NEWS_NOTE.fileName}</span> · Gift: <span className="text-green">stillness</span>
      </div>
    </div>
  );
}

export function buildCommandRegistry(profile: Profile = resolveProfile()): Command[] {
  const primaryEducation = education[0];
  return [
    {
      name: "help",
      description: "Command directory",
      handler: () => (
        <div className="whitespace-pre-wrap font-mono text-[13px] leading-[1.75] text-ink">
          <div className="mb-2 text-green-muted">┌──[ <span className="font-semibold text-green-bright">iKG OS COMMAND DIRECTORY</span> ]</div>
          <div className="mt-2 mb-1 text-green">[+] PROFILE</div>
          <div className={helpRowClass}><span className={helpCmdClass}>whoami</span> <span>Display professional identity <span className="text-ink-dim">(alias: me)</span></span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>about</span> <span>Read developer profile</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>experience</span> <span>View professional experience <span className="text-ink-dim">(alias: work)</span></span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>education</span> <span>View academic background <span className="text-ink-dim">(alias: edu)</span></span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>skills</span> <span>Explore technical skills <span className="text-ink-dim">(alias: stack)</span></span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>certifications</span> <span>View certifications</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>community</span> <span>View community work</span></div>
          <div className="mt-2.5 mb-1 text-green">[+] WORK</div>
          <div className={helpRowClass}><span className={helpCmdClass}>projects</span> <span>Browse selected projects</span></div>
          <div className="mt-2.5 mb-1 text-green">[+] SYSTEM</div>
          <div className={helpRowClass}><span className={helpCmdClass}>help</span> <span>Show command directory</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>clear</span> <span>Clear terminal output</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>gui</span> <span>Switch to graphical portfolio</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>cli</span> <span>Return to iKG OS</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>contact</span> <span>Display contact options <span className="text-ink-dim">(alias: mail)</span></span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>socials</span> <span>Display professional links</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>resume</span> <span>Open resume when configured</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>sudo hire-me</span> <span>Show how to get in touch</span></div>
          <div className="mt-2.5 mb-1 text-green">[+] SHELL &amp; EXTRAS</div>
          <div className={helpRowClass}><span className={helpCmdClass}>ls</span> <span>List virtual portfolio files</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>cat &lt;file&gt;</span> <span>Read a file (e.g. cat about.md)</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>open &lt;target&gt;</span> <span>Open finder, projects, gui, linkedin, github, instagram</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>pwd / date</span> <span>Print current path or local time</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>guitar</span> <span>Show a quick chord chart</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>games</span> <span>Open Arcade (snake, pacman, 2048, flappy, mines, ttt, memory, rps)</span></div>
          <div className={helpRowClass}><span className={helpCmdClass}>music</span> <span>Open Lo-Fi Hymns music player</span></div>
          <div className="mt-3 text-xs text-ink-dim">└─ [*] TIP: Press Cmd/Ctrl+K for Spotlight, or Tab to autocomplete.</div>
        </div>
      )
    },
    {
      name: "whoami",
      description: "Display professional identity",
      handler: () => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>IDENTITY RECORD</div>
          <div className={kvRowClass}><span className={labelClass}>NAME</span><span>{profile.name}</span></div>
          <div className={kvRowClass}><span className={labelClass}>ROLE</span><span>{profile.role}</span></div>
          <div className={kvRowClass}><span className={labelClass}>FOCUS</span><span>{profile.focus.join(", ")}</span></div>
          {primaryEducation ? (
            <>
              <div className={kvRowClass}><span className={labelClass}>EDUCATION</span><span>{primaryEducation.degree}</span></div>
              <div className={kvRowClass}><span className={labelClass}>UNIVERSITY</span><span>{primaryEducation.institution}{primaryEducation.location ? `, ${primaryEducation.location}` : ""}</span></div>
            </>
          ) : null}
          <div className="mt-2.5 text-green-bright">PROFILE STATUS: LOADED</div>
        </div>
      )
    },
    {
      name: "about",
      description: "Read developer profile",
      handler: () => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>ABOUT KRUNAL</div>
          <p className="mb-2 whitespace-pre-wrap text-ink-muted">{profile.summary}</p>
        </div>
      )
    },
    {
      name: "experience",
      description: "View professional experience",
      handler: () => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>PROFESSIONAL RECORDS</div>
          {experience.map((job, idx) => (
            <div key={job.id} className="my-3">
              <div className="font-semibold text-green-bright">[{String(idx + 1).padStart(2, "0")}] {job.organization} · {job.location}</div>
              <div className="mt-0.5 mb-1.5 text-ink-muted">{job.role} | {job.period}</div>
              <div className="my-0.5 text-ink">{job.responsibilities[0]}</div>
              {job.responsibilities.slice(1).map((r, i) => (
                <div key={i} className="my-0.5 pl-1 text-ink-muted">{r}</div>
              ))}
            </div>
          ))}
          <div className="mt-2.5 text-ink-dim">{experience.length} RECORDS FOUND.</div>
        </div>
      )
    },
    {
      name: "skills",
      description: "Explore technical skills",
      handler: () => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>TECHNICAL SKILL INDEX</div>
          {skills.map((group) => (
            <div key={group.category} className="my-2">
              <div className="text-green-bright">[{group.category}]</div>
              <div className="text-ink">{group.items.join(" · ")}</div>
            </div>
          ))}
        </div>
      )
    },
    {
      name: "education",
      description: "View academic background",
      handler: () => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>ACADEMIC RECORD</div>
          {education.map((edu) => (
            <div key={edu.id} className="my-2">
              <div className="font-semibold text-green-bright">{edu.institution}{edu.location ? ` · ${edu.location}` : ""}</div>
              <div className="text-ink">{edu.degree}</div>
              <div className="text-ink-dim">{edu.period}</div>
            </div>
          ))}
        </div>
      )
    },
    {
      name: "certifications",
      description: "View certifications",
      handler: () => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>CERTIFICATION INDEX</div>
          {certifications.map((cert, idx) => (
            <div key={cert.id} className="my-1.5">
              <span className="text-green-muted">{String(idx + 1).padStart(2, "0")}.</span> {cert.name}
            </div>
          ))}
        </div>
      )
    },
    {
      name: "community",
      description: "View community work",
      handler: () => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>COMMUNITY WORK</div>
          {community.map((c) => (
            <div key={c.id} className="my-1.5">
              <div className="font-semibold text-green-bright">{c.organization}</div>
              <div className="text-ink-dim">{c.period}</div>
              <div className="text-ink-muted">{c.description}</div>
            </div>
          ))}
        </div>
      )
    },
    {
      name: "projects",
      description: "Browse selected projects",
      handler: () => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>PROJECT DIRECTORY</div>
          {projects.length === 0 ? (
            <div className="text-ink-muted">
              No project records have been added yet.<br />
              Project entries will appear here when project details are configured.
            </div>
          ) : (
            projects.map((project) => (
              <div key={project.id} className="my-2">
                <div className="font-semibold text-green-bright">{project.title}</div>
                <div>{project.role}</div>
                <div>{project.description}</div>
                <div>{project.technologies.join(" · ")}</div>
                <ProjectLinks project={project} />
              </div>
            ))
          )}
        </div>
      )
    },
    {
      name: "contact",
      description: "Display contact options",
      handler: (addToast) => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>CONTACT CHANNELS</div>
          <div className={kvRowClass}><span className={labelClass}>EMAIL</span><span className="break-all">{profile.email}</span></div>
          <div className="my-3 flex gap-2.5">
            <button className={contactBtnClass} onClick={() => window.location.href = `mailto:${profile.email}`}>
              SEND EMAIL
            </button>
            <button className={contactBtnClass} onClick={() => {
              void copyTextToClipboard(profile.email).then((copied) => {
                if (copied) {
                  addToast?.("Email copied to clipboard", "success");
                } else {
                  addToast?.("Could not copy email. Please copy it manually.", "error");
                }
              });
            }}>
              COPY EMAIL
            </button>
          </div>
          {profile.showPhone && profile.phone ? (
            <div className="mt-2.5 text-ink-muted">Phone: {profile.phone}</div>
          ) : null}
        </div>
      )
    },
    {
      name: "socials",
      description: "Display professional links",
      handler: (addToast) => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>PROFESSIONAL LINKS</div>
          {profile.linkedinUrl ? (
            <div>
              <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" onClick={() => addToast?.("Opening LinkedIn", "info")}>
                LinkedIn
              </a>
            </div>
          ) : null}
          {profile.githubUrl ? (
            <div>
              <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" onClick={() => addToast?.("Opening GitHub", "info")}>
                GitHub
              </a>
            </div>
          ) : null}
          {profile.instagramUrl ? (
            <div>
              <a href={profile.instagramUrl} target="_blank" rel="noopener noreferrer" onClick={() => addToast?.("Opening Instagram", "info")}>
                Instagram (@krunalgamitt)
              </a>
            </div>
          ) : null}
          {!profile.linkedinUrl && !profile.githubUrl && !profile.instagramUrl && (
            <div className="text-ink-muted">
              Social links are not configured yet.
            </div>
          )}
        </div>
      )
    },
    {
      name: "resume",
      description: "Open resume when configured",
      handler: (addToast) => {
        if (profile.resumeUrl) {
          addToast?.("Opening resume", "info");
          window.open(profile.resumeUrl, "_blank", "noopener,noreferrer");
          return <div className={outputClass}>Opening resume...</div>;
        }
        return <div className={outputClass}>Resume download is not configured yet.</div>;
      }
    },
    {
      name: "hire-me",
      description: "Show how to get in touch",
      handler: (addToast) => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>CONTACT REQUEST</div>
          <p className="mb-2 text-ink-muted">A note for hiring conversations. This does not confirm availability.</p>
          <div className={kvRowClass}><span className={labelClass}>EMAIL</span><span className="break-all">{profile.email}</span></div>
          <div className="my-3 flex gap-2.5">
            <button className={contactBtnClass} onClick={() => { window.location.href = `mailto:${profile.email}`; }}>
              SEND EMAIL
            </button>
            <button className={contactBtnClass} onClick={() => {
              void copyTextToClipboard(profile.email).then((copied) => {
                if (copied) {
                  addToast?.("Email copied to clipboard", "success");
                } else {
                  addToast?.("Could not copy email. Please copy it manually.", "error");
                }
              });
            }}>
              COPY EMAIL
            </button>
          </div>
        </div>
      )
    },
    {
      name: "ls",
      description: "List virtual portfolio files",
      handler: (_addToast, args = []) => {
        const showHidden = args.some(
          (arg) => arg === "-a" || arg === "-la" || arg === "-al" || arg === "--all"
        );
        return (
          <div className={outputClass}>
            <div className={outputHeaderClass}>┌──[ /home/guest/ikg_os ]</div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1 pl-2 sm:grid-cols-3">
              <span className="text-green-bright">profile/</span>
              <span className="text-green-bright">experience/</span>
              <span className="text-green-bright">skills/</span>
              <span className="text-green-bright">projects/</span>
              <span className="text-green-bright">education/</span>
              <span className="text-green-bright">certifications/</span>
              <span className="text-green-bright">community/</span>
              <span className="text-ink">about.md</span>
              <span className="text-ink">whoami.json</span>
              <span className="text-ink">contact.vcf</span>
              <span className="text-ink">skills.txt</span>
              <span className="text-ink">experience.md</span>
              {showHidden && <span className="text-green-bright/80">{GOOD_NEWS_NOTE.fileName}</span>}
            </div>
            <div className="mt-2.5 text-xs text-ink-dim">
              [*] Try:{" "}
              <span className="text-green">
                {showHidden ? `cat ${GOOD_NEWS_NOTE.fileName}` : "cat about.md"}
              </span>{" "}
              or <span className="text-green">cat skills.txt</span>
            </div>
          </div>
        );
      }
    },
    {
      name: "cat",
      description: "Read a virtual portfolio file",
      handler: (_addToast, args = []) => {
        const file = args[0]?.toLowerCase().replace(/^.\//, "");
        if (!file) {
          return (
            <div className={outputClass}>
              <div className="text-warning">Usage: cat &lt;file&gt;</div>
              <div className="mt-1 text-ink-muted">
                Available: about.md, whoami.json, contact.vcf, skills.txt, experience.md, education.md, certifications.md, community.md, projects.md
              </div>
            </div>
          );
        }
        switch (file) {
          case "about.md":
            return (
              <div className={outputClass}>
                <div className={outputHeaderClass}># {profile.name}</div>
                <p className="text-ink-muted">{profile.summary}</p>
              </div>
            );
          case "whoami.json":
            return (
              <pre className={`${outputClass} text-green-bright/90`}>
                {JSON.stringify(
                  {
                    name: profile.name,
                    role: profile.role,
                    focus: profile.focus,
                    education: primaryEducation
                      ? `${primaryEducation.degree} — ${primaryEducation.institution}`
                      : undefined,
                    linkedin: profile.linkedinUrl || undefined,
                    github: profile.githubUrl || undefined,
                    instagram: profile.instagramUrl || undefined
                  },
                  null,
                  2
                )}
              </pre>
            );
          case "contact.vcf":
            return (
              <pre className={outputClass}>
                {[
                  "BEGIN:VCARD",
                  `FN:${profile.name}`,
                  `TITLE:${profile.role}`,
                  `EMAIL:${profile.email}`,
                  profile.showPhone && profile.phone ? `TEL:${profile.phone}` : null,
                  profile.linkedinUrl ? `URL;TYPE=LinkedIn:${profile.linkedinUrl}` : null,
                  profile.githubUrl ? `URL;TYPE=GitHub:${profile.githubUrl}` : null,
                  profile.instagramUrl ? `URL;TYPE=Instagram:${profile.instagramUrl}` : null,
                  "END:VCARD"
                ]
                  .filter(Boolean)
                  .join("\n")}
              </pre>
            );
          case "skills.txt":
            return (
              <div className={outputClass}>
                {skills.map((group) => (
                  <div key={group.category} className="my-1.5">
                    <div className="text-green-bright">[{group.category}]</div>
                    <div className="text-ink-muted">{group.items.join(", ")}</div>
                  </div>
                ))}
              </div>
            );
          case "experience.md":
            return (
              <div className={outputClass}>
                {experience.map((job) => (
                  <div key={job.id} className="my-2">
                    <div className="font-semibold text-green-bright">## {job.organization} ({job.period})</div>
                    <div className="text-ink-muted">{job.role} · {job.location}</div>
                    {job.responsibilities.map((r, i) => (
                      <div key={i} className="pl-2 text-ink">- {r}</div>
                    ))}
                  </div>
                ))}
              </div>
            );
          case "education.md":
            return (
              <div className={outputClass}>
                {education.map((edu) => (
                  <div key={edu.id} className="my-1.5">
                    <div className="font-semibold text-green-bright">## {edu.institution}</div>
                    <div className="text-ink">{edu.degree} ({edu.period})</div>
                  </div>
                ))}
              </div>
            );
          case "certifications.md":
            return (
              <div className={outputClass}>
                {certifications.map((cert) => (
                  <div key={cert.id} className="my-1">- {cert.name}</div>
                ))}
              </div>
            );
          case "community.md":
            return (
              <div className={outputClass}>
                {community.map((c) => (
                  <div key={c.id} className="my-1.5">
                    <div className="font-semibold text-green-bright">## {c.organization} ({c.period})</div>
                    <div className="text-ink-muted">{c.description}</div>
                  </div>
                ))}
              </div>
            );
          case "projects.md":
            return (
              <div className={outputClass}>
                {projects.length === 0 ? (
                  <div className="text-ink-muted">No project records configured yet.</div>
                ) : (
                  projects.map((p) => (
                    <div key={p.id} className="my-2">
                      <div className="font-semibold text-green-bright">## {p.title}</div>
                      <div>{p.description}</div>
                    </div>
                  ))
                )}
              </div>
            );
          case GOOD_NEWS_NOTE.fileName:
            return renderGoodNewsOutput();
          default:
            return (
              <div className="text-error">
                cat: {args[0]}: No such file. Try <span className="text-green">ls</span> to see available files.
              </div>
            );
        }
      }
    },
    {
      name: "open",
      description: "Open a link or app target",
      handler: (addToast, args = []) => {
        const target = args[0]?.toLowerCase();
        if (!target) {
          return (
            <div className={outputClass}>
              <div className="text-warning">Usage: open &lt;target&gt;</div>
              <div className="mt-1 text-ink-muted">
                Targets: finder, projects, gui, github, instagram, linkedin, resume
              </div>
            </div>
          );
        }
        const urls: Record<string, string | undefined> = {
          github: profile.githubUrl,
          instagram: profile.instagramUrl,
          linkedin: profile.linkedinUrl,
          resume: profile.resumeUrl
        };
        if (target === "projects") {
          return (
            <div className={outputClass}>
              {projects.length === 0
                ? "No project records configured yet. Use Finder or type `projects`."
                : "Type `projects` to browse configured projects."}
            </div>
          );
        }
        const url = urls[target];
        if (url && isSafeUrl(url)) {
          addToast?.(`Opening ${target}`, "info");
          window.open(url, "_blank", "noopener,noreferrer");
          return <div className={outputClass}>Opening {target}...</div>;
        }
        return (
          <div className={outputClass}>
            {target in urls
              ? `${target} is not configured yet.`
              : `Unknown target: ${args[0]}. Try finder, projects, gui, github, instagram, linkedin, or resume.`}
          </div>
        );
      }
    },
    {
      name: "pwd",
      description: "Print working directory",
      handler: () => <div className={outputClass}>/home/guest/ikg_os</div>
    },
    {
      name: "date",
      description: "Display local date and time",
      handler: () => <div className={outputClass}>{new Date().toString()}</div>
    },
    {
      name: "guitar",
      description: "Display a quick guitar chord diagram",
      handler: () => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>┌──[ GUITAR · G MAJOR CHORD ]</div>
          <pre className="pl-2 font-mono text-[12.5px] leading-[1.35] text-green-bright">
{[
  "e |---3---|  (high E)",
  "B |---0---|",
  "G |---0---|",
  "D |---0---|",
  "A |---2---|",
  "E |---3---|  (low E)"
].join("\n")}
          </pre>
          <div className="mt-2 pl-2 text-xs text-ink-muted">
            Sometimes debugging feels a lot like tuning a guitar — one half-step makes everything click.
          </div>
        </div>
      )
    },
    {
      name: "good-news",
      description: "Read a quiet note",
      handler: () => renderGoodNewsOutput()
    },
    {
      name: "sdg",
      description: "Soli Deo Gloria",
      handler: () => (
        <div className={outputClass}>
          <div className={outputHeaderClass}>Soli Deo Gloria</div>
          <div className="pl-2 text-ink-muted">To God alone be the glory.</div>
          <div className="mt-2 pl-2 text-xs text-ink-dim">
            [*] <span className="text-green">cat {GOOD_NEWS_NOTE.fileName}</span>
          </div>
        </div>
      )
    },
    {
      name: "grace",
      description: "Quiet note on grace",
      handler: () => renderQuietVerse("grace")
    },
    {
      name: "hope",
      description: "Quiet note on hope",
      handler: () => renderQuietVerse("hope")
    },
    {
      name: "peace",
      description: "Quiet note on peace",
      handler: () => renderQuietVerse("peace")
    },
    {
      name: "truth",
      description: "Quiet note on truth",
      handler: () => renderQuietVerse("truth")
    },
    {
      name: "light",
      description: "Quiet note on light",
      handler: () => renderQuietVerse("light")
    },
    {
      name: "gospel",
      description: "Read a quiet note",
      handler: () => renderGoodNewsOutput()
    },
    {
      name: "stillness",
      description: "Open Stillness — Book of Encouragement",
      handler: () => null
    },
    {
      name: "book",
      description: "Open Stillness — Book of Encouragement",
      handler: () => null
    },
    {
      name: "purpose",
      description: "Open Stillness — Book of Encouragement",
      handler: () => null
    },
    {
      name: "games",
      description: "Open iKG OS Arcade",
      handler: () => null
    },
    {
      name: "music",
      description: "Open Lo-Fi Hymns music player",
      handler: () => null
    },
    {
      name: "play",
      description: "Launch an arcade game",
      handler: () => null
    },
    {
      name: "snake",
      description: "Play Snake",
      handler: () => null
    },
    {
      name: "pacman",
      description: "Play Pac-Man",
      handler: () => null
    },
    {
      name: "flappy",
      description: "Play Flappy Pixel",
      handler: () => null
    },
    {
      name: "mines",
      description: "Play Minesweeper",
      handler: () => null
    },
    {
      name: "rps",
      description: "Play Rock Paper Scissors",
      handler: () => null
    },
    {
      name: "2048",
      description: "Play 2048",
      handler: () => null
    },
    {
      name: "ttt",
      description: "Play Tic-Tac-Toe",
      handler: () => null
    },
    {
      name: "memory",
      description: "Play Memory Match",
      handler: () => null
    },
    {
      name: "clear",
      description: "Clear terminal output",
      handler: () => null
    },
    {
      name: "finder",
      description: "Open Finder file browser",
      handler: () => null
    },
    {
      name: "gui",
      description: "Switch to graphical portfolio",
      handler: () => null
    },
    {
      name: "cli",
      description: "Return to iKG OS",
      handler: () => null
    }
  ];
}

export function resolveCommand(name: string, args: string[], registry: Command[]): Command | null {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === "sudo" && args[0]?.toLowerCase() === "hire-me") {
    return registry.find((c) => c.name === "hire-me") ?? null;
  }
  if (normalized === "good" && args[0]?.toLowerCase() === "news") {
    return registry.find((c) => c.name === "good-news") ?? null;
  }
  if (normalized === "john" && args[0]?.replace(/\s+/g, "") === "3:16") {
    return registry.find((c) => c.name === "good-news") ?? null;
  }
  const direct = registry.find((c) => c.name === normalized);
  if (direct) return direct;
  const aliasTarget = aliases[normalized];
  if (aliasTarget) {
    return registry.find((c) => c.name === aliasTarget) ?? null;
  }
  return null;
}
