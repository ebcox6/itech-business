import { useState, useMemo } from "react";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";

// ── Brand tokens ────────────────────────────────────────────────
const PRUSSIAN = "#001e62";
const CARROT = "#ef7225";
const DODGER = "#006cff";
const PAPER = "#f7f8fc";
const INK_SOFT = "#3d4566";
const LINE = "#dfe3f0";

// ── Audiences ───────────────────────────────────────────────────
const AUDIENCES = {
  school: {
    label: "School",
    eyebrow: "For school leaders",
    noun: "school",
    placeholder: "e.g., St. Brendan Academy",
    ctaBody:
      "i-Tech Academy works with school leaders to run the full ADAPT diagnostic and build an adoption roadmap your faculty and families can stand behind.",
  },
  business: {
    label: "Business",
    eyebrow: "For business leaders",
    noun: "organization",
    placeholder: "e.g., Coastal Medical Group",
    ctaBody:
      "i-Tech Academy works with leadership teams to run the full ADAPT diagnostic and build an adoption roadmap your staff and stakeholders can stand behind.",
  },
};

// ── Framework content ───────────────────────────────────────────
const DIMENSIONS = [
  {
    key: "alignment",
    letter: "A",
    name: "Alignment",
    tagline: "Leadership, vision, and shared direction",
    questions: {
      school: [
        "Our leadership team has a shared, written position on the role of AI in our school.",
        "AI initiatives connect to our strategic plan or mission rather than running as one-off experiments.",
        "Faculty, staff, and board members understand why we are — or are not — adopting AI tools.",
        "A designated person or team is accountable for AI decisions on our campus.",
      ],
      business: [
        "Our leadership team has a shared, written position on the role of AI in our business.",
        "AI initiatives connect to business strategy and goals rather than running as one-off experiments.",
        "Employees at every level understand why we are — or are not — adopting AI tools.",
        "A designated person or team is accountable for AI decisions across the organization.",
      ],
    },
  },
  {
    key: "data",
    letter: "D",
    name: "Data Quality",
    tagline: "Trustworthy, governed, accessible information",
    questions: {
      school: [
        "Student and operational data lives in systems we trust (SIS, LMS) rather than scattered spreadsheets.",
        "We know what data we collect, where it is stored, and who can access it.",
        "Our data privacy obligations (FERPA, COPPA, state law) are documented and reviewed on a schedule.",
        "We can pull accurate reports without hours of manual cleanup.",
      ],
      business: [
        "Core business data lives in governed systems (CRM, ERP, M365) rather than scattered spreadsheets.",
        "We know what data we collect, where it is stored, and who can access it.",
        "Our compliance obligations (HIPAA, GDPR, contractual) are documented and reviewed on a schedule.",
        "We can pull accurate reports without hours of manual cleanup.",
      ],
    },
  },
  {
    key: "agility",
    letter: "A",
    name: "Agility",
    tagline: "Capacity to pilot, learn, and adjust",
    questions: {
      school: [
        "Staff have time and permission to pilot new tools in low-stakes settings.",
        "We can run a small pilot, evaluate it, and scale or stop it within a semester.",
        "Professional development adapts during the school year, not only at summer institutes.",
        "Teachers who experiment have a real channel to share what they learn.",
      ],
      business: [
        "Staff have time and permission to pilot new tools in low-stakes settings.",
        "We can run a small pilot, evaluate it, and scale or stop it within a quarter.",
        "Training and upskilling adapt during the year, not only at annual reviews.",
        "Employees who experiment have a real channel to share what they learn.",
      ],
    },
  },
  {
    key: "process",
    letter: "P",
    name: "Process Readiness",
    tagline: "Documented workflows and disciplined adoption",
    questions: {
      school: [
        "Routine workflows (enrollment, family communication, grading support) are documented.",
        "We know which tasks consume the most staff time each week.",
        "New tool adoption follows a defined evaluation and approval process.",
        "We review tools regularly and retire the ones that are not earning their keep.",
      ],
      business: [
        "Routine workflows (intake, client communication, reporting) are documented.",
        "We know which tasks consume the most staff time each week.",
        "New tool adoption follows a defined evaluation and approval process.",
        "We review tools regularly and retire the ones that are not earning their keep.",
      ],
    },
  },
  {
    key: "trust",
    letter: "T",
    name: "Trust",
    tagline: "Policy, integrity, and stakeholder confidence",
    questions: {
      school: [
        "We have an acceptable use policy for AI that covers both staff and students.",
        "Academic integrity expectations around AI are clear to students and families.",
        "Parents and guardians know how the school uses AI and student data.",
        "Staff feel safe disclosing how they actually use AI in their work.",
      ],
      business: [
        "We have an acceptable use policy for AI that covers every role in the organization.",
        "Clear boundaries define what AI tools can access, store, and generate in our environment.",
        "Clients and stakeholders know how we use AI and how their data is handled.",
        "Staff feel safe disclosing how they actually use AI in their work.",
      ],
    },
  },
];

