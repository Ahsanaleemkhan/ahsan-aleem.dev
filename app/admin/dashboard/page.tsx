"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

// ——————————————————————————————————————————————————————————————
// Types
// ——————————————————————————————————————————————————————————————
interface PersonalInfo {
  name: string; title: string; email: string; phone: string;
  location: string; website: string; github: string; linkedin: string;
  upwork?: string;
  bio: string; tagline: string;
}
interface Stat { value: number; suffix: string; label: string; }
interface ExperienceItem {
  id: number; position: string; company: string; period: string;
  current: boolean; logo: string; highlights: string[];
}
interface Project {
  id: number; name: string; url: string; category: string;
  previewMode?: "iframe" | "screenshot";
  screenshot?: string;
}
interface Skill { name: string; level: number; }
interface Education {
  degree: string;
  institution: string;
  duration?: string;
  logo?: string | null;
  tagline?: string;
  note: string;
  highlights?: string[];
  accentColor?: string;
}
interface HeroConfig {
  availabilityText: string;
  headlineTop: string;
  headlineAccent: string;
  description: string;
  roles: string[];
}
interface NavLink {
  label: string;
  href: string;
}
interface SocialLink {
  label: string;
  href: string;
}
interface ProductItem {
  id: number;
  name: string;
  tagline: string;
  description: string;
  category: string;
  emoji: string;
  tags: string[];
  status: string;
  features: string[];
  color: string;
}
interface Content {
  personalInfo: PersonalInfo;
  stats: Stat[];
  experience: ExperienceItem[];
  projects: Project[];
  technicalSkills: Skill[];
  tools: string[];
  education: Education[];
  products: ProductItem[];
  hero: HeroConfig;
  navLinks: NavLink[];
  aboutHighlights: string[];
  socialLinks: SocialLink[];
}

interface ContentApiResponse extends Partial<Content> {
  _meta?: {
    version?: string;
  };
}

type Section =
  | "personal"
  | "hero"
  | "about"
  | "navigation"
  | "socials"
  | "stats"
  | "experience"
  | "projects"
  | "skills"
  | "education"
  | "products";

const DEFAULT_HERO: HeroConfig = {
  availabilityText: "Available for work",
  headlineTop: "Senior Full",
  headlineAccent: "Stack Developer",
  description:
    "Crafting digital experiences with clean code and pixel-perfect design. From custom WordPress themes to scalable MERN applications.",
  roles: ["WordPress Expert", "Shopify Specialist", "MERN Stack Developer", "Full Stack Developer"],
};

const DEFAULT_NAV_LINKS: NavLink[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Products", href: "#products" },
  { label: "Contact", href: "#contact" },
];

const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  { label: "GitHub", href: "https://github.com/Ahsanaleemkhan" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ahsan-aleem-dev" },
  { label: "Upwork", href: "https://www.upwork.com/freelancers/~01a8a3230908761fe4?mp_source=share" },
  { label: "Email", href: "mailto:ahsanaleemofficial@gmail.com" },
];

const DEFAULT_ABOUT_HIGHLIGHTS = [
  "Custom WordPress & Shopify theme development from scratch",
  "MERN Stack applications with real-time features",
  "E-commerce solutions with payment integrations",
  "API development and third-party integrations",
];

function normalizeContent(raw: Partial<Content>): Content {
  const rawHero = (raw.hero ?? {}) as Partial<HeroConfig>;

  const educationArray = Array.isArray(raw.education)
    ? raw.education
    : raw.education
      ? [raw.education as Education]
      : [];

  return {
    personalInfo: raw.personalInfo as PersonalInfo,
    stats: raw.stats ?? [],
    experience: raw.experience ?? [],
    projects: raw.projects ?? [],
    technicalSkills: raw.technicalSkills ?? [],
    tools: raw.tools ?? [],
    education: educationArray,
    products: raw.products ?? [],
    hero: {
      ...DEFAULT_HERO,
      ...rawHero,
      roles: Array.isArray(rawHero.roles) && rawHero.roles.length > 0 ? rawHero.roles : DEFAULT_HERO.roles,
    },
    navLinks: Array.isArray(raw.navLinks) && raw.navLinks.length > 0 ? raw.navLinks : DEFAULT_NAV_LINKS,
    aboutHighlights:
      Array.isArray(raw.aboutHighlights) && raw.aboutHighlights.length > 0
        ? raw.aboutHighlights
        : DEFAULT_ABOUT_HIGHLIGHTS,
    socialLinks:
      Array.isArray(raw.socialLinks) && raw.socialLinks.length > 0 ? raw.socialLinks : DEFAULT_SOCIAL_LINKS,
  };
}

// ——————————————————————————————————————————————————————————————
// Sub-components (inline for self-containment)
// ——————————————————————————————————————————————————————————————

function SaveBar({ onSave, saving, saved }: { onSave: () => void; saving: boolean; saved: boolean }) {
  return (
    <div style={s.saveBar}>
      <span style={{ color: saved ? "#4ade80" : "#888", fontSize: "13px" }}>
        {saved ? "✓ Saved successfully!" : "Unsaved changes"}
      </span>
      <button onClick={onSave} disabled={saving} style={s.saveBtn}>
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={s.fieldRow}>
      <label style={s.fieldLabel}>{label}</label>
      {children}
    </div>
  );
}

// ——————————————————————————————————————————————————————————————
// Section editors
// ——————————————————————————————————————————————————————————————

function PersonalEditor({ data, onChange }: { data: PersonalInfo; onChange: (d: PersonalInfo) => void }) {
  const set = (k: keyof PersonalInfo) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ ...data, [k]: e.target.value });

  const fields: { key: keyof PersonalInfo; label: string; multiline?: boolean }[] = [
    { key: "name", label: "Full Name" },
    { key: "title", label: "Job Title" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "location", label: "Location" },
    { key: "website", label: "Website URL" },
    { key: "github", label: "GitHub URL" },
    { key: "linkedin", label: "LinkedIn URL" },
    { key: "upwork", label: "Upwork URL" },
    { key: "bio", label: "Bio", multiline: true },
    { key: "tagline", label: "Tagline", multiline: true },
  ];

  return (
    <div style={s.editorGrid}>
      {fields.map(({ key, label, multiline }) => (
        <FieldRow key={key} label={label}>
          {multiline ? (
            <textarea value={data[key]} onChange={set(key)} style={{ ...s.input, ...s.textarea }} />
          ) : (
            <input value={data[key]} onChange={set(key)} style={s.input} />
          )}
        </FieldRow>
      ))}
    </div>
  );
}

