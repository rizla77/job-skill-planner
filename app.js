const roleInput = document.getElementById("roleInput");
const locationInput = document.getElementById("locationInput");
const countryCodeInput = document.getElementById("countryCodeInput");
const keywordsInput = document.getElementById("keywordsInput");
const targetYearsInput = document.getElementById("targetYearsInput");
const relatedYearsInput = document.getElementById("relatedYearsInput");
const hoursInput = document.getElementById("hoursInput");
const experienceInput = document.getElementById("experienceInput");
const searchForm = document.getElementById("searchForm");
const resetBtn = document.getElementById("resetBtn");
const copyPlanBtn = document.getElementById("copyPlanBtn");
const jobResults = document.getElementById("jobResults");
const searchLinks = document.getElementById("searchLinks");
const planOutput = document.getElementById("planOutput");
const tutorialResults = document.getElementById("tutorialResults");
const statusPill = document.getElementById("statusPill");
const jobCardTemplate = document.getElementById("jobCardTemplate");
const searchLinkTemplate = document.getElementById("searchLinkTemplate");
const tutorialCardTemplate = document.getElementById("tutorialCardTemplate");

const defaultExperience = "Customer service, operations, admin work, basic spreadsheets, problem solving, and learning new tools.";
const skillMap = {
  analyst: ["SQL", "Excel", "Power BI", "data cleaning", "dashboards", "stakeholder communication"],
  data: ["SQL", "Excel", "Python", "statistics", "dashboards", "data storytelling"],
  qa: ["test cases", "bug reports", "manual testing", "automation basics", "API testing", "Agile"],
  developer: ["HTML", "CSS", "JavaScript", "Git", "React", "API integration"],
  project: ["project plans", "risk tracking", "stakeholder updates", "Jira", "documentation", "meeting notes"],
  support: ["ticket triage", "customer communication", "troubleshooting", "knowledge base writing", "SLA awareness"],
  marketing: ["copywriting", "analytics", "landing pages", "email campaigns", "SEO basics"],
};

const directSources = [
  ["LinkedIn", "https://www.linkedin.com/jobs/search/?keywords={role}&location={location}"],
  ["CareerBuilder", "https://www.careerbuilder.com/jobs?keywords={role}&location={location}"],
  ["Indeed US", "https://www.indeed.com/jobs?q={role}&l={location}"],
  ["Indeed CA", "https://ca.indeed.com/jobs?q={role}&l={location}"],
  ["Glassdoor US", "https://www.glassdoor.com/Job/jobs.htm?sc.keyword={role}&locT=N&locId=1"],
  ["Glassdoor CA", "https://www.glassdoor.ca/Job/jobs.htm?sc.keyword={role}"],
  ["Google Jobs", "https://www.google.com/search?q={role}+jobs+{location}"],
  ["Remote OK", "https://remoteok.com/remote-{role}-jobs"],
  ["Himalayas", "https://himalayas.app/jobs?query={role}"],
  ["Remotive", "https://remotive.com/remote-jobs/search?search={role}"],
  ["Arbeitnow", "https://www.arbeitnow.com/jobs?search={role}"],
];

function encode(value) {
  return encodeURIComponent(value.trim()).replaceAll("%20", "+");
}

function selectedJobType() {
  return new FormData(searchForm).get("jobType") || "full-time";
}

function selectedSources() {
  return new FormData(searchForm).getAll("sources");
}

function keywordList() {
  return keywordsInput.value.split(",").map((item) => item.trim()).filter(Boolean);
}

function roleSkills(role) {
  const normalized = role.toLowerCase();
  const match = Object.entries(skillMap).find(([key]) => normalized.includes(key));
  const base = match ? match[1] : ["portfolio project", "tool fluency", "job-specific keywords", "communication", "interview examples"];
  return Array.from(new Set([...base, ...keywordList().slice(0, 4)]));
}

function classifyExperience() {
  const targetYears = Number(targetYearsInput.value || 0);
  const relatedYears = Number(relatedYearsInput.value || 0);
  if (targetYears >= 3) return "experienced in target role";
  if (targetYears >= 1 || relatedYears >= 5) return "career switcher with transferable experience";
  return "starter building first proof";
}

function setStatus(text) {
  statusPill.textContent = text;
}

function clearContainer(container) {
  container.replaceChildren();
  container.classList.remove("empty");
}

function renderDirectLinks(role, location) {
  searchLinks.replaceChildren();
  const label = document.createElement("p");
  label.className = "search-links-label";
  label.textContent = "Direct job searches";
  searchLinks.append(label);

  for (const [name, template] of directSources) {
    const link = searchLinkTemplate.content.firstElementChild.cloneNode(true);
    link.textContent = name;
    link.href = template
      .replaceAll("{role}", encode(role))
      .replaceAll("{location}", encode(location));
    searchLinks.append(link);
  }
}

function renderJobCards(jobs, role, location) {
  clearContainer(jobResults);
  const fallbackJobs = [
    {
      title: `${role} opening search`,
      company: "LinkedIn",
      location,
      source: "Direct search",
      url: directSources[0][1].replaceAll("{role}", encode(role)).replaceAll("{location}", encode(location)),
      tags: keywordList().slice(0, 4),
    },
    {
      title: `Remote ${role} roles`,
      company: "Remote boards",
      location: "Remote",
      source: "Direct search",
      url: directSources[7][1].replaceAll("{role}", encode(role)).replaceAll("{location}", encode(location)),
      tags: ["remote", selectedJobType(), ...keywordList().slice(0, 2)],
    },
  ];

  const visibleJobs = jobs.length ? jobs : fallbackJobs;
  for (const job of visibleJobs.slice(0, 8)) {
    const card = jobCardTemplate.content.firstElementChild.cloneNode(true);
    card.querySelector(".job-source").textContent = job.source || "Job source";
    card.querySelector("h3").textContent = job.title || role;
    card.querySelector(".job-meta").textContent = [job.company, job.location].filter(Boolean).join(" - ") || location;
    card.querySelector(".job-tags").textContent = (job.tags || keywordList()).slice(0, 5).join(" | ");
    const link = card.querySelector("a");
    link.href = job.url || directSources[0][1].replaceAll("{role}", encode(role)).replaceAll("{location}", encode(location));
    jobResults.append(card);
  }
}