const SCALE = [
  { value: 1, label: "Not yet", hint: "Not in place" },
  { value: 2, label: "Emerging", hint: "Early or informal" },
  { value: 3, label: "Developing", hint: "In progress, uneven" },
  { value: 4, label: "Established", hint: "Consistent practice" },
];

const TIERS = [
  {
    min: 85, name: "AI-Ready",
    summary: "Your foundations are strong. The question is no longer whether to adopt AI, but where it returns the most value first.",
  },
  {
    min: 70, name: "Advancing",
    summary: "Most pillars are in place. One or two gaps are holding back what is otherwise a strong position to move with confidence.",
  },
  {
    min: 50, name: "Emerging",
    summary: "Real groundwork exists, but adoption today would outpace your guardrails. Sequencing matters more than speed from here.",
  },
  {
    min: 0, name: "Exploring",
    summary: "You are at the beginning, which is the safest place to build deliberately. The teams that struggle are the ones that skip this stage.",
  },
];

const DIMENSION_INSIGHTS = {
  alignment: (noun) =>
    `Without shared direction at the top, every AI conversation in your ${noun} starts from zero. Alignment is the multiplier on every other pillar.`,
  data: () =>
    "AI tools are only as good as the data underneath them. Weak data quality turns promising pilots into frustrating dead ends.",
  agility: (noun) =>
    `Teams that can run small, honest pilots learn faster than teams that wait for the perfect tool. Agility is how your ${noun} de-risks adoption.`,
  process: () =>
    "Undocumented workflows can't be improved, automated, or protected. Process readiness is where AI value becomes measurable.",
  trust: (noun) =>
    `Policy and transparency are what let people say yes. Trust gaps are the most common reason ${noun === "school" ? "school" : "organizational"} AI initiatives stall publicly.`,
};

// ── Helpers ─────────────────────────────────────────────────────
const pct = (vals) =>
  Math.round(((vals.reduce((a, b) => a + b, 0) / vals.length - 1) / 3) * 100);

