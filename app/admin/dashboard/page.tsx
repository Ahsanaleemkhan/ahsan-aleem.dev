"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

// ——————————————————————————————————————————————————————————————
// Types
// ——————————————————————————————————————————————————————————————
interface PersonalInfo {
  name: string; title: string; email: string; phone: string;
  location: string; website: string; github: string; linkedin: string;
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
  degree: string; institution: string; note: string;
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
  education: Education;
  products: ProductItem[];
}

type Section = "personal" | "stats" | "experience" | "projects" | "skills" | "education" | "products";

// ——————————————————————————————————————————————————————————————
// Helper: save one section
// ——————————————————————————————————————————————————————————————
async function saveSection(section: string, data: unknown): Promise<{ success: boolean; error?: string }> {
  const res = await fetch("/api/content", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ section, data }),
  });
  return res.json();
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

function EducationEditor({ data, onChange }: { data: Education; onChange: (d: Education) => void }) {
  const set = (k: keyof Education) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ ...data, [k]: e.target.value });

  return (
    <div style={s.editorGrid}>
      <FieldRow label="Degree / Program">
        <input value={data.degree} onChange={set("degree")} style={s.input} />
      </FieldRow>
      <FieldRow label="Institution">
        <input value={data.institution} onChange={set("institution")} style={s.input} />
      </FieldRow>
      <FieldRow label="Note / Description">
        <textarea value={data.note} onChange={set("note")} style={{ ...s.input, ...s.textarea }} />
      </FieldRow>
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
  const [activeSection, setActiveSection] = useState<Section>("personal");
  const [saving, setSaving] = useState(false);
  const [savedSection, setSavedSection] = useState<string | null>(null);
  const [loadError, setLoadError] = useState("");

  // Fetch content on mount + check auth
  useEffect(() => {
    fetch("/api/auth").then(r => r.json()).then(d => {
      if (!d.authenticated) { router.replace("/admin"); return; }
      fetch("/api/content")
        .then(r => r.json())
        .then(setContent)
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

  const saveSection = useCallback(async (section: string, data: unknown) => {
    setSaving(true);
    try {
      const res = await fetch("/api/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, data }),
      });
      const result = await res.json();
      if (result.success) {
        setSavedSection(section);
        setTimeout(() => setSavedSection(null), 3000);
      }
    } finally {
      setSaving(false);
    }
  }, []);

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
    { id: "stats", label: "Stats", icon: "📊", count: content.stats.length },
    { id: "experience", label: "Experience", icon: "💼", count: content.experience.length },
    { id: "projects", label: "Projects", icon: "🚀", count: content.projects.length },
    { id: "skills", label: "Skills", icon: "⚡", count: content.technicalSkills.length },
    { id: "education", label: "Education", icon: "🎓" },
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
            onSave={() => {
              const section = activeSection;
              let data: unknown;
              if (section === "personal") data = content.personalInfo;
              else if (section === "stats") data = content.stats;
              else if (section === "experience") data = content.experience;
              else if (section === "projects") data = content.projects;
              else if (section === "skills") data = { technicalSkills: content.technicalSkills, tools: content.tools };
              else if (section === "education") data = content.education;
              else if (section === "products") data = content.products;
              const key = section === "skills" ? "technicalSkills" : section === "personal" ? "personalInfo" : section;
              saveSection(key, section === "skills"
                ? content.technicalSkills
                : section === "personal"
                ? content.personalInfo
                : section === "stats"
                ? content.stats
                : section === "experience"
                ? content.experience
                : section === "products"
                ? content.products
                : section === "projects"
                ? content.projects
                : content.education
              );
              // Also save tools if skills section
              if (section === "skills") {
                setTimeout(() => saveSection("tools", content.tools), 200);
              }
            }}
            saving={saving}
            saved={savedSection !== null}
          />
        </div>

        {/* Content area */}
        <div style={s.contentArea}>
          {activeSection === "personal" && (
            <PersonalEditor
              data={content.personalInfo}
              onChange={(d) => setContent({ ...content, personalInfo: d })}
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
    border: "none",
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
    borderLeft: "2px solid #d4a853",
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
