// FILE: client/src/features/accounts/TalentDirectoryPage.jsx
import { useEffect, useState } from "react";
import { BriefcaseBusiness, Search, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { listFreelancers } from "./accounts.api";

export default function TalentDirectoryPage() {
  const [freelancers, setFreelancers] = useState([]);
  const [query, setQuery] = useState("");
  const [availability, setAvailability] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    listFreelancers({ q: query.trim(), availability })
      .then((list) => {
        if (active) {
          setFreelancers(list);
          setError("");
          setLoaded(true);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not load freelancers.");
          setLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, [query, availability]);

  return (
    <section className="animate-fadeInUp mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">AI Freelancer Directory</h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse verified AI engineers, ML specialists, and consultants.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter by name or AI skill"
              className="h-10 rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-teal-500"
            />
          </label>
          <select
            aria-label="Filter by availability"
            value={availability}
            onChange={(event) => setAvailability(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
          >
            <option value="">All availability</option>
            <option value="available">Available</option>
            <option value="busy">Busy</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      {!loaded ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading freelancers...
        </div>
      ) : freelancers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No matching active freelancers found.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {freelancers.map((person) => (
            <article
              key={person.userId}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{person.displayName}</h2>
                    <p className="mt-1 text-xs font-semibold capitalize text-teal-700">
                      {person.availabilityStatus}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {person.currencyCode} {person.hourlyRate}
                    <span className="font-normal text-slate-500">/hr</span>
                  </p>
                </div>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                  {person.biography || "AI specialist available for platform projects."}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(person.skills || []).map((skill) => (
                    <span key={skill} className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {Number(person.averageRating || 0).toFixed(1)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <BriefcaseBusiness size={14} /> {person.completedProjects} completed
                </span>
                <Link to={`/freelancers/${person.userId}`} className="font-semibold text-teal-700 hover:text-teal-800">
                  View profile
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}