function StatsEditor({ data, onChange }: { data: Stat[]; onChange: (d: Stat[]) => void }) {
  const update = (i: number, k: keyof Stat, v: string | number) => {
    const next = [...data];
    next[i] = { ...next[i], [k]: k === "value" ? Number(v) : v };
    onChange(next);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {data.map((stat, i) => (
        <div key={i} style={s.itemCard}>
          <div style={s.itemRow}>
            <FieldRow label="Value">
              <input type="number" value={stat.value} onChange={(e) => update(i, "value", e.target.value)}
                style={{ ...s.input, width: "80px" }} />
            </FieldRow>
            <FieldRow label="Suffix">
              <input value={stat.suffix} onChange={(e) => update(i, "suffix", e.target.value)}
                style={{ ...s.input, width: "60px" }} />
            </FieldRow>
            <FieldRow label="Label">
              <input value={stat.label} onChange={(e) => update(i, "label", e.target.value)}
                style={{ ...s.input, flex: 1 }} />
            </FieldRow>
          </div>
        </div>
      ))}
    </div>
  );
}

function ExperienceEditor({ data, onChange }: { data: ExperienceItem[]; onChange: (d: ExperienceItem[]) => void }) {
  const [expanded, setExpanded] = useState<number | null>(0);

  const update = (i: number, k: keyof ExperienceItem, v: unknown) => {
    const next = [...data];
    next[i] = { ...next[i], [k]: v };
    onChange(next);
  };

  const updateHighlight = (jobIdx: number, hlIdx: number, val: string) => {
    const highlights = [...data[jobIdx].highlights];
    highlights[hlIdx] = val;
    update(jobIdx, "highlights", highlights);
  };

  const addHighlight = (jobIdx: number) => {
    update(jobIdx, "highlights", [...data[jobIdx].highlights, ""]);
  };

  const removeHighlight = (jobIdx: number, hlIdx: number) => {
    update(jobIdx, "highlights", data[jobIdx].highlights.filter((_, i) => i !== hlIdx));
  };

  const addJob = () => {
    const newJob: ExperienceItem = {
      id: Date.now(), position: "New Position", company: "Company Name",
      period: "Month Year – Present", current: false, logo: "", highlights: [""],
    };
    onChange([...data, newJob]);
    setExpanded(data.length);
  };

  const removeJob = (i: number) => {
    onChange(data.filter((_, idx) => idx !== i));
    setExpanded(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {data.map((job, i) => (
        <div key={job.id} style={s.itemCard}>
          {/* Header */}
          <div style={s.accordionHead} onClick={() => setExpanded(expanded === i ? null : i)}>
            <div>
              <strong style={{ color: "#f0f0f0", fontSize: "14px" }}>{job.position}</strong>
              <span style={{ color: "#888", fontSize: "12px", marginLeft: "8px" }}>{job.company}</span>
              {job.current && <span style={s.badge}>Current</span>}
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{ color: "#555", fontSize: "18px" }}>{expanded === i ? "−" : "+"}</span>
            </div>
          </div>

          {expanded === i && (
            <div style={s.accordionBody}>
              <div style={s.itemRow}>
                <FieldRow label="Position">
                  <input value={job.position} onChange={(e) => update(i, "position", e.target.value)} style={s.input} />
                </FieldRow>
                <FieldRow label="Company">
                  <input value={job.company} onChange={(e) => update(i, "company", e.target.value)} style={s.input} />
                </FieldRow>
              </div>
              <div style={s.itemRow}>
                <FieldRow label="Period">
                  <input value={job.period} onChange={(e) => update(i, "period", e.target.value)} style={s.input} />
                </FieldRow>
                <FieldRow label="Logo Path">
                  <input value={job.logo} onChange={(e) => update(i, "logo", e.target.value)} style={s.input} />
                </FieldRow>
              </div>
              <FieldRow label="Current Position">
                <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                  <input type="checkbox" checked={job.current}
                    onChange={(e) => update(i, "current", e.target.checked)} />
                  <span style={{ color: "#888", fontSize: "13px" }}>Mark as current role</span>
                </label>
              </FieldRow>

              <div style={{ marginTop: "12px" }}>
                <label style={s.fieldLabel}>Highlights</label>
                {job.highlights.map((hl, hi) => (
                  <div key={hi} style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                    <input value={hl} onChange={(e) => updateHighlight(i, hi, e.target.value)}
                      style={{ ...s.input, flex: 1 }} placeholder="Highlight point..." />
                    <button onClick={() => removeHighlight(i, hi)} style={s.removeBtn}>✕</button>
                  </div>
                ))}
                <button onClick={() => addHighlight(i)} style={s.addBtn}>+ Add Highlight</button>
              </div>

              <button onClick={() => removeJob(i)} style={{ ...s.removeBtn, marginTop: "12px", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                🗑 Delete this job
              </button>
            </div>
          )}
        </div>
      ))}
      <button onClick={addJob} style={s.addBtn}>+ Add New Job</button>
    </div>
  );
}

function ProjectsEditor({ data, onChange }: { data: Project[]; onChange: (d: Project[]) => void }) {
  const [filter, setFilter] = useState("All");
  const categories = ["All", "Custom", "WordPress", "Shopify"];

  const update = (i: number, k: keyof Project, v: string) => {
    const next = [...data];
    next[i] = { ...next[i], [k]: v };
    onChange(next);
  };

  const addProject = () => {
    onChange([...data, { id: Date.now(), name: "New Project", url: "https://", category: "Custom", previewMode: "iframe" }]);
  };

  const remove = (i: number) => onChange(data.filter((_, idx) => idx !== i));

  const filtered = filter === "All" ? data : data.filter(p => p.category === filter);

  return (
    <div>
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
        {categories.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)}
            style={{ ...s.filterBtn, ...(filter === cat ? s.filterBtnActive : {}) }}>
            {cat} ({cat === "All" ? data.length : data.filter(p => p.category === cat).length})
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {filtered.map((project) => {
          const i = data.findIndex(p => p.id === project.id);
          const mode = project.previewMode || "iframe";
          return (
            <div key={project.id} style={s.itemCard}>
              <div style={s.itemRow}>
                <FieldRow label="Name">
                  <input value={project.name} onChange={(e) => update(i, "name", e.target.value)} style={s.input} />
                </FieldRow>
                <FieldRow label="URL">
                  <input value={project.url} onChange={(e) => update(i, "url", e.target.value)}
                    style={{ ...s.input, flex: 1 }} />
                </FieldRow>
                <FieldRow label="Category">
                  <select value={project.category} onChange={(e) => update(i, "category", e.target.value)}
                    style={{ ...s.input, width: "120px" }}>
                    <option>Custom</option>
                    <option>WordPress</option>
                    <option>Shopify</option>
                  </select>
                </FieldRow>
                <button onClick={() => remove(i)} style={{ ...s.removeBtn, marginTop: "20px" }}>✕</button>
              </div>

              {/* Preview mode toggle */}
              <div style={{ padding: "0 0 12px 0", display: "flex", flexDirection: "column", gap: "8px" }}>
                <FieldRow label="Card Preview Mode">
                  <div style={{ display: "flex", gap: "8px" }}>
                    <label style={{
                      display: "flex", alignItems: "center", gap: "6px", cursor: "pointer",
                      padding: "7px 14px", borderRadius: "7px",
                      background: mode === "iframe" ? "rgba(212,168,83,0.1)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${mode === "iframe" ? "rgba(212,168,83,0.35)" : "rgba(255,255,255,0.07)"}`,
                      color: mode === "iframe" ? "#d4a853" : "#666",
                      fontSize: "13px", transition: "all 0.2s",
                    }}>
                      <input type="radio" name={`mode-${project.id}`} value="iframe"
                        checked={mode === "iframe"}
                        onChange={() => update(i, "previewMode", "iframe")}
                        style={{ accentColor: "#d4a853" }} />
                      🖥 Live Render
                    </label>
                    <label style={{
                      display: "flex", alignItems: "center", gap: "6px", cursor: "pointer",
                      padding: "7px 14px", borderRadius: "7px",
                      background: mode === "screenshot" ? "rgba(212,168,83,0.1)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${mode === "screenshot" ? "rgba(212,168,83,0.35)" : "rgba(255,255,255,0.07)"}`,
                      color: mode === "screenshot" ? "#d4a853" : "#666",
                      fontSize: "13px", transition: "all 0.2s",
                    }}>
                      <input type="radio" name={`mode-${project.id}`} value="screenshot"
                        checked={mode === "screenshot"}
                        onChange={() => update(i, "previewMode", "screenshot")}
                        style={{ accentColor: "#d4a853" }} />
                      🖼 Screenshot
                    </label>
                  </div>
                </FieldRow>

                {mode === "screenshot" && (
                  <FieldRow label="Screenshot Path (e.g. /images/projects/site.jpg)">
                    <input
                      value={project.screenshot || ""}
                      onChange={(e) => update(i, "screenshot", e.target.value)}
                      placeholder="/images/projects/my-site.jpg"
                      style={{ ...s.input }}
                    />
                  </FieldRow>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <button onClick={addProject} style={s.addBtn}>+ Add Project</button>
    </div>
  );
}

function SkillsEditor({ skills, tools, onSkillsChange, onToolsChange }: {
  skills: Skill[]; tools: string[];
  onSkillsChange: (d: Skill[]) => void;
  onToolsChange: (d: string[]) => void;
}) {
  const updateSkill = (i: number, k: keyof Skill, v: string | number) => {
    const next = [...skills];
    next[i] = { ...next[i], [k]: k === "level" ? Number(v) : v };
    onSkillsChange(next);
  };

  const removeSkill = (i: number) => onSkillsChange(skills.filter((_, idx) => idx !== i));
  const addSkill = () => onSkillsChange([...skills, { name: "New Skill", level: 80 }]);

  const updateTool = (i: number, v: string) => {
    const next = [...tools]; next[i] = v; onToolsChange(next);
  };
  const removeTool = (i: number) => onToolsChange(tools.filter((_, idx) => idx !== i));
  const addTool = () => onToolsChange([...tools, "New Tool"]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div>
        <h3 style={s.subheading}>Technical Skills</h3>
        {skills.map((skill, i) => (
          <div key={i} style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px" }}>
            <input value={skill.name} onChange={(e) => updateSkill(i, "name", e.target.value)}
              style={{ ...s.input, flex: 1 }} />
            <input type="number" min={0} max={100} value={skill.level}
              onChange={(e) => updateSkill(i, "level", e.target.value)}
              style={{ ...s.input, width: "70px" }} />
            <span style={{ color: "#d4a853", fontSize: "12px", width: "36px" }}>{skill.level}%</span>
            <button onClick={() => removeSkill(i)} style={s.removeBtn}>✕</button>
          </div>
        ))}
        <button onClick={addSkill} style={s.addBtn}>+ Add Skill</button>
      </div>

      <div>
        <h3 style={s.subheading}>Tools & Technologies</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "8px" }}>
          {tools.map((tool, i) => (
            <div key={i} style={{ display: "flex", gap: "6px" }}>
              <input value={tool} onChange={(e) => updateTool(i, e.target.value)} style={{ ...s.input, flex: 1 }} />
              <button onClick={() => removeTool(i)} style={s.removeBtn}>✕</button>
            </div>
          ))}
        </div>
        <button onClick={addTool} style={s.addBtn}>+ Add Tool</button>
      </div>
    </div>
  );
}

function HeroEditor({ data, onChange }: { data: HeroConfig; onChange: (d: HeroConfig) => void }) {
  const set =
    (k: keyof HeroConfig) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange({ ...data, [k]: e.target.value });

  const updateRole = (index: number, value: string) => {
    const nextRoles = [...data.roles];
    nextRoles[index] = value;
    onChange({ ...data, roles: nextRoles });
  };

  const addRole = () => onChange({ ...data, roles: [...data.roles, "New Role"] });
  const removeRole = (index: number) =>
    onChange({ ...data, roles: data.roles.filter((_, i) => i !== index) });

  return (
    <div style={s.editorGrid}>
      <FieldRow label="Availability Badge Text">
        <input value={data.availabilityText} onChange={set("availabilityText")} style={s.input} />
      </FieldRow>
      <FieldRow label="Headline (Top Line)">
        <input value={data.headlineTop} onChange={set("headlineTop")} style={s.input} />
      </FieldRow>
      <FieldRow label="Headline (Accent Line)">
        <input value={data.headlineAccent} onChange={set("headlineAccent")} style={s.input} />
      </FieldRow>
      <FieldRow label="Hero Description">
        <textarea value={data.description} onChange={set("description")} style={{ ...s.input, ...s.textarea }} />
      </FieldRow>

      <div>
        <label style={s.fieldLabel}>Typewriter Roles</label>
        {data.roles.map((role, i) => (
          <div key={i} style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
            <input
              value={role}
              onChange={(e) => updateRole(i, e.target.value)}
              style={{ ...s.input, flex: 1 }}
            />
            <button onClick={() => removeRole(i)} style={s.removeBtn}>✕</button>
          </div>
        ))}
        <button onClick={addRole} style={s.addBtn}>+ Add Role</button>
      </div>
    </div>
  );
}

function NavigationEditor({ data, onChange }: { data: NavLink[]; onChange: (d: NavLink[]) => void }) {
  const update = (index: number, key: keyof NavLink, value: string) => {
    const next = [...data];
    next[index] = { ...next[index], [key]: value };
    onChange(next);
  };

  const add = () => onChange([...data, { label: "New Link", href: "#section" }]);
  const remove = (index: number) => onChange(data.filter((_, i) => i !== index));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {data.map((item, i) => (
        <div key={i} style={s.itemCard}>
          <div style={{ ...s.itemRow, padding: "12px 14px" }}>
            <FieldRow label="Label">
              <input value={item.label} onChange={(e) => update(i, "label", e.target.value)} style={s.input} />
            </FieldRow>
            <FieldRow label="Anchor Href">
              <input value={item.href} onChange={(e) => update(i, "href", e.target.value)} style={s.input} />
            </FieldRow>
            <button onClick={() => remove(i)} style={{ ...s.removeBtn, marginTop: "20px" }}>✕</button>
          </div>
        </div>
      ))}
      <button onClick={add} style={s.addBtn}>+ Add Navigation Link</button>
    </div>
  );
}

function AboutHighlightsEditor({ data, onChange }: { data: string[]; onChange: (d: string[]) => void }) {
  const update = (index: number, value: string) => {
    const next = [...data];
    next[index] = value;
    onChange(next);
  };

  const add = () => onChange([...data, "New highlight item"]);
  const remove = (index: number) => onChange(data.filter((_, i) => i !== index));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {data.map((item, index) => (
        <div key={index} style={{ display: "flex", gap: "8px" }}>
          <input
            value={item}
            onChange={(e) => update(index, e.target.value)}
            style={{ ...s.input, flex: 1 }}
          />
          <button onClick={() => remove(index)} style={s.removeBtn}>✕</button>
        </div>
      ))}
      <button onClick={add} style={s.addBtn}>+ Add Highlight</button>
    </div>
  );
}

function SocialLinksEditor({ data, onChange }: { data: SocialLink[]; onChange: (d: SocialLink[]) => void }) {
  const update = (index: number, key: keyof SocialLink, value: string) => {
    const next = [...data];
    next[index] = { ...next[index], [key]: value };
    onChange(next);
  };

  const add = () => onChange([...data, { label: "Platform", href: "https://" }]);
  const remove = (index: number) => onChange(data.filter((_, i) => i !== index));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {data.map((item, i) => (
        <div key={i} style={s.itemCard}>
          <div style={{ ...s.itemRow, padding: "12px 14px" }}>
            <FieldRow label="Platform Label">
              <input value={item.label} onChange={(e) => update(i, "label", e.target.value)} style={s.input} />
            </FieldRow>
            <FieldRow label="URL">
              <input value={item.href} onChange={(e) => update(i, "href", e.target.value)} style={s.input} />
            </FieldRow>
            <button onClick={() => remove(i)} style={{ ...s.removeBtn, marginTop: "20px" }}>✕</button>
          </div>
        </div>
      ))}
      <button onClick={add} style={s.addBtn}>+ Add Social Link</button>
    </div>
  );
}

function EducationEditor({ data, onChange }: { data: Education[]; onChange: (d: Education[]) => void }) {
  const [expanded, setExpanded] = useState<number | null>(0);

  const update = (index: number, key: keyof Education, value: unknown) => {
    const next = [...data];
    next[index] = { ...next[index], [key]: value };
    onChange(next);
  };

  const updateHighlight = (index: number, hIndex: number, value: string) => {
    const highlights = [...(data[index].highlights ?? [])];
    highlights[hIndex] = value;
    update(index, "highlights", highlights);
  };

  const addHighlight = (index: number) => update(index, "highlights", [...(data[index].highlights ?? []), ""]);

  const removeHighlight = (index: number, hIndex: number) =>
    update(index, "highlights", (data[index].highlights ?? []).filter((_, i) => i !== hIndex));

  const addEducation = () => {
    const next = [
      ...data,
      {
        degree: "New Program",
        institution: "Institute",
        duration: "1 Year",
        logo: "",
        tagline: "",
        note: "Program description",
        highlights: ["Core topic"],
        accentColor: "#d4a853",
      },
    ];
    onChange(next);
    setExpanded(next.length - 1);
  };

  const removeEducation = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
    setExpanded(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {data.map((item, index) => (
        <div key={`${item.institution}-${index}`} style={s.itemCard}>
          <div style={s.accordionHead} onClick={() => setExpanded(expanded === index ? null : index)}>
            <div>
              <strong style={{ color: "#f0f0f0", fontSize: "14px" }}>{item.degree}</strong>
              <span style={{ color: "#888", fontSize: "12px", marginLeft: "8px" }}>{item.institution}</span>
            </div>
            <span style={{ color: "#555", fontSize: "18px" }}>{expanded === index ? "−" : "+"}</span>
          </div>

          {expanded === index && (
            <div style={s.accordionBody}>
              <div style={s.itemRow}>
                <FieldRow label="Degree / Program">
                  <input value={item.degree} onChange={(e) => update(index, "degree", e.target.value)} style={s.input} />
                </FieldRow>
                <FieldRow label="Institution">
                  <input value={item.institution} onChange={(e) => update(index, "institution", e.target.value)} style={s.input} />
                </FieldRow>
              </div>

              <div style={s.itemRow}>
                <FieldRow label="Duration">
                  <input value={item.duration ?? ""} onChange={(e) => update(index, "duration", e.target.value)} style={s.input} />
                </FieldRow>
                <FieldRow label="Tagline">
                  <input value={item.tagline ?? ""} onChange={(e) => update(index, "tagline", e.target.value)} style={s.input} />
                </FieldRow>
              </div>

              <div style={s.itemRow}>
                <FieldRow label="Logo Path">
                  <input value={item.logo ?? ""} onChange={(e) => update(index, "logo", e.target.value)} style={s.input} />
                </FieldRow>
                <FieldRow label="Accent Color">
                  <input value={item.accentColor ?? "#d4a853"} onChange={(e) => update(index, "accentColor", e.target.value)} style={s.input} />
                </FieldRow>
              </div>

              <FieldRow label="Description / Note">
                <textarea value={item.note} onChange={(e) => update(index, "note", e.target.value)} style={{ ...s.input, ...s.textarea }} />
              </FieldRow>

              <div>
                <label style={s.fieldLabel}>Highlights</label>
                {(item.highlights ?? []).map((h, hi) => (
                  <div key={hi} style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                    <input value={h} onChange={(e) => updateHighlight(index, hi, e.target.value)} style={{ ...s.input, flex: 1 }} />
                    <button onClick={() => removeHighlight(index, hi)} style={s.removeBtn}>✕</button>
                  </div>
                ))}
                <button onClick={() => addHighlight(index)} style={s.addBtn}>+ Add Highlight</button>
              </div>

              <button onClick={() => removeEducation(index)} style={{ ...s.removeBtn, marginTop: "8px", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                🗑 Delete this education item
              </button>
            </div>
          )}
        </div>
      ))}

      <button onClick={addEducation} style={s.addBtn}>+ Add Education Item</button>
    </div>
  );
}

const PRODUCT_CATEGORIES = ["WordPress Plugins", "Shopify Apps", "Custom Software", "N8N Workflows"];
const PRODUCT_STATUSES = ["Live", "Beta", "Coming Soon"];

function ProductsEditor({ data, onChange }: { data: ProductItem[]; onChange: (d: ProductItem[]) => void }) {
  const [expanded, setExpanded] = useState<number | null>(null);

  const update = (i: number, k: keyof ProductItem, v: unknown) => {
    const next = [...data];
    next[i] = { ...next[i], [k]: v };
    onChange(next);
  };

  const updateFeature = (pi: number, fi: number, val: string) => {
    const features = [...data[pi].features];
    features[fi] = val;
    update(pi, "features", features);
  };

  const updateTag = (pi: number, ti: number, val: string) => {
    const tags = [...data[pi].tags];
    tags[ti] = val;
    update(pi, "tags", tags);
  };

  const addProduct = () => {
    const newP: ProductItem = {
      id: Date.now(), name: "New Product", tagline: "Short tagline",
      description: "Description...", category: "Custom Software",
      emoji: "🔧", tags: ["React"], status: "Beta", features: ["Feature one"], color: "#3b82f6",
    };
    onChange([...data, newP]);
    setExpanded(data.length);
  };

  const removeProduct = (i: number) => { onChange(data.filter((_, idx) => idx !== i)); setExpanded(null); };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {data.map((p, i) => (
        <div key={p.id} style={s.itemCard}>
          <div style={s.accordionHead} onClick={() => setExpanded(expanded === i ? null : i)}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "20px" }}>{p.emoji}</span>
              <div>
                <strong style={{ color: "#f0f0f0", fontSize: "14px" }}>{p.name}</strong>
                <span style={{ color: "#888", fontSize: "12px", marginLeft: "8px" }}>{p.category}</span>
              </div>
              <span style={{
                background: p.status === "Live" ? "rgba(34,197,94,0.12)" : "rgba(245,158,11,0.12)",
                color: p.status === "Live" ? "#22c55e" : "#f59e0b",
                fontSize: "10px", fontWeight: 600, padding: "2px 7px",
                borderRadius: "10px", border: `1px solid ${p.status === "Live" ? "rgba(34,197,94,0.3)" : "rgba(245,158,11,0.3)"}`,
              }}>{p.status}</span>
            </div>
            <span style={{ color: "#555", fontSize: "18px" }}>{expanded === i ? "−" : "+"}</span>
          </div>

          {expanded === i && (
            <div style={s.accordionBody}>
              <div style={s.itemRow}>
                <FieldRow label="Emoji">
                  <input value={p.emoji} onChange={(e) => update(i, "emoji", e.target.value)} style={{ ...s.input, width: "70px" }} />
                </FieldRow>
                <FieldRow label="Name">
                  <input value={p.name} onChange={(e) => update(i, "name", e.target.value)} style={s.input} />
                </FieldRow>
                <FieldRow label="Category">
                  <select value={p.category} onChange={(e) => update(i, "category", e.target.value)} style={{ ...s.input, width: "160px" }}>
                    {PRODUCT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </FieldRow>
                <FieldRow label="Status">
                  <select value={p.status} onChange={(e) => update(i, "status", e.target.value)} style={{ ...s.input, width: "130px" }}>
                    {PRODUCT_STATUSES.map(st => <option key={st}>{st}</option>)}
                  </select>
                </FieldRow>
              </div>
              <FieldRow label="Tagline">
                <input value={p.tagline} onChange={(e) => update(i, "tagline", e.target.value)} style={s.input} />
              </FieldRow>
              <FieldRow label="Description">
                <textarea value={p.description} onChange={(e) => update(i, "description", e.target.value)} style={{ ...s.input, ...s.textarea }} />
              </FieldRow>

              <div style={{ marginTop: "4px" }}>
                <label style={s.fieldLabel}>Features</label>
                {p.features.map((f, fi) => (
                  <div key={fi} style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                    <input value={f} onChange={(e) => updateFeature(i, fi, e.target.value)} style={{ ...s.input, flex: 1 }} placeholder="Feature..." />
                    <button onClick={() => update(i, "features", p.features.filter((_, idx) => idx !== fi))} style={s.removeBtn}>✕</button>
                  </div>
                ))}
                <button onClick={() => update(i, "features", [...p.features, ""])} style={s.addBtn}>+ Add Feature</button>
              </div>

              <div>
                <label style={s.fieldLabel}>Tech Tags</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "6px" }}>
                  {p.tags.map((t, ti) => (
                    <div key={ti} style={{ display: "flex", gap: "4px" }}>
                      <input value={t} onChange={(e) => updateTag(i, ti, e.target.value)} style={{ ...s.input, width: "100px", padding: "5px 8px" }} />
                      <button onClick={() => update(i, "tags", p.tags.filter((_, idx) => idx !== ti))} style={s.removeBtn}>✕</button>
                    </div>
                  ))}
                  <button onClick={() => update(i, "tags", [...p.tags, ""])} style={{ ...s.addBtn, width: "auto", padding: "5px 12px", marginTop: 0 }}>+</button>
                </div>
              </div>

              <button onClick={() => removeProduct(i)} style={{ ...s.removeBtn, marginTop: "8px", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                🗑 Delete this product
              </button>
            </div>
          )}
        </div>
      ))}
      <button onClick={addProduct} style={s.addBtn}>+ Add New Product</button>
    </div>
  );
}

// ——————————————————————————————————————————————————————————————
// Main Dashboard
// ——————————————————————————————————————————————————————————————
export default function AdminDashboard() {
  const router = useRouter();
  const [content, setContent] = useState<Content | null>(null);
  const [contentVersion, setContentVersion] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<Section>("personal");
  const [saving, setSaving] = useState(false);
  const [savedSection, setSavedSection] = useState<string | null>(null);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");

  // Fetch content on mount + check auth
  useEffect(() => {
    fetch("/api/auth").then(r => r.json()).then(d => {
      if (!d.authenticated) { router.replace("/admin"); return; }
      fetch("/api/content")
        .then(r => r.json())
        .then((payload: ContentApiResponse) => {
          setContent(normalizeContent(payload));
          setContentVersion(payload._meta?.version ?? null);
          setLoadError("");
          setSaveError("");
        })
        .catch(() => setLoadError("Failed to load content"));
    });
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    router.push("/admin");
  };

  const saveSection = useCallback(
    async (
      section: string,
      data: unknown,
      expectedVersionOverride?: string | null,
    ): Promise<{ success: boolean; version: string | null }> => {
      const expectedVersion = expectedVersionOverride ?? contentVersion;

      const res = await fetch("/api/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, data, expectedVersion }),
      });
      const result = await res.json();

      if (!res.ok) {
        if (res.status === 409) {
          setSaveError(result.error || "Content changed in another session. Latest content was loaded.");
          if (result.latestContent) {
            setContent(normalizeContent(result.latestContent as Partial<Content>));
          }
          if (typeof result.latestVersion === "string") {
            setContentVersion(result.latestVersion);
          }
        } else {
          setSaveError(result.error || "Failed to save content.");
        }
        return { success: false, version: contentVersion };
      }

      const nextVersion = typeof result.version === "string" ? result.version : contentVersion;
      setContentVersion(nextVersion ?? null);
      setSaveError("");

      if (result.success) {
        setSavedSection(section);
        setTimeout(() => setSavedSection(null), 3000);
      }

      return { success: Boolean(result.success), version: nextVersion ?? null };
    },
    [contentVersion],
  );

  const handleSave = useCallback(async () => {
    if (!content) return;

    const section = activeSection;
    const payloadMap: Record<Section, { key: string; data: unknown }> = {
      personal: { key: "personalInfo", data: content.personalInfo },
      hero: { key: "hero", data: content.hero },
      about: { key: "aboutHighlights", data: content.aboutHighlights },
      navigation: { key: "navLinks", data: content.navLinks },
      socials: { key: "socialLinks", data: content.socialLinks },
      stats: { key: "stats", data: content.stats },
      experience: { key: "experience", data: content.experience },
      projects: { key: "projects", data: content.projects },
      skills: { key: "technicalSkills", data: content.technicalSkills },
      education: { key: "education", data: content.education },
      products: { key: "products", data: content.products },
    };

    setSaving(true);
    try {
      const target = payloadMap[section];
      const firstSave = await saveSection(target.key, target.data);

      if (firstSave.success && section === "skills") {
        await saveSection("tools", content.tools, firstSave.version);
      }
    } finally {
      setSaving(false);
    }
  }, [activeSection, content, saveSection]);

  if (!content) {
    return (
      <div style={s.loadPage}>
        {loadError ? (
          <p style={{ color: "#ff8080" }}>{loadError}</p>
        ) : (
          <div style={s.spinner} />
        )}
      </div>
    );
  }

  const navItems: { id: Section; label: string; icon: string; count?: number }[] = [
    { id: "personal", label: "Personal Info", icon: "👤" },
    { id: "hero", label: "Hero", icon: "✨" },
    { id: "about", label: "About Highlights", icon: "🧩", count: content.aboutHighlights.length },
    { id: "navigation", label: "Navigation", icon: "🧭", count: content.navLinks.length },
    { id: "socials", label: "Social Links", icon: "🔗", count: content.socialLinks.length },
    { id: "stats", label: "Stats", icon: "📊", count: content.stats.length },
    { id: "experience", label: "Experience", icon: "💼", count: content.experience.length },
    { id: "projects", label: "Projects", icon: "🚀", count: content.projects.length },
    { id: "skills", label: "Skills", icon: "⚡", count: content.technicalSkills.length },
    { id: "education", label: "Education", icon: "🎓", count: content.education.length },
    { id: "products", label: "Products", icon: "📦", count: content.products?.length ?? 0 },
  ];

  return (
    <div style={s.dashboard}>
      {/* Sidebar */}
      <aside style={s.sidebar}>
        <div style={s.sidebarHeader}>
          <div style={s.sidebarLogo}>AA</div>
          <div>
            <p style={{ color: "#f0f0f0", fontWeight: 700, fontSize: "14px", margin: 0 }}>Portfolio Admin</p>
            <p style={{ color: "#555", fontSize: "11px", margin: 0 }}>Ahsan Aleem</p>
          </div>
        </div>

        <nav style={s.nav}>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              style={{
                ...s.navItem,
                ...(activeSection === item.id ? s.navItemActive : {}),
              }}
            >
              <span style={{ fontSize: "16px" }}>{item.icon}</span>
              <span style={{ flex: 1, textAlign: "left" as const }}>{item.label}</span>
              {item.count !== undefined && (
                <span style={s.navCount}>{item.count}</span>
              )}
            </button>
          ))}
        </nav>

        <div style={s.sidebarFooter}>
          <a href="/" target="_blank" style={s.sidebarLink}>↗ View Portfolio</a>
          <a href="/admin/clients" style={s.sidebarLink}>🗂 Client Portals</a>
          <button onClick={handleLogout} style={s.logoutBtn}>Sign Out</button>
        </div>
      </aside>

      {/* Main */}
      <main style={s.main}>
        {/* Top bar */}
        <div style={s.topBar}>
          <div>
            <h1 style={s.pageTitle}>
              {navItems.find(n => n.id === activeSection)?.icon}{" "}
              {navItems.find(n => n.id === activeSection)?.label}
            </h1>
            <p style={s.pageSubtitle}>Edit and save your portfolio content</p>
          </div>
          <SaveBar
            onSave={handleSave}
            saving={saving}
            saved={savedSection !== null}
          />
        </div>

        {saveError && <div style={s.errorBanner}>{saveError}</div>}

        <div style={s.portalBanner}>
          <div>
            <p style={{ color: "#f0f0f0", margin: 0, fontSize: "14px", fontWeight: 600 }}>
              Client Portals & Daily Tasks
            </p>
            <p style={{ color: "#666", margin: "4px 0 0", fontSize: "12px" }}>
              Create client portals, receive task notifications, and track email alerts from one place.
            </p>
          </div>
          <a href="/admin/clients" style={s.portalBannerLink}>Open Client Portal Manager →</a>
        </div>

        {/* Content area */}
        <div style={s.contentArea}>
          {activeSection === "personal" && (
            <PersonalEditor
              data={content.personalInfo}
              onChange={(d) => setContent({ ...content, personalInfo: d })}
            />
          )}
          {activeSection === "hero" && (
            <HeroEditor
              data={content.hero}
              onChange={(d) => setContent({ ...content, hero: d })}
            />
          )}
          {activeSection === "about" && (
            <AboutHighlightsEditor
              data={content.aboutHighlights}
              onChange={(d) => setContent({ ...content, aboutHighlights: d })}
            />
          )}
          {activeSection === "navigation" && (
            <NavigationEditor
              data={content.navLinks}
              onChange={(d) => setContent({ ...content, navLinks: d })}
            />
          )}
          {activeSection === "socials" && (
            <SocialLinksEditor
              data={content.socialLinks}
              onChange={(d) => setContent({ ...content, socialLinks: d })}
            />
          )}
          {activeSection === "stats" && (
            <StatsEditor
              data={content.stats}
              onChange={(d) => setContent({ ...content, stats: d })}
            />
          )}
          {activeSection === "experience" && (
            <ExperienceEditor
              data={content.experience}
              onChange={(d) => setContent({ ...content, experience: d })}
            />
          )}
          {activeSection === "projects" && (
            <ProjectsEditor
              data={content.projects}
              onChange={(d) => setContent({ ...content, projects: d })}
            />
          )}
          {activeSection === "skills" && (
            <SkillsEditor
              skills={content.technicalSkills}
              tools={content.tools}
              onSkillsChange={(d) => setContent({ ...content, technicalSkills: d })}
              onToolsChange={(d) => setContent({ ...content, tools: d })}
            />
          )}
          {activeSection === "education" && (
            <EducationEditor
              data={content.education}
              onChange={(d) => setContent({ ...content, education: d })}
            />
          )}
          {activeSection === "products" && (
            <ProductsEditor
              data={content.products ?? []}
              onChange={(d) => setContent({ ...content, products: d })}
            />
          )}
        </div>

        {/* Info note */}
        <div style={s.infoNote}>
          <strong style={{ color: "#d4a853" }}>ℹ Note:</strong> Changes saved here update{" "}
          <code style={s.code}>data/content.json</code>. The portfolio reads this file — refresh the page to see updates in dev mode.
        </div>
      </main>
    </div>
  );
}