function buildCSV(audience, org, answers, scores, overall, tier) {
  const rows = [
    ["ADAPT AI Readiness Assessment", ""],
    ["Audience", AUDIENCES[audience].label],
    ["Organization", org || "—"],
    ["Date", new Date().toLocaleDateString()],
    ["Overall score", `${overall}%`],
    ["Readiness tier", tier.name],
    [""],
    ["Dimension", "Question", "Response (1-4)", "Response label"],
  ];
  DIMENSIONS.forEach((d) =>
    d.questions[audience].forEach((q, i) => {
      const v = answers[d.key][i];
      rows.push([d.name, q, v, SCALE.find((s) => s.value === v)?.label || ""]);
    })
  );
  rows.push([""]);
  rows.push(["Dimension scores", ""]);
  DIMENSIONS.forEach((d) => rows.push([d.name, `${scores[d.key]}%`]));
  return rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

const blankAnswers = () =>
  Object.fromEntries(DIMENSIONS.map((d) => [d.key, Array(4).fill(null)]));

// ── Component ───────────────────────────────────────────────────
export default function AdaptAssessment() {
  const [stage, setStage] = useState("intro"); // intro | quiz | results
  const [audience, setAudience] = useState("school");
  const [org, setOrg] = useState("");
  const [dimIdx, setDimIdx] = useState(0);
  const [answers, setAnswers] = useState(blankAnswers);

  const aud = AUDIENCES[audience];
  const dim = DIMENSIONS[dimIdx];
  const dimComplete = answers[dim.key].every((v) => v !== null);
  const answeredCount = Object.values(answers).flat().filter((v) => v !== null).length;

  const scores = useMemo(() => {
    const s = {};
    DIMENSIONS.forEach((d) => {
      const vals = answers[d.key];
      s[d.key] = vals.every((v) => v !== null) ? pct(vals) : 0;
    });
    return s;
  }, [answers]);

  const overall = useMemo(() => {
    const all = Object.values(answers).flat();
    return all.every((v) => v !== null) ? pct(all) : 0;
  }, [answers]);

  const tier = TIERS.find((t) => overall >= t.min) || TIERS[3];
  const weakest = useMemo(
    () =>
      DIMENSIONS.reduce((lo, d) => (scores[d.key] < scores[lo.key] ? d : lo), DIMENSIONS[0]),
    [scores]
  );

  const setAnswer = (qi, val) =>
    setAnswers((prev) => {
      const next = { ...prev, [dim.key]: [...prev[dim.key]] };
      next[dim.key][qi] = val;
      return next;
    });

  const switchAudience = (key) => {
    if (key === audience) return;
    setAudience(key);
    setAnswers(blankAnswers());
    setDimIdx(0);
  };

  const downloadCSV = () => {
    const csv = buildCSV(audience, org, answers, scores, overall, tier);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ADAPT-readiness-${(org || aud.noun).replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const mailtoHref = `mailto:info@i-techsupport.com?subject=${encodeURIComponent(
    `ADAPT Assessment — ${org || aud.label} — ${overall}% (${tier.name})`
  )}`;

  const radarData = DIMENSIONS.map((d) => ({
    pillar: d.name,
    score: scores[d.key],
  }));

  // ── Shared bits ──────────────────────────────────────────────
  const fontCSS = `
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&family=Nunito:wght@400;600;700&display=swap');
    .adapt-display { font-family: 'Poppins', system-ui, sans-serif; }
    .adapt-body { font-family: 'Nunito', system-ui, sans-serif; }
    @media print {
      .no-print { display: none !important; }
      .print-block { break-inside: avoid; }
      body { background: white !important; }
    }
  `;

  const Spine = ({ activeIdx, done }) => (
    <div className="no-print flex md:flex-col items-center justify-center gap-2 md:gap-3">
      {DIMENSIONS.map((d, i) => {
        const isDone = done ? true : i < activeIdx || (i === activeIdx && answers[d.key].every((v) => v !== null));
        const isActive = !done && i === activeIdx;
        return (
          <div
            key={d.key + i}
            className="adapt-display flex items-center justify-center rounded-full transition-all duration-300"
            style={{
              width: isActive ? 44 : 34,
              height: isActive ? 44 : 34,
              fontSize: isActive ? 18 : 14,
              fontWeight: 700,
              background: isDone ? CARROT : isActive ? PRUSSIAN : "white",
              color: isDone || isActive ? "white" : INK_SOFT,
              border: `2px solid ${isDone ? CARROT : isActive ? PRUSSIAN : LINE}`,
            }}
            title={d.name}
          >
            {d.letter}
          </div>
        );
      })}
    </div>
  );

  const Wordmark = () => (
    <div className="flex items-baseline gap-2">
      <span className="adapt-display text-lg font-bold" style={{ color: PRUSSIAN }}>
        i-Tech
      </span>
      <span className="adapt-body text-sm font-semibold" style={{ color: CARROT }}>
        Academy
      </span>
    </div>
  );

  // ── Stages ───────────────────────────────────────────────────
  return (
    <div className="adapt-body min-h-screen w-full" style={{ background: PAPER, color: PRUSSIAN }}>
      <style>{fontCSS}</style>

      {/* Header */}
      <header
        className="no-print w-full px-6 py-4 flex items-center justify-between"
        style={{ borderBottom: `1px solid ${LINE}`, background: "white" }}
      >
        <Wordmark />
        <span className="adapt-body text-xs font-semibold tracking-wide" style={{ color: INK_SOFT }}>
          ADAPT&nbsp;·&nbsp;AI Readiness Assessment
        </span>
      </header>

      {/* ── INTRO ── */}
      {stage === "intro" && (
        <main className="max-w-3xl mx-auto px-6 py-12">
          <p className="adapt-body text-sm font-bold tracking-widest uppercase mb-3" style={{ color: CARROT }}>
            {aud.eyebrow}
          </p>
          <h1 className="adapt-display text-4xl md:text-5xl font-bold leading-tight mb-5">
            How ready is your {aud.noun} for AI?
          </h1>
          <p className="text-lg leading-relaxed mb-8" style={{ color: INK_SOFT }}>
            Twenty statements across five pillars — <strong>A</strong>lignment,{" "}
            <strong>D</strong>ata Quality, <strong>A</strong>gility,{" "}
            <strong>P</strong>rocess Readiness, and <strong>T</strong>rust. Rate each one
            honestly as it stands today, not as it appears in your strategic plan. Ten
            minutes, no email required, results you can export and bring to your
            leadership team.
          </p>

          {/* Audience toggle */}
          <div className="mb-8" role="group" aria-label="Choose assessment type">
            <p className="text-sm font-bold mb-2">I'm assessing a:</p>
            <div className="inline-flex rounded-lg overflow-hidden" style={{ border: `2px solid ${PRUSSIAN}` }}>
              {Object.entries(AUDIENCES).map(([key, a]) => {
                const selected = audience === key;
                return (
                  <button
                    key={key}
                    onClick={() => switchAudience(key)}
                    aria-pressed={selected}
                    className="adapt-display px-6 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2"
                    style={{
                      background: selected ? PRUSSIAN : "white",
                      color: selected ? "white" : PRUSSIAN,
                    }}
                  >
                    {a.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-8 flex justify-center md:justify-start">
            <Spine activeIdx={-1} done={false} />
          </div>

          <label className="block mb-2 text-sm font-bold" htmlFor="org-name">
            {audience === "school" ? "School" : "Organization"} name{" "}
            <span className="font-normal" style={{ color: INK_SOFT }}>(optional, appears on your export)</span>
          </label>
          <input
            id="org-name"
            value={org}
            onChange={(e) => setOrg(e.target.value)}
            placeholder={aud.placeholder}
            className="w-full max-w-md rounded-lg px-4 py-3 mb-8 outline-none"
            style={{ border: `2px solid ${LINE}`, background: "white" }}
            onFocus={(e) => (e.target.style.borderColor = DODGER)}
            onBlur={(e) => (e.target.style.borderColor = LINE)}
          />

          <div>
            <button
              onClick={() => setStage("quiz")}
              className="adapt-display rounded-lg px-8 py-4 text-base font-semibold text-white transition-transform hover:scale-[1.02] focus:outline-none focus:ring-4"
              style={{ background: CARROT }}
            >
              Start the assessment
            </button>
          </div>
        </main>
      )}

      {/* ── QUIZ ── */}
      {stage === "quiz" && (
        <main className="max-w-5xl mx-auto px-6 py-10 flex flex-col md:flex-row gap-8">
          <aside className="md:pt-2">
            <Spine activeIdx={dimIdx} done={false} />
          </aside>

          <section className="flex-1">
            <p className="adapt-body text-xs font-bold tracking-widest uppercase mb-1" style={{ color: CARROT }}>
              Pillar {dimIdx + 1} of {DIMENSIONS.length} · {answeredCount}/20 answered · {aud.label} track
            </p>
            <h2 className="adapt-display text-3xl font-bold mb-1">{dim.name}</h2>
            <p className="mb-7" style={{ color: INK_SOFT }}>{dim.tagline}</p>

            <div className="space-y-6">
              {dim.questions[audience].map((q, qi) => (
                <fieldset
                  key={qi}
                  className="rounded-xl p-5"
                  style={{ background: "white", border: `1px solid ${LINE}` }}
                >
                  <legend className="sr-only">{q}</legend>
                  <p className="font-semibold mb-4">{q}</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {SCALE.map((s) => {
                      const selected = answers[dim.key][qi] === s.value;
                      return (
                        <button
                          key={s.value}
                          onClick={() => setAnswer(qi, s.value)}
                          aria-pressed={selected}
                          className="rounded-lg px-3 py-3 text-sm font-semibold transition-colors focus:outline-none focus:ring-2"
                          style={{
                            background: selected ? PRUSSIAN : PAPER,
                            color: selected ? "white" : INK_SOFT,
                            border: `2px solid ${selected ? PRUSSIAN : LINE}`,
                          }}
                        >
                          <span className="block">{s.label}</span>
                          <span
                            className="block text-xs font-normal mt-0.5"
                            style={{ color: selected ? "#c8d2f5" : "#8a90ab" }}
                          >
                            {s.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            <div className="flex items-center justify-between mt-8">
              <button
                onClick={() => (dimIdx === 0 ? setStage("intro") : setDimIdx(dimIdx - 1))}
                className="rounded-lg px-5 py-3 font-semibold"
                style={{ color: INK_SOFT, border: `2px solid ${LINE}`, background: "white" }}
              >
                Back
              </button>
              <button
                onClick={() =>
                  dimIdx === DIMENSIONS.length - 1 ? setStage("results") : setDimIdx(dimIdx + 1)
                }
                disabled={!dimComplete}
                className="adapt-display rounded-lg px-7 py-3 font-semibold text-white transition-opacity"
                style={{
                  background: dimComplete ? CARROT : "#c9cede",
                  cursor: dimComplete ? "pointer" : "not-allowed",
                }}
              >
                {dimIdx === DIMENSIONS.length - 1 ? "See my results" : `Next: ${DIMENSIONS[dimIdx + 1].name}`}
              </button>
            </div>
          </section>
        </main>
      )}

      {/* ── RESULTS ── */}
      {stage === "results" && (
        <main className="max-w-5xl mx-auto px-6 py-10">
          <div className="print-block">
            <p className="adapt-body text-xs font-bold tracking-widest uppercase mb-1" style={{ color: CARROT }}>
              ADAPT readiness profile{org ? ` · ${org}` : ""} · {aud.label}
            </p>
            <div className="flex flex-wrap items-end gap-x-8 gap-y-3 mb-2">
              <h2 className="adapt-display text-5xl font-bold">{overall}%</h2>
              <div>
                <span
                  className="adapt-display inline-block rounded-full px-4 py-1.5 text-sm font-semibold text-white"
                  style={{ background: PRUSSIAN }}
                >
                  {tier.name}
                </span>
              </div>
            </div>
            <p className="max-w-2xl text-lg leading-relaxed mb-8" style={{ color: INK_SOFT }}>
              {tier.summary}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-10">
            {/* Radar */}
            <div
              className="print-block rounded-xl p-4"
              style={{ background: "white", border: `1px solid ${LINE}` }}
            >
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke={LINE} />
                  <PolarAngleAxis
                    dataKey="pillar"
                    tick={{ fill: PRUSSIAN, fontSize: 12, fontFamily: "Nunito, sans-serif" }}
                  />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar dataKey="score" stroke={DODGER} fill={DODGER} fillOpacity={0.25} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Dimension bars */}
            <div className="space-y-4">
              {DIMENSIONS.map((d) => {
                const isWeakest = d.key === weakest.key;
                return (
                  <div key={d.key} className="print-block">
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="font-bold">
                        {d.name}
                        {isWeakest && (
                          <span
                            className="ml-2 text-xs font-bold uppercase tracking-wide rounded px-2 py-0.5 text-white"
                            style={{ background: CARROT }}
                          >
                            Start here
                          </span>
                        )}
                      </span>
                      <span className="adapt-display font-bold">{scores[d.key]}%</span>
                    </div>
                    <div className="w-full h-3 rounded-full" style={{ background: LINE }}>
                      <div
                        className="h-3 rounded-full transition-all duration-500"
                        style={{
                          width: `${scores[d.key]}%`,
                          background: isWeakest ? CARROT : PRUSSIAN,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Priority insight */}
          <div
            className="print-block rounded-xl p-6 mb-10"
            style={{ background: PRUSSIAN, color: "white" }}
          >
            <p className="adapt-body text-xs font-bold tracking-widest uppercase mb-2" style={{ color: CARROT }}>
              Your first conversation
            </p>
            <h3 className="adapt-display text-2xl font-bold mb-2">{weakest.name}</h3>
            <p className="leading-relaxed" style={{ color: "#c8d2f5" }}>
              {DIMENSION_INSIGHTS[weakest.key](aud.noun)} A full ADAPT diagnostic maps the
              specific gaps behind this score and sequences the next two quarters of work.
            </p>
          </div>

          {/* Actions */}
          <div className="no-print flex flex-wrap gap-3 mb-10">
            <button
              onClick={downloadCSV}
              className="adapt-display rounded-lg px-6 py-3 font-semibold text-white"
              style={{ background: DODGER }}
            >
              Download results (CSV)
            </button>
            <button
              onClick={() => window.print()}
              className="adapt-display rounded-lg px-6 py-3 font-semibold"
              style={{ color: PRUSSIAN, border: `2px solid ${PRUSSIAN}`, background: "white" }}
            >
              Print / save as PDF
            </button>
            <button
              onClick={() => {
                setAnswers(blankAnswers());
                setDimIdx(0);
                setStage("intro");
              }}
              className="rounded-lg px-6 py-3 font-semibold"
              style={{ color: INK_SOFT, border: `2px solid ${LINE}`, background: "white" }}
            >
              Start over
            </button>
          </div>

          {/* CTA */}
          <div
            className="print-block rounded-xl p-6 text-center"
            style={{ background: "white", border: `2px solid ${CARROT}` }}
          >
            <h3 className="adapt-display text-xl font-bold mb-2">
              Ready to turn this snapshot into a plan?
            </h3>
            <p className="mb-4 max-w-xl mx-auto" style={{ color: INK_SOFT }}>
              {aud.ctaBody}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href={mailtoHref}
                className="adapt-display inline-block rounded-lg px-8 py-3 font-semibold text-white"
                style={{ background: CARROT }}
              >
                Send my results to i-Tech
              </a>
              <a
                href="https://i-techsupport.com"
                target="_blank"
                rel="noreferrer"
                className="adapt-display inline-block rounded-lg px-8 py-3 font-semibold"
                style={{ color: PRUSSIAN, border: `2px solid ${PRUSSIAN}`, background: "white" }}
              >
                Explore i-Tech services
              </a>
            </div>
          </div>
        </main>
      )}

      <footer className="px-6 py-8 text-center text-xs" style={{ color: "#8a90ab" }}>
        ADAPT Framework · Alignment · Data Quality · Agility · Process Readiness · Trust
        &nbsp;·&nbsp; © {new Date().getFullYear()} i-Tech
      </footer>
    </div>
  );
}
