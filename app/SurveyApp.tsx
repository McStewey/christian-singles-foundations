"use client";

import { FormEvent, useMemo, useRef, useState } from "react";

type Answers = Record<string, string | string[]>;
type Question = { key: string; label: string; type: "radio" | "checkbox" | "textarea" | "likert"; options?: string[]; required?: boolean; max?: number };
type Section = { title: string; intro: string; parentOnly?: boolean; questions: Question[] };

const agree = ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"];
const sections: Section[] = [
  { title: "About you", intro: "A few background questions help us understand experiences across different stages of life.", questions: [
    { key: "ageRange", label: "What is your age range?", type: "radio", required: true, options: ["18–24", "25–34", "35–44", "45–54", "55–64", "65 or older", "Prefer not to answer"] },
    { key: "relationshipStatus", label: "How would you describe your current relationship status?", type: "radio", required: true, options: ["Never married", "Divorced", "Widowed", "Separated", "Dating, but not married", "Engaged", "Other", "Prefer not to answer"] },
    { key: "yearsSingle", label: "How long have you been single?", type: "radio", options: ["Less than one year", "1–2 years", "3–5 years", "6–10 years", "More than 10 years", "I have always been single"] },
    { key: "parentStatus", label: "Are you a parent or guardian?", type: "radio", required: true, options: ["No", "Yes — children at home full-time", "Yes — children at home part-time", "Yes — children no longer at home", "Yes — other", "Prefer not to answer"] },
    { key: "attendance", label: "How often do you currently attend church?", type: "radio", required: true, options: ["More than once a week", "About once a week", "A few times a month", "About once a month", "Occasionally", "I do not currently attend"] },
    { key: "churchConnection", label: "How connected do you currently feel to a local church?", type: "radio", options: ["Very connected", "Somewhat connected", "Neither connected nor disconnected", "Somewhat disconnected", "Very disconnected"] },
  ]},
  { title: "Church experience", intro: "Think about your current church or the church you attended most recently.", questions: [
    { key: "recognized", label: "My church recognizes single adults as an important part of the church community.", type: "likert" },
    { key: "friendship", label: "My church provides meaningful opportunities for singles to form friendships and community.", type: "likert" },
    { key: "acknowledged", label: "Sermons and church communication acknowledge the lives and experiences of single adults.", type: "likert" },
    { key: "leadership", label: "Single adults have meaningful opportunities to serve and lead in my church.", type: "likert" },
    { key: "fullyIncluded", label: "I feel fully included rather than treated as someone waiting to get married.", type: "likert" },
    { key: "churchServes", label: "Overall, how well do you think churches serve Christian singles?", type: "radio", options: ["Extremely well", "Very well", "Moderately well", "Slightly well", "Not well at all", "Unsure"] },
    { key: "servedWell", label: "In what ways has a church served you well as a single adult?", type: "textarea" },
    { key: "overlooked", label: "Have you felt overlooked, excluded, misunderstood, or uncomfortable at church because you are single?", type: "radio", options: ["Never", "Rarely", "Sometimes", "Often", "Very often", "Prefer not to answer"] },
    { key: "leadersUnderstand", label: "What do you wish church leaders better understood about Christian singles?", type: "textarea" },
  ]},
  { title: "What you need", intro: "Help us prioritize the kinds of community and support that would be genuinely useful.", questions: [
    { key: "ministryNeeds", label: "Which opportunities would be most valuable to you? Choose up to five.", type: "checkbox", max: 5, options: ["Bible studies for singles", "Social gatherings", "Small groups by life stage", "Groups including singles and married adults", "Service and mission opportunities", "Spiritual mentoring or discipleship", "Pastoral care or counseling", "Support after divorce or separation", "Grief support", "Financial education", "Career development", "Dating and relationship education", "Health and wellness activities", "Retreats or conferences", "Travel or outdoor activities", "Volunteer childcare", "Parenting support", "Other"] },
    { key: "communityType", label: "Which type of community would you prefer?", type: "radio", options: ["Mostly single adults in a similar stage of life", "Single adults of different ages and life stages", "A mixture of single and married adults", "A combination of these options", "No preference"] },
    { key: "obstacles", label: "What prevents you from participating more fully in church life?", type: "checkbox", options: ["Work schedule", "Parenting responsibilities", "Lack of childcare", "Transportation", "Cost", "Inconvenient meeting times", "Activities do not interest me", "I feel uncomfortable attending alone", "I do not feel welcomed or included", "The church focuses on couples and families", "Previous negative church experiences", "Health or accessibility needs", "I already participate as much as I would like", "Other"] },
    { key: "ministryInterest", label: "How interested would you be in a ministry intentionally designed to include and support single adults?", type: "radio", options: ["Extremely interested", "Very interested", "Moderately interested", "Slightly interested", "Not interested", "Unsure"] },
    { key: "feelValued", label: "What would make you feel that a church truly values you as a whole person and member of the body of Christ?", type: "textarea" },
  ]},
  { title: "Single parents", intro: "This section appears only for parents and guardians.", parentOnly: true, questions: [
    { key: "parentChurchSupport", label: "How well does your current church understand the needs of single parents?", type: "radio", options: ["Extremely well", "Very well", "Moderately well", "Slightly well", "Not well at all", "Unsure or not applicable"] },
    { key: "parentNeeds", label: "Which forms of support would be most valuable to you?", type: "checkbox", options: ["Reliable childcare", "Affordable or free events", "Events that welcome children", "Connection with other single parents", "Parenting education", "Co-parenting support", "Mentoring for my children", "Mentoring for me", "Practical help in emergencies", "Meals or household support", "Financial guidance", "Counseling or emotional support", "Flexible meeting times", "Online participation", "Other"] },
    { key: "parentChallenges", label: "What are the greatest challenges you experience as a Christian single parent?", type: "textarea" },
    { key: "parentAccess", label: "What could a church do to make participation easier for you and your children?", type: "textarea" },
    { key: "childrenIncluded", label: "How supported and included do your children feel within the church?", type: "radio", options: ["Very supported and included", "Somewhat supported and included", "Neither supported nor excluded", "Somewhat unsupported or excluded", "Very unsupported or excluded", "Unsure or not applicable"] },
  ]},
  { title: "A church imagined", intro: "Imagine you are helping open a new church. What should be built into its foundation?", questions: [
    { key: "churchQualities", label: "Which qualities would be most important? Choose up to five.", type: "checkbox", max: 5, options: ["Strong biblical teaching", "Spirit-led worship and ministry", "A genuinely welcoming culture", "Meaningful community", "Diversity of ages and life stages", "Opportunities to serve", "Intentional support for singles", "Support for single parents", "Strong children’s and youth ministries", "Mental-health support", "Practical assistance", "Community outreach", "Leadership opportunities for singles", "Small groups", "Affordable and accessible events", "Online and in-person participation"] },
    { key: "churchModel", label: "Should a new church primarily be…", type: "radio", options: ["A church for everyone that intentionally includes singles", "A church with a special emphasis on singles and single parents", "A church primarily designed for singles and single parents", "Unsure"] },
    { key: "meaningfullyDifferent", label: "What would make this church meaningfully different from churches already in your area?", type: "textarea" },
    { key: "leadershipRole", label: "What role should single adults have in church leadership and decision-making?", type: "textarea" },
    { key: "firstYear", label: "What ministries or services should this church prioritize in its first year?", type: "textarea" },
    { key: "avoid", label: "What should this church avoid doing?", type: "textarea" },
    { key: "likelyAttend", label: "If a church like this existed near you, how likely would you be to attend?", type: "radio", options: ["Very likely", "Likely", "Unsure", "Unlikely", "Very unlikely"] },
    { key: "likelyServe", label: "How likely would you be to help build or serve in such a church?", type: "radio", options: ["Very likely", "Likely", "Unsure", "Unlikely", "Very unlikely"] },
    { key: "idealChurch", label: "In one or two sentences, describe your ideal church community.", type: "textarea" },
    { key: "finalComments", label: "Is there anything else you would like church leaders to hear?", type: "textarea" },
  ]},
];