// ——————————————————————————————————————————————————————————————
// Styles
// ——————————————————————————————————————————————————————————————
const s: Record<string, React.CSSProperties> = {
  dashboard: {
    display: "flex",
    minHeight: "100vh",
    background: "#0a0a0a",
    color: "#f0f0f0",
  },
  sidebar: {
    width: "240px",
    flexShrink: 0,
    background: "#0d0d0d",
    borderRight: "1px solid rgba(255,255,255,0.06)",
    display: "flex",
    flexDirection: "column",
    position: "sticky" as const,
    top: 0,
    height: "100vh",
  },
  sidebarHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "20px 16px",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
  },
  sidebarLogo: {
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    border: "1.5px solid #d4a853",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#d4a853",
    fontWeight: 700,
    fontSize: "13px",
    flexShrink: 0,
  },
  nav: {
    flex: 1,
    padding: "12px 8px",
    display: "flex",
    flexDirection: "column" as const,
    gap: "2px",
  },
  navItem: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "9px 10px",
    borderRadius: "8px",
    borderStyle: "solid",
    borderTopWidth: "0px",
    borderRightWidth: "0px",
    borderBottomWidth: "0px",
    borderLeftWidth: "0px",
    borderTopColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "transparent",
    borderLeftColor: "transparent",
    background: "transparent",
    color: "#666",
    fontSize: "13px",
    cursor: "pointer",
    transition: "all 0.15s",
    width: "100%",
  },
  navItemActive: {
    background: "rgba(212,168,83,0.1)",
    color: "#d4a853",
    borderLeftWidth: "2px",
    borderLeftColor: "#d4a853",
  },
  navCount: {
    background: "rgba(255,255,255,0.08)",
    color: "#666",
    fontSize: "11px",
    padding: "1px 6px",
    borderRadius: "10px",
  },
  sidebarFooter: {
    padding: "12px 8px",
    borderTop: "1px solid rgba(255,255,255,0.06)",
    display: "flex",
    flexDirection: "column" as const,
    gap: "6px",
  },
  sidebarLink: {
    color: "#555",
    fontSize: "12px",
    textDecoration: "none",
    padding: "8px 10px",
    borderRadius: "6px",
    display: "block",
    transition: "color 0.2s",
  },
  logoutBtn: {
    background: "rgba(255,80,80,0.06)",
    border: "1px solid rgba(255,80,80,0.15)",
    color: "#ff8080",
    padding: "8px 10px",
    borderRadius: "6px",
    fontSize: "12px",
    cursor: "pointer",
    width: "100%",
    transition: "all 0.2s",
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
    overflow: "auto",
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "20px 28px",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    background: "#0d0d0d",
    position: "sticky" as const,
    top: 0,
    zIndex: 10,
    flexWrap: "wrap" as const,
    gap: "12px",
  },
  errorBanner: {
    margin: "16px 28px 0",
    padding: "10px 12px",
    borderRadius: "10px",
    border: "1px solid rgba(255,120,120,0.3)",
    background: "rgba(255,120,120,0.08)",
    color: "#ffc0c0",
    fontSize: "12px",
  },
  portalBanner: {
    margin: "16px 28px 0",
    padding: "12px 14px",
    borderRadius: "10px",
    border: "1px solid rgba(212,168,83,0.16)",
    background: "rgba(212,168,83,0.05)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    flexWrap: "wrap" as const,
  },
  portalBannerLink: {
    color: "#d4a853",
    fontSize: "12px",
    fontWeight: 600,
    textDecoration: "none",
    padding: "7px 10px",
    borderRadius: "7px",
    border: "1px solid rgba(212,168,83,0.3)",
    background: "rgba(212,168,83,0.08)",
  },
  pageTitle: {
    color: "#f0f0f0",
    fontSize: "18px",
    fontWeight: 700,
    margin: 0,
  },
  pageSubtitle: {
    color: "#555",
    fontSize: "12px",
    margin: "2px 0 0",
  },
  contentArea: {
    flex: 1,
    padding: "24px 28px",
    overflowY: "auto" as const,
  },
  saveBar: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  saveBtn: {
    background: "linear-gradient(135deg, #d4a853, #b8923e)",
    color: "#0a0a0a",
    fontWeight: 700,
    fontSize: "13px",
    padding: "9px 20px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
  editorGrid: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "16px",
  },
  fieldRow: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "5px",
    flex: 1,
    minWidth: "140px",
  },
  fieldLabel: {
    color: "#666",
    fontSize: "11px",
    fontWeight: 600,
    textTransform: "uppercase" as const,
    letterSpacing: "0.07em",
  },
  input: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "7px",
    padding: "9px 12px",
    color: "#f0f0f0",
    fontSize: "13px",
    outline: "none",
    width: "100%",
    transition: "border-color 0.2s",
    fontFamily: "system-ui, sans-serif",
  },
  textarea: {
    minHeight: "80px",
    resize: "vertical" as const,
    lineHeight: 1.6,
  },
  itemCard: {
    background: "rgba(255,255,255,0.02)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "10px",
    overflow: "hidden",
  },
  itemRow: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
    flexWrap: "wrap" as const,
  },
  accordionHead: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 14px",
    cursor: "pointer",
    transition: "background 0.15s",
  },
  accordionBody: {
    padding: "12px 14px 16px",
    borderTop: "1px solid rgba(255,255,255,0.06)",
    display: "flex",
    flexDirection: "column" as const,
    gap: "12px",
  },
  badge: {
    background: "rgba(212,168,83,0.12)",
    color: "#d4a853",
    fontSize: "10px",
    fontWeight: 600,
    padding: "2px 8px",
    borderRadius: "10px",
    marginLeft: "8px",
    border: "1px solid rgba(212,168,83,0.25)",
  },
  addBtn: {
    background: "transparent",
    border: "1px dashed rgba(212,168,83,0.3)",
    color: "#d4a853",
    padding: "8px 16px",
    borderRadius: "7px",
    fontSize: "12px",
    cursor: "pointer",
    marginTop: "8px",
    transition: "all 0.2s",
    width: "100%",
  },
  removeBtn: {
    background: "rgba(255,80,80,0.06)",
    border: "1px solid rgba(255,80,80,0.15)",
    color: "#ff8080",
    padding: "4px 8px",
    borderRadius: "5px",
    fontSize: "11px",
    cursor: "pointer",
    flexShrink: 0,
  },
  filterBtn: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    color: "#888",
    padding: "5px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  filterBtnActive: {
    background: "rgba(212,168,83,0.12)",
    border: "1px solid rgba(212,168,83,0.35)",
    color: "#d4a853",
  },
  subheading: {
    color: "#d4a853",
    fontSize: "13px",
    fontWeight: 600,
    marginBottom: "10px",
    textTransform: "uppercase" as const,
    letterSpacing: "0.06em",
  },
  infoNote: {
    margin: "0 28px 24px",
    padding: "12px 16px",
    background: "rgba(212,168,83,0.05)",
    border: "1px solid rgba(212,168,83,0.12)",
    borderRadius: "8px",
    fontSize: "12px",
    color: "#888",
    lineHeight: 1.6,
  },
  code: {
    background: "rgba(255,255,255,0.06)",
    padding: "1px 5px",
    borderRadius: "4px",
    fontFamily: "monospace",
    color: "#aaa",
  },
  loadPage: {
    minHeight: "100vh",
    background: "#0a0a0a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  spinner: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    border: "2px solid rgba(212,168,83,0.2)",
    borderTopColor: "#d4a853",
  },
};