function renderTutorials(role, skills) {
  clearContainer(tutorialResults);
  const topics = [
    `${role} roadmap for beginners`,
    `${skills[0]} tutorial for ${role}`,
    `${role} portfolio project tutorial`,
    `${role} interview questions`,
  ];

  for (const topic of topics) {
    const card = tutorialCardTemplate.content.firstElementChild.cloneNode(true);
    card.querySelector(".job-source").textContent = "YouTube search";
    card.querySelector("h3").textContent = topic;
    card.querySelector(".job-meta").textContent = "Open a targeted tutorial search and save the best video.";
    card.querySelector("a").href = `https://www.youtube.com/results?search_query=${encode(topic)}`;
    tutorialResults.append(card);
  }
}

function renderPlan(role, skills) {
  const level = classifyExperience();
  const hours = Math.max(2, Number(hoursInput.value || 8));
  const weeks = hours >= 12 ? 4 : 6;
  const current = experienceInput.value.trim() || defaultExperience;

  planOutput.innerHTML = `
    <section class="plan-summary">
      <div class="metric"><span>Target</span><strong>${escapeHtml(role)}</strong></div>
      <div class="metric"><span>Profile</span><strong>${escapeHtml(level)}</strong></div>
      <div class="metric"><span>Weekly time</span><strong>${hours} hours</strong></div>
      <div class="metric"><span>Roadmap</span><strong>${weeks} weeks</strong></div>
    </section>
    <section class="phase">
      <h3>Skill gaps to close first</h3>
      <p>Current background: ${escapeHtml(current)}</p>
      <ul>${skills.slice(0, 6).map((skill) => `<li>${escapeHtml(skill)}</li>`).join("")}</ul>
    </section>
    <section class="phase">
      <h3>Weeks 1-2: Job signal scan</h3>
      <ul>
        <li>Open 10 matching job posts and highlight repeated tools, tasks, and credentials.</li>
        <li>Rewrite your resume summary using the top 5 repeated skill signals.</li>
        <li>Build a one-page skill tracker with columns for required, learning, proof, and interview story.</li>
      </ul>
    </section>
    <section class="phase">
      <h3>Weeks 3-${weeks}: Portfolio proof</h3>
      <ul>
        <li>Create one small project that proves ${escapeHtml(skills[0])} and ${escapeHtml(skills[1] || "job readiness")}.</li>
        <li>Write a case-study page: problem, tools, decisions, result, and what you would improve.</li>
        <li>Apply to roles only after tailoring the resume against the job signals.</li>
      </ul>
    </section>
    <section class="checklist">
      <h3>Paid audit checklist</h3>
      <ul>
        <li>Send resume, target role, and 3 job links.</li>
        <li>Get a skill-gap score, missing keywords, and a 30-day learning plan.</li>
        <li>Use this free plan first. Buy the deeper audit only when you know the target role is worth pursuing.</li>
      </ul>
    </section>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function fetchApiJobs(role, location, countryCode, jobType, keywords) {
  const params = new URLSearchParams({ role, location, countryCode, jobType, keywords });
  try {
    const response = await fetch(`/api/jobs?${params}`);
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data.jobs) ? data.jobs : [];
  } catch {
    return [];
  }
}

async function handleSearch(event) {
  event.preventDefault();
  const role = roleInput.value.trim();
  if (!role) return;

  const location = locationInput.value.trim() || "United States";
  const countryCode = countryCodeInput.value;
  const jobType = selectedJobType();
  const keywords = keywordsInput.value.trim();
  const sources = selectedSources();
  const skills = roleSkills(role);

  setStatus("Searching");
  renderDirectLinks(role, location);
  const apiJobs = sources.includes("remotive")
    ? await fetchApiJobs(role, location, countryCode, jobType, keywords)
    : [];
  renderJobCards(apiJobs, role, location);
  renderPlan(role, skills);
  renderTutorials(role, skills);
  setStatus(apiJobs.length ? `${apiJobs.length} jobs` : "Plan ready");
}

async function copyPlan() {
  const text = planOutput.innerText.trim();
  if (!text || text.includes("custom plan will appear")) return;
  await navigator.clipboard.writeText(text);
  const original = copyPlanBtn.textContent;
  copyPlanBtn.textContent = "Copied";
  setTimeout(() => {
    copyPlanBtn.textContent = original;
  }, 1200);
}

function resetForm() {
  searchForm.reset();
  experienceInput.value = defaultExperience;
  roleInput.value = "";
  jobResults.classList.add("empty");
  jobResults.innerHTML = "<p>Run a search to see live postings with direct job URLs.</p>";
  tutorialResults.classList.add("empty");
  tutorialResults.innerHTML = "<p>Run a search to get tutorial recommendations for the target role.</p>";
  planOutput.innerHTML = "<p>Your custom plan will appear here after the first search.</p>";
  searchLinks.replaceChildren();
  setStatus("Ready");
}

experienceInput.value = defaultExperience;
roleInput.value = "Data Analyst";
searchForm.addEventListener("submit", handleSearch);
resetBtn.addEventListener("click", resetForm);
copyPlanBtn.addEventListener("click", copyPlan);
searchForm.requestSubmit();