export default function SurveyApp() {
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState("");
  const startedAt = useRef(Date.now());
  const isParent = typeof answers.parentStatus === "string" && answers.parentStatus.startsWith("Yes");
  const active = useMemo(() => sections.filter((s) => !s.parentOnly || isParent), [isParent]);
  const section = active[Math.min(step, active.length - 1)];
  const set = (key: string, value: string | string[]) => setAnswers((a) => ({ ...a, [key]: value }));

  function choose(q: Question, option: string) {
    if (q.type !== "checkbox") return set(q.key, option);
    const values = Array.isArray(answers[q.key]) ? answers[q.key] as string[] : [];
    if (values.includes(option)) return set(q.key, values.filter((v) => v !== option));
    if (q.max && values.length >= q.max) return;
    set(q.key, [...values, option]);
  }

  function next() {
    const missing = section.questions.some((q) => q.required && !answers[q.key]);
    if (missing) return setError("Please answer the required questions before continuing.");
    setError(""); setStep((s) => Math.min(s + 1, active.length - 1));
    setTimeout(() => document.getElementById("survey")?.scrollIntoView({ behavior: "smooth" }), 20);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError("");
    const website = new FormData(event.currentTarget).get("website");
    try {
      const response = await fetch("/api/responses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers, startedAt: startedAt.current, website }) });
      const data = await response.json() as { responseId?: string; error?: string };
      if (!response.ok) throw new Error(data.error || "We couldn’t save your response.");
      setReceipt(data.responseId || "received");
    } catch (e) { setError(e instanceof Error ? e.message : "We couldn’t save your response."); }
    finally { setSaving(false); }
  }

  return <main className="site-shell">
    <header className="topbar"><div className="brand"><div className="brand-crop"><img src="/og.png" alt="Christian Singles logo" /></div><div><div className="brand-name">Christian Singles</div><div className="brand-sub">Building the Foundation</div></div></div><div className="privacy-pill"><i /><span>Anonymous & confidential</span></div></header>
    <section className="hero"><div><div className="eyebrow">Your voice belongs here</div><h1>Christian Singles<span>Building the Foundation for a Singles Ministry</span></h1><p className="hero-copy">Help us understand how churches are serving Christian singles and single parents today—and imagine what a church intentionally shaped with singles in mind could become.</p><div className="hero-actions"><button className="primary-btn" onClick={() => document.getElementById("survey")?.scrollIntoView({ behavior: "smooth" })}>Share your perspective ↓</button><span>8–10 minutes · Anonymous</span></div></div><div className="hero-visual"><img src="/og.png" alt="Christian Singles brand mark" /><div className="hero-badge">One voice can shape a stronger community.</div></div></section>
    <section className="values"><div className="value"><b>01</b><div><h3>Be heard honestly</h3><p>Share what has served you well and what churches may be missing.</p></div></div><div className="value"><b>02</b><div><h3>Imagine boldly</h3><p>Describe a church where singles can belong, grow, serve, and lead.</p></div></div><div className="value"><b>03</b><div><h3>Build together</h3><p>Your answers will be reviewed in aggregate to identify real priorities.</p></div></div></section>
    <section className="survey-wrap" id="survey"><div className="survey-heading"><div className="eyebrow">Community listening project</div><h2>Tell us what you see.</h2><p>Required questions are kept to a minimum. Skip anything marked optional.</p></div>
      {!receipt && <div className="progress"><div><span>{section.title}</span><span>{step + 1} of {active.length}</span></div><i><b style={{ width: `${((step + 1) / active.length) * 100}%` }} /></i></div>}
      <form className="survey-card" onSubmit={submit}><label className="hp">Leave blank<input name="website" tabIndex={-1} autoComplete="off" /></label>
        {receipt ? <div className="success"><div className="success-mark">✓</div><small>Response received</small><h3>Thank you for helping build the foundation.</h3><p>Your perspective is now part of one shared response set that will help reveal what Christian singles and single parents need from the church.</p><code>Confirmation: {receipt}</code></div> : <><small>{section.title}</small><h3>{section.title}</h3><p className="intro">{section.intro}</p>
          {section.questions.map((q) => <fieldset className="field" key={q.key}><legend>{q.label}{!q.required && <em> — optional</em>}</legend>
            {q.type === "textarea" ? <textarea value={typeof answers[q.key] === "string" ? answers[q.key] as string : ""} onChange={(e) => set(q.key, e.target.value)} maxLength={2500} /> : <div className={q.type === "likert" ? "likert" : "choices"}>{(q.type === "likert" ? agree : q.options || []).map((option) => { const selected = Array.isArray(answers[q.key]) ? (answers[q.key] as string[]).includes(option) : answers[q.key] === option; return <label className="choice" key={option}><input type={q.type === "checkbox" ? "checkbox" : "radio"} name={q.key} checked={selected} onChange={() => choose(q, option)} /><span>{option}</span></label>; })}</div>}
          </fieldset>)}
          {error && <div className="error" role="alert">{error}</div>}<div className="actions"><button type="button" className="back" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>← Back</button>{step < active.length - 1 ? <button type="button" className="primary-btn" onClick={next}>Continue →</button> : <button className="primary-btn" disabled={saving}>{saving ? "Submitting…" : "Submit my response"}</button>}</div></>}
      </form>
    </section>
    <footer>Christian Singles · Building the Foundation for a Singles Ministry<br />Responses are anonymous and reviewed in aggregate.</footer>
  </main>;
}
