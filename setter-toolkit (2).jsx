import { useState } from "react";

const STEPS = ["Profile", "Experience", "Training", "Value Prop", "Generate"];

const initialForm = {
  firstName: "",
  lastName: "",
  location: "",
  email: "",
  phone: "",
  roleType: "Appointment Setter",
  targetIndustry: "Business Coaching",
  currentRole: "",
  currentCompany: "",
  yearsExperience: "",
  priorRoles: "",
  salesHighlights: "",
  trainingCompleted: "",
  otherTraining: "",
  whyRemoteSales: "",
  whatYouBring: "",
  availability: "Immediately",
  timezone: "AEST (Sydney/Brisbane)",
  timezoneOther: "",
  kpiCommitment: "",
  companyName: "",
  hiringManagerName: "",
  companyResearch: "",
};

const GOLD = "#C9A84C";
const GOLD_LIGHT = "#E2C97E";
const GOLD_DIM = "#7a6228";
const BG = "#080808";
const SURFACE = "#0d0d0d";
const BORDER = "#1a1a1a";
const BORDER_GOLD = "#251d0e";
const TEXT = "#ede8dc";
const TEXT_MID = "#6b6050";
const TEXT_DIM = "#2e2820";

export default function SetterToolkit() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [outputs, setOutputs] = useState({ cv: "", loom: "", outreach: "" });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("cv");

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const generate = async () => {
    setLoading(true);
    setStep(4);

    const systemPrompt = `You are an expert sales career coach who writes clean, modern, human-sounding career documents for remote appointment setters and closers in 2026. You write like a real person, not a corporate HR department. No long dashes, no buzzwords, no AI-sounding phrases. Keep everything punchy, clear, and credible.`;

    const userPrompt = `Generate three documents for this person applying for a remote sales role. Return ONLY valid JSON with keys: cv, loom, outreach.

Person details:
- Name: ${form.firstName} ${form.lastName}
- Location: ${form.location}
- Email: ${form.email}
- Phone: ${form.phone}
- Target role: ${form.roleType}
- Target industry: ${form.targetIndustry}
- Current role: ${form.currentRole} at ${form.currentCompany}
- Years of experience: ${form.yearsExperience}
- Prior roles and experience: ${form.priorRoles}
- Specific performance example: ${form.salesHighlights}
- Sales training completed: ${form.trainingCompleted}${form.otherTraining ? ", " + form.otherTraining : ""}
- Why they chose remote sales: ${form.whyRemoteSales}
- What they bring to the table: ${form.whatYouBring}
- Availability: ${form.availability}
- Timezone: ${form.timezone === "Other" ? form.timezoneOther || "Other (unspecified)" : form.timezone}
- Work ethic and approach to targets: ${form.kpiCommitment}
- Target company for outreach: ${form.companyName}
- Hiring manager name (if known): ${form.hiringManagerName || "not provided"}
- What they found when they researched the company: ${form.companyResearch || "not provided"}

---

1. CV (key: "cv")
Format as clean markdown. Structure:

## [Full Name]
[Location] | [Email] | [Phone]

### About
3-4 sentences. Who they are, where they're at in their career, what they're looking for, and what they bring. Confident, grounded, no fluff. Sounds like a real person wrote it.

### Work History
Most recent role first. For each role: company name, rough timeframe, one line on what they did. Where the role is customer service, retail, admin, or similar, reframe it through a communication, people, or sales lens naturally. Don't fabricate results, just position the experience well.

### Sales Training and Personal Development
List all formal sales training, courses, programs, masterminds, or personal growth investment. Include Closer Institute if mentioned. This section shows coachability and self-investment.

### Why Choose Me
3-4 short bullet points. Specific and concrete. Focused on work ethic, coachability, consistency, reliability, and target-hitting mindset. Use the performance example and work ethic they described. No buzzwords. No vague claims. Make it count.

---

*References available upon request*

---

2. LOOM SCRIPT (key: "loom")
A natural 90-second spoken script. First person. No stage directions, no labels, no bullet point headers. Sounds like a real person talking to camera, not reading from a list. Flows naturally as one continuous piece of speech.

Must cover these five things in order:
1. Who they are - name, where they're from, quick one liner on their background
2. Why they want this specific role and this type of company (reference the target industry)
3. Their sales track record, any sales training completed including Closer Institute if applicable, and relevant experience
4. What they bring to the table and why the company should hire them specifically
5. Why they will perform - show up consistently, work in the required availability and timezone, and hit the KPIs set for them

Tone: confident but not arrogant. Warm but direct. Sounds like a real person who has done their homework and is serious about the role. No fluff, no filler, no buzzwords. Under 230 words.

---

3. OUTREACH MESSAGE (key: "outreach")
A short, natural DM or email. 5-7 sentences max. No long dashes. No marketing language. No AI tone. Just a real person reaching out who has done their homework.

Structure:
1. Quick personalised opener referencing what they found when they researched the company - their social media, content, website, funnel, or Google search. Should feel warm and specific, not generic. Use what the person provided in the research notes.
2. One line on who they are and what they're trained in.
3. Express genuine interest in the role and why this type of company appeals to them.
4. The three-part close written naturally as one or two sentences: CV is ready and attached or available, happy to send a 90 second Loom / application video if useful, and can also share two to three benchmark role play recordings from their training if they want to see the skills in action.
5. Simple, low pressure close just asking if they'd be open to a quick chat.

Human and direct. No long dashes. Under 120 words.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1500,
          system: systemPrompt,
          messages: [{ role: "user", content: userPrompt }],
        }),
      });
      const data = await res.json();
      const raw = data.content?.find(b => b.type === "text")?.text || "{}";
      const clean = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setOutputs({ cv: parsed.cv || "", loom: parsed.loom || "", outreach: parsed.outreach || "" });
    } catch (e) {
      setOutputs({ cv: "Error generating. Please try again.", loom: "", outreach: "" });
    }
    setLoading(false);
  };

  const copyToClipboard = (text) => navigator.clipboard.writeText(text);

  const renderMarkdown = (text) => {
    if (!text) return "";
    return text
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/^\*(.+)$/gm, '<em>$1</em>')
      .replace(/^- (.+)$/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>\n?)+/g, m => `<ul>${m}</ul>`)
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br/>');
  };

  const inputStyle = {
    width: "100%",
    background: "#0a0a0a",
    border: `1px solid ${BORDER}`,
    borderRadius: "4px",
    padding: "10px 13px",
    color: TEXT,
    fontSize: "13px",
    fontFamily: "'DM Sans', sans-serif",
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  };

  const labelStyle = {
    display: "block",
    fontSize: "10px",
    fontWeight: "600",
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    color: TEXT_MID,
    marginBottom: "5px",
    fontFamily: "'DM Sans', sans-serif",
  };

  const InputField = ({ label, field, placeholder, type = "text" }) => (
    <div style={{ marginBottom: "13px" }}>
      <label style={labelStyle}>{label}</label>
      <input
        type={type}
        value={form[field]}
        onChange={e => update(field, e.target.value)}
        placeholder={placeholder}
        style={inputStyle}
        onFocus={e => e.target.style.borderColor = GOLD_DIM}
        onBlur={e => e.target.style.borderColor = BORDER}
      />
    </div>
  );

  const TextArea = ({ label, field, placeholder, rows = 3 }) => (
    <div style={{ marginBottom: "13px" }}>
      <label style={labelStyle}>{label}</label>
      <textarea
        value={form[field]}
        onChange={e => update(field, e.target.value)}
        placeholder={placeholder}
        rows={rows}
        style={{ ...inputStyle, resize: "vertical" }}
        onFocus={e => e.target.style.borderColor = GOLD_DIM}
        onBlur={e => e.target.style.borderColor = BORDER}
      />
    </div>
  );

  const SelectField = ({ label, field, options }) => (
    <div style={{ marginBottom: "13px" }}>
      <label style={labelStyle}>{label}</label>
      <select
        value={form[field]}
        onChange={e => update(field, e.target.value)}
        style={{ ...inputStyle, cursor: "pointer" }}
      >
        {options.map(o => <option key={o} value={o} style={{ background: "#111", color: TEXT }}>{o}</option>)}
      </select>
    </div>
  );

  const stepContent = [
    <div key="profile">
      <p style={{ color: TEXT_MID, fontSize: "12px", marginBottom: "18px", fontFamily: "'DM Sans', sans-serif", lineHeight: "1.7" }}>Your basic details for the CV header and outreach message.</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
        <InputField label="First Name" field="firstName" placeholder="Tom" />
        <InputField label="Last Name" field="lastName" placeholder="Smith" />
      </div>
      <InputField label="Location" field="location" placeholder="Brisbane, QLD" />
      <InputField label="Email" field="email" placeholder="tom@email.com" type="email" />
      <InputField label="Phone" field="phone" placeholder="+61 4XX XXX XXX" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
        <SelectField label="Role Applying For" field="roleType" options={["Appointment Setter", "Closer / Sales Professional", "SDR (Sales Development Rep)"]} />
        <SelectField label="Target Industry" field="targetIndustry" options={["Business Coaching", "Property Investment", "Health and Fitness Coaching", "Digital Marketing Agency", "High Ticket Digital Course (eCom / Dropshipping / Crypto / Trading)", "Solar", "General / High Ticket Sales"]} />
      </div>
    </div>,

    <div key="experience">
      <p style={{ color: TEXT_MID, fontSize: "12px", marginBottom: "18px", fontFamily: "'DM Sans', sans-serif", lineHeight: "1.7" }}>Keep it real. What you've done and for how long.</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
        <InputField label="Current or Most Recent Role" field="currentRole" placeholder="Customer Service Rep" />
        <InputField label="Company / Industry" field="currentCompany" placeholder="Telstra / Telecom" />
      </div>
      <SelectField label="Total Years of Work Experience" field="yearsExperience" options={["Less than 1 year", "1-2 years", "2-5 years", "5-10 years", "10+ years"]} />
      <TextArea label="Prior Roles (list them briefly with timeframes)" field="priorRoles" placeholder="e.g. 3 years retail sales at JB Hi-Fi, 2 years customer support at ANZ Bank..." rows={3} />
      <TextArea label="Give one specific example of a time you performed well, hit a target, or went above and beyond" field="salesHighlights" placeholder="e.g. In my retail role I was consistently top performer for 3 months straight. My manager put me on training new staff because of it..." rows={3} />
    </div>,

    <div key="training">
      <p style={{ color: TEXT_MID, fontSize: "12px", marginBottom: "18px", fontFamily: "'DM Sans', sans-serif", lineHeight: "1.7" }}>Show you've invested in the skill. This builds credibility.</p>
      <SelectField label="Sales Training Completed" field="trainingCompleted" options={["Closer Institute", "Closer Institute + Other", "Other training only", "Self-taught / No formal training"]} />
      <TextArea label="Other Training, Courses or Personal Development (optional)" field="otherTraining" placeholder="e.g. Grant Cardone 10X, Tony Robbins, mindset coaching, online sales bootcamp..." rows={2} />
      <SelectField label="Availability to Start" field="availability" options={["Immediately", "Within 1 week", "Within 2 weeks", "Within 1 month"]} />
      <SelectField label="Your Timezone" field="timezone" options={["AEST (Sydney/Brisbane)", "AEDT (Melbourne/Sydney DST)", "ACST (Adelaide/Darwin)", "AWST (Perth)", "NZT (New Zealand)", "EST (New York / East Coast US)", "CST (Chicago / Central US)", "MST (Denver / Mountain US)", "PST (Los Angeles / West Coast US)", "EST (Toronto / East Canada)", "CST (Winnipeg / Central Canada)", "MST (Calgary / Mountain Canada)", "PST (Vancouver / West Canada)", "GMT (London / UK)", "CET (Central Europe)", "Other"]} />
      {form.timezone === "Other" && (
        <InputField label="Specify Your Timezone" field="timezoneOther" placeholder="e.g. IST (India), JST (Japan), CAT (South Africa)..." />
      )}
      <TextArea label="How would you describe your work ethic and approach to hitting targets?" field="kpiCommitment" placeholder="e.g. I show up every day regardless of how I feel. I track my output and I'm the type of person who does more than what's asked. I don't need to be chased..." rows={3} />
    </div>,

    <div key="value">
      <p style={{ color: TEXT_MID, fontSize: "12px", marginBottom: "18px", fontFamily: "'DM Sans', sans-serif", lineHeight: "1.7" }}>This is what makes your application stand out.</p>
      <TextArea label="Why did you get into remote sales?" field="whyRemoteSales" placeholder="e.g. Wanted to break the income ceiling, sick of the commute and being underpaid for the effort I was putting in..." rows={3} />
      <TextArea label="What do you bring to the table?" field="whatYouBring" placeholder="e.g. Strong listener, coachable, trained in objection handling, consistent with follow up, hungry to earn..." rows={3} />
      <div style={{ marginTop: "6px", paddingTop: "18px", borderTop: `1px solid ${BORDER}` }}>
        <p style={{ color: TEXT_MID, fontSize: "10px", marginBottom: "14px", fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.1em" }}>For Your Outreach Message</p>
        <InputField label="Company You're Reaching Out To" field="companyName" placeholder="Elite Property Academy" />
        <InputField label="Hiring Manager / Founder Name (optional)" field="hiringManagerName" placeholder="Sarah" />
        <TextArea label="What did you find when you researched them? (social media, website, funnel, Google)" field="companyResearch" placeholder="e.g. I went through their Facebook page and watched a few of their videos. They run a property investment program and seem to be scaling fast based on their content and ad volume..." rows={3} />
      </div>
    </div>,
  ];

  const tabs = [
    { key: "cv", label: "CV" },
    { key: "loom", label: "Loom Script" },
    { key: "outreach", label: "Outreach Message" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: BG, color: TEXT, fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Cormorant+Garamond:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input::placeholder, textarea::placeholder { color: #252015 !important; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: ${BG}; }
        ::-webkit-scrollbar-thumb { background: #201808; border-radius: 2px; }
        .output-content h2 { font-family: 'Cormorant Garamond', serif; font-size: 24px; font-weight: 600; color: ${TEXT}; margin: 0 0 4px 0; letter-spacing: 0.02em; }
        .output-content h3 { font-family: 'DM Sans', sans-serif; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: ${GOLD}; margin: 24px 0 10px 0; padding-bottom: 7px; border-bottom: 1px solid ${BORDER_GOLD}; }
        .output-content p { color: #9a8c78; font-size: 13px; line-height: 1.85; margin: 0 0 10px 0; }
        .output-content ul { margin: 0 0 10px 0; padding-left: 0; list-style: none; }
        .output-content li { color: #9a8c78; font-size: 13px; line-height: 1.85; margin-bottom: 6px; padding-left: 14px; position: relative; }
        .output-content li::before { content: '◆'; position: absolute; left: 0; color: ${GOLD_DIM}; font-size: 7px; top: 6px; }
        .output-content strong { color: ${TEXT}; font-weight: 600; }
        .output-content em { color: ${TEXT_MID}; font-style: italic; font-size: 12px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: `1px solid ${BORDER}`, padding: "16px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", background: SURFACE }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{ width: "34px", height: "34px", background: `linear-gradient(145deg, #3a2a08, ${GOLD})`, borderRadius: "3px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: `0 0 20px ${GOLD_DIM}40` }}>
            <span style={{ color: "#000", fontSize: "14px", fontWeight: "bold" }}>◆</span>
          </div>
          <div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: "600", fontSize: "17px", letterSpacing: "0.05em", color: TEXT }}>Remote Sales Application Kit</div>
            <div style={{ fontSize: "9px", color: GOLD_DIM, letterSpacing: "0.18em", textTransform: "uppercase", marginTop: "1px" }}>Closer Institute</div>
          </div>
        </div>
        <div style={{ fontSize: "9px", color: TEXT_DIM, letterSpacing: "0.12em", textTransform: "uppercase" }}>CV · Loom · Outreach</div>
      </div>

      <div style={{ display: "flex", height: "calc(100vh - 67px)" }}>

        {/* Left Panel */}
        <div style={{ width: "390px", minWidth: "390px", borderRight: `1px solid ${BORDER}`, display: "flex", flexDirection: "column", background: SURFACE }}>

          {step < 4 && (
            <div style={{ padding: "16px 22px", borderBottom: `1px solid ${BORDER}` }}>
              <div style={{ display: "flex", gap: "4px", marginBottom: "10px" }}>
                {STEPS.slice(0, 4).map((s, i) => (
                  <div key={i} onClick={() => i < step && setStep(i)} style={{ flex: 1, height: "1px", background: i <= step ? GOLD : "#1c1c1c", cursor: i < step ? "pointer" : "default", transition: "background 0.4s" }} />
                ))}
              </div>
              <div style={{ fontSize: "10px", color: TEXT_MID, letterSpacing: "0.04em" }}>
                Step {step + 1} of 4 <span style={{ color: TEXT_DIM, margin: "0 6px" }}>·</span>
                <span style={{ color: GOLD, fontWeight: "600", letterSpacing: "0.06em", textTransform: "uppercase", fontSize: "10px" }}>{STEPS[step]}</span>
              </div>
            </div>
          )}

          <div style={{ flex: 1, overflowY: "auto", padding: "20px 22px" }}>
            {step < 4 ? stepContent[step] : (
              <div style={{ textAlign: "center", padding: "48px 16px", animation: "fadeUp 0.5s ease" }}>
                {loading ? (
                  <>
                    <div style={{ width: "40px", height: "40px", border: `1px solid ${BORDER}`, borderTopColor: GOLD, borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 20px" }} />
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: "600", fontSize: "20px", color: TEXT, marginBottom: "8px", letterSpacing: "0.04em" }}>Building your kit</div>
                    <div style={{ color: TEXT_MID, fontSize: "11px", letterSpacing: "0.06em", textTransform: "uppercase" }}>CV · Loom · Outreach</div>
                  </>
                ) : (
                  <>
                    <div style={{ width: "44px", height: "44px", background: `linear-gradient(145deg, #3a2a08, ${GOLD})`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", boxShadow: `0 0 30px ${GOLD_DIM}50` }}>
                      <span style={{ color: "#000", fontSize: "16px" }}>◆</span>
                    </div>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: "600", fontSize: "20px", color: TEXT, marginBottom: "8px", letterSpacing: "0.04em" }}>All three generated</div>
                    <div style={{ color: TEXT_MID, fontSize: "12px", marginBottom: "28px", lineHeight: "1.7" }}>Review each tab on the right.<br/>Copy and use immediately.</div>
                    <button onClick={() => { setStep(0); setOutputs({ cv: "", loom: "", outreach: "" }); setForm(initialForm); }} style={{ background: "transparent", border: `1px solid ${BORDER}`, color: TEXT_MID, padding: "10px 24px", borderRadius: "3px", fontSize: "10px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: "600", letterSpacing: "0.1em", textTransform: "uppercase", transition: "border-color 0.2s" }}
                      onMouseEnter={e => e.target.style.borderColor = GOLD_DIM}
                      onMouseLeave={e => e.target.style.borderColor = BORDER}>
                      Start New
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {step < 4 && (
            <div style={{ padding: "14px 22px", borderTop: `1px solid ${BORDER}`, display: "flex", gap: "8px" }}>
              {step > 0 && (
                <button onClick={() => setStep(step - 1)} style={{ flex: 1, background: "transparent", border: `1px solid ${BORDER}`, color: TEXT_MID, padding: "11px", borderRadius: "3px", fontSize: "10px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: "600", letterSpacing: "0.1em", textTransform: "uppercase", transition: "border-color 0.2s" }}
                  onMouseEnter={e => e.target.style.borderColor = GOLD_DIM}
                  onMouseLeave={e => e.target.style.borderColor = BORDER}>
                  Back
                </button>
              )}
              {step < 3 ? (
                <button onClick={() => setStep(step + 1)} style={{ flex: 2, background: `linear-gradient(135deg, #3a2a08, ${GOLD})`, border: "none", color: "#000", padding: "11px", borderRadius: "3px", fontSize: "10px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  Continue
                </button>
              ) : (
                <button onClick={generate} style={{ flex: 2, background: `linear-gradient(135deg, #3a2a08, ${GOLD})`, border: "none", color: "#000", padding: "11px", borderRadius: "3px", fontSize: "11px", cursor: "pointer", fontFamily: "'Cormorant Garamond', serif", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", boxShadow: `0 0 20px ${GOLD_DIM}40` }}>
                  Generate Kit
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: BG }}>

          <div style={{ display: "flex", borderBottom: `1px solid ${BORDER}`, padding: "0 28px" }}>
            {tabs.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key)} style={{ padding: "15px 20px", fontSize: "10px", fontWeight: "700", fontFamily: "'DM Sans', sans-serif", border: "none", background: "transparent", color: activeTab === t.key ? GOLD : TEXT_MID, borderBottom: activeTab === t.key ? `1px solid ${GOLD}` : "1px solid transparent", cursor: "pointer", transition: "all 0.2s", letterSpacing: "0.12em", textTransform: "uppercase" }}>
                {t.label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "32px 36px", position: "relative" }}>
            {!outputs[activeTab] && !loading ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", textAlign: "center" }}>
                <div style={{ width: "52px", height: "52px", border: `1px solid ${BORDER}`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "20px", color: TEXT_DIM, fontSize: "18px" }}>
                  {activeTab === "cv" ? "◈" : activeTab === "loom" ? "▶" : "◉"}
                </div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: "500", fontSize: "20px", color: "#282018", marginBottom: "10px", letterSpacing: "0.04em" }}>
                  {activeTab === "cv" ? "Your CV" : activeTab === "loom" ? "Your Loom Script" : "Your Outreach Message"}
                </div>
                <div style={{ color: TEXT_DIM, fontSize: "11px", maxWidth: "240px", lineHeight: "1.8", letterSpacing: "0.02em" }}>
                  Complete the form and hit Generate Kit to build all three documents instantly.
                </div>
              </div>
            ) : loading ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
                <div style={{ color: TEXT_DIM, fontSize: "10px", letterSpacing: "0.12em", textTransform: "uppercase" }}>Generating...</div>
              </div>
            ) : (
              <div style={{ animation: "fadeUp 0.4s ease" }}>
                <button
                  onClick={() => copyToClipboard(outputs[activeTab])}
                  style={{ position: "absolute", top: "28px", right: "32px", background: "transparent", border: `1px solid ${BORDER}`, color: TEXT_MID, padding: "7px 16px", borderRadius: "3px", fontSize: "9px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.target.style.borderColor = GOLD_DIM; e.target.style.color = GOLD; }}
                  onMouseLeave={e => { e.target.style.borderColor = BORDER; e.target.style.color = TEXT_MID; }}
                >
                  Copy
                </button>

                {activeTab === "cv" ? (
                  <div style={{ maxWidth: "560px" }}>
                    <div style={{ borderLeft: `1px solid ${GOLD_DIM}`, paddingLeft: "22px" }}>
                      <div className="output-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(outputs.cv) }} />
                    </div>
                    <div style={{ marginTop: "28px", padding: "13px 16px", border: `1px solid ${BORDER_GOLD}`, borderRadius: "3px", display: "flex", gap: "10px", alignItems: "flex-start" }}>
                      <span style={{ color: GOLD_DIM, fontSize: "8px", marginTop: "3px", flexShrink: 0 }}>◆</span>
                      <div style={{ fontSize: "11px", color: TEXT_MID, lineHeight: "1.8" }}>Keep your CV to one page. Export it as a PDF before sending. Clean formatting matters — it signals attention to detail before they've read a word.</div>
                    </div>
                  </div>
                ) : (
                  <div style={{ maxWidth: "560px" }}>
                    <div style={{ fontSize: "9px", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: GOLD, marginBottom: "18px" }}>
                      {activeTab === "loom" ? "Loom / Application Video Script" : "Outreach Message"}
                    </div>
                    <div style={{ borderLeft: `1px solid ${GOLD_DIM}`, paddingLeft: "22px" }}>
                      <p style={{ color: "#9a8c78", fontSize: "13px", lineHeight: "1.95", whiteSpace: "pre-wrap", margin: 0 }}>
                        {outputs[activeTab]}
                      </p>
                    </div>

                    {activeTab === "loom" && (
                      <div style={{ marginTop: "24px", padding: "14px 18px", border: `1px solid ${BORDER_GOLD}`, borderRadius: "3px" }}>
                        <div style={{ fontSize: "9px", color: GOLD, fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "8px" }}>Recording Tips</div>
                        <div style={{ fontSize: "12px", color: TEXT_MID, lineHeight: "1.85" }}>
                          <div style={{ color: GOLD, fontWeight: "700", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>First 30 Seconds</div>
                          This is everything. A business owner decides in the first 30 seconds if they want to keep watching. Start strong, smile, and bring your energy from the very first word. This video is a screening tool — they're not just listening to what you say, they're watching how you communicate, your tonality, your presence, and whether you're the type of person they want in their business. Calm, confident, and clear from the jump.<br/><br/>
                          <div style={{ color: GOLD, fontWeight: "700", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>Presentation</div>
                          Wear smart casual or professional clothing. No singlets, no hoodies, nothing too casual. Sit up straight, camera at eye level — not looking down at a laptop on a desk. Film in natural daylight or a clean well-lit room. Tidy background, no distractions. You get one shot at a first impression — make it count.<br/><br/>
                          <div style={{ color: GOLD, fontWeight: "700", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>The Framework</div>
                          Who you are. Your previous track record and relevant experience. Sales training completed. Why they should hire you and what you bring to the table. Why you will show up, hit KPIs, and perform. Close with confidence.<br/><br/>
                          <div style={{ color: GOLD, fontWeight: "700", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>Delivery</div>
                          Speak clearly and at a steady pace. No filler words like "um" or "like" — pause between thoughts instead. Don't be flat or monotone. Bring your personality. A sharp, warm, well-presented communicator in 90 seconds tells a hiring company everything they need to know. Don't read word for word — use the script as a guide and let it flow naturally.<br/><br/>
                          <div style={{ color: GOLD, fontWeight: "700", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>Use Loom</div>
                          Record and share via Loom — it's free, takes 2 minutes to set up, and gives you a clean shareable link to send directly. You can also see when the company has watched it so you know exactly when to follow up.
                        </div>
                      </div>
                    )}
                    {activeTab === "outreach" && (
                      <div style={{ marginTop: "24px", padding: "14px 18px", border: `1px solid ${BORDER_GOLD}`, borderRadius: "3px" }}>
                        <div style={{ fontSize: "9px", color: GOLD, fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "8px" }}>Sending Tips</div>
                        <div style={{ fontSize: "12px", color: TEXT_MID, lineHeight: "1.85" }}>Send via DM on LinkedIn or Facebook, or as a cold email. Attach your CV and include your Loom / application video link. If they're still unsure, offer to send 2-3 benchmark role play recordings from your Closer Institute training. Follow up once after 3 days if no reply.</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
