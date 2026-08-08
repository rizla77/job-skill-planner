const DEFAULT_HOST = "jsearch27.p.rapidapi.com";

export async function searchRapidApiJobs({ role, location, countryCode, jobType, keywords, fetchImpl = fetch, env = process.env }) {
  const apiKey = env.RAPIDAPI_KEY;
  const host = env.RAPIDAPI_JSEARCH_HOST || DEFAULT_HOST;

  if (!apiKey) {
    return {
      jobs: [],
      error: "RAPIDAPI_KEY is not configured."
    };
  }

  const normalizedCountryCode = normalizeCountryCode(countryCode);
  const query = [role, keywords, jobTypeSearchTerm(jobType), "jobs in", location || countryNameFromCode(normalizedCountryCode) || "United States"]
    .filter(Boolean)
    .join(" ");

  const params = new URLSearchParams({
    query,
    page: "1",
    num_pages: "1"
  });
  if (normalizedCountryCode) params.set("country", normalizedCountryCode.toLowerCase());
  if (jobType === "remote") params.set("remote_jobs_only", "true");
  const employmentTypes = rapidApiEmploymentType(jobType);
  if (employmentTypes) params.set("employment_types", employmentTypes);

  const url = `https://${host}/search?${params.toString()}`;
  const response = await fetchImpl(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "x-rapidapi-host": host,
      "x-rapidapi-key": apiKey
    }
  });

  if (!response.ok) {
    return {
      jobs: [],
      error: `RapidAPI returned ${response.status}. Check the API subscription, endpoint, host, and key.`
    };
  }

  const data = await response.json();
  const sourceJobs = Array.isArray(data.data) ? data.data : Array.isArray(data.jobs) ? data.jobs : [];
  return {
    jobs: sourceJobs.map(normalizeRapidApiJob).filter((job) => job.title && job.company && job.url)
  };
}

function normalizeRapidApiJob(job) {
  const city = job.job_city || "";
  const state = job.job_state || "";
  const country = job.job_country || "";
  const location = [city, state, country].filter(Boolean).join(", ") || job.job_location || "Location varies";
  const tags = [
    job.job_employment_type,
    job.job_is_remote ? "Remote" : "",
    ...(Array.isArray(job.job_required_skills) ? job.job_required_skills : [])
  ].filter(Boolean).slice(0, 6);

  return {
    source: "RapidAPI JSearch",
    title: job.job_title || job.title || "",
    company: job.employer_name || job.company_name || "Company not listed",
    location,
    tags,
    url: job.job_apply_link || job.job_google_link || job.url || "",
    description: stripHtml(job.job_description || job.description || ""),
    postedAt: job.job_posted_at_datetime_utc || job.job_posted_at_timestamp || ""
  };
}

function stripHtml(value) {
  return String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeCountryCode(value) {
  const code = String(value || "").trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : "";
}

function countryNameFromCode(code) {
  const countries = {
    US: "United States",
    CA: "Canada",
    GB: "United Kingdom",
    AU: "Australia",
    DE: "Germany",
    IN: "India",
    PK: "Pakistan"
  };
  return countries[code] || "";
}

function jobTypeSearchTerm(jobType) {
  const terms = {
    "full-time": "full time",
    "part-time": "part time",
    contractor: "contract",
    remote: "remote"
  };
  return terms[jobType] || "";
}

function rapidApiEmploymentType(jobType) {
  const employmentTypes = {
    "full-time": "FULLTIME",
    "part-time": "PARTTIME",
    contractor: "CONTRACTOR"
  };
  return employmentTypes[jobType] || "";
}
