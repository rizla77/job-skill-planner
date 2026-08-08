import { searchRapidApiJobs } from "../../lib/rapidapi-jobs.mjs";

export default async function jobs(request) {
  if (request.method !== "GET") return Response.json({ error: "Method not allowed." }, { status: 405 });
  const url = new URL(request.url);
  const result = await searchRapidApiJobs({
    role: url.searchParams.get("role") || "",
    location: url.searchParams.get("location") || "United States",
    countryCode: url.searchParams.get("countryCode") || "",
    jobType: url.searchParams.get("jobType") || "any",
    keywords: url.searchParams.get("keywords") || ""
  });
  return Response.json(result, {
    status: result.error ? 502 : 200,
    headers: { "Cache-Control": "public, max-age=900" }
  });
}
