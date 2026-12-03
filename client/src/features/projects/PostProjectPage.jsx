// FILE: client/src/features/projects/PostProjectPage.jsx
import { useState } from "react";
import { ArrowLeft, BriefcaseBusiness, Check, Plus, Sparkles, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { createProject } from "./projects.api";

const CATEGORIES = ["Design", "Development", "Writing", "Marketing", "AI & Data"];
const SUGGESTED_SKILLS = [
    "React",
    "Node.js",
    "Figma",
    "UI/UX",
    "Tailwind CSS",
    "TypeScript",
    "Webflow",
    "SEO",
    "Copywriting",
    "PostgreSQL",
];

export default function PostProjectPage({ onNotify }) {
    const { user, switchDemoRole } = useAuth();
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("Development");
    const [description, setDescription] = useState("");
    const [budgetType, setBudgetType] = useState("fixed");
    const [budgetMin, setBudgetMin] = useState("1000");
    const [budgetMax, setBudgetMax] = useState("2000");
    const [currency, setCurrency] = useState("USD");
    const [duration, setDuration] = useState("3 weeks");
    const [deadline, setDeadline] = useState("");
    const [experienceLevel, setExperienceLevel] = useState("intermediate");
    const [skillInput, setSkillInput] = useState("");
    const [skills, setSkills] = useState(["React", "UI/UX"]);
    const [deliverableInput, setDeliverableInput] = useState("");
    const [deliverables, setDeliverables] = useState([
        "Complete source files & production-ready build",
        "Final walkthrough and handoff documentation",
    ]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    function addSkill(value) {
        const clean = value.trim();
        if (!clean) return;
        if (skills.some((item) => item.toLowerCase() === clean.toLowerCase())) return;
        setSkills((current) => [...current, clean]);
        setSkillInput("");
    }

    function removeSkill(target) {
        setSkills((current) => current.filter((item) => item !== target));
    }

    function addDeliverable() {
        const clean = deliverableInput.trim();
        if (!clean) return;
        setDeliverables((current) => [...current, clean]);
        setDeliverableInput("");
    }

    function removeDeliverable(index) {
        setDeliverables((current) => current.filter((_, i) => i !== index));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const min = Number(budgetMin);
        const max = Number(budgetMax || budgetMin);
        if (Number.isNaN(min) || min <= 0) {
            setError("Please enter a valid minimum budget greater than 0.");
            return;
        }
        if (max < min) {
            setError("Maximum budget cannot be lower than minimum budget.");
            return;
        }
        if (skills.length === 0) {
            setError("Add at least one required skill so freelancers can find your project.");
            return;
        }

        setBusy(true);
        try {
            const created = await createProject({
                title: title.trim(),
                category,
                description: description.trim(),
                budgetType,
                budgetMin: min,
                budgetMax: max,
                currency,
                duration: duration.trim(),
                deadline: deadline || undefined,
                experienceLevel,
                skills,
                deliverables,
                clientId: user?.userId || "demo-client",
                clientName: user?.displayName || "Jordan Lee",
                clientCompany: "Northstar Studio",
            });

            onNotify?.("Your project has been published to the marketplace.", "success");
            navigate(`/projects/${created.id}`);
        } catch (err) {
            const msg = err.message || "Could not publish your project.";
            setError(msg);
            onNotify?.(msg, "error");
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="animate-fadeInUp mx-auto max-w-4xl">
            <div className="mb-5 flex items-center justify-between gap-3">
                <Link
                    to="/projects"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-teal-700"
                >
                    <ArrowLeft size={16} /> Back to projects
                </Link>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                    <Sparkles size={13} /> Clear scope attracts better proposals
                </span>
            </div>

            {user && user.role !== "client" && user.role !== "admin" && (
                <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center">
                    <p>
                        You are currently signed in as a <strong className="capitalize">{user.role}</strong>. Switch to a Client role to manage posted projects cleanly.
                    </p>
                    <button
                        type="button"
                        onClick={() => switchDemoRole("client")}
                        className="shrink-0 rounded-xl bg-amber-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-amber-800"
                    >
                        Switch to Demo Client
                    </button>
                </div>
            )}

            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 bg-gradient-to-r from-teal-700 via-teal-600 to-indigo-700 px-6 py-7 text-white sm:px-8">
                    <div className="flex items-center gap-3">
                        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15">
                            <BriefcaseBusiness size={21} />
                        </span>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Post a new project</h1>
                            <p className="mt-1 text-sm text-teal-50">
                                Share your goals, budget range, and expected deliverables to start receiving proposals.
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
                    {error && (
                        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                            {error}
                        </p>
                    )}

                    <div className="grid gap-5 sm:grid-cols-[1.5fr_1fr]">
                        <label className="block">
                            <span className="mb-1.5 block text-sm font-medium text-slate-700">Project title</span>
                            <input
                                value={title}
                                onChange={(event) => setTitle(event.target.value)}
                                required
                                minLength={8}
                                placeholder="e.g., Build a React analytics dashboard with role-based access"
                                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                            />
                        </label>

                        <label className="block">
                            <span className="mb-1.5 block text-sm font-medium text-slate-700">Category</span>
                            <select
                                value={category}
                                onChange={(event) => setCategory(event.target.value)}
                                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-teal-500"
                            >
                                {CATEGORIES.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-slate-700">Project brief & requirements</span>
                        <textarea
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            required
                            minLength={30}
                            rows={5}
                            placeholder="Explain what you're building, key user flows, existing assets, and what success looks like."
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                        />
                    </label>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-sm font-semibold text-slate-900">Budget & timeline</h2>
                                <p className="text-xs text-slate-500">Choose fixed-price milestones or an hourly estimate.</p>
                            </div>
                            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                                {[
                                    ["fixed", "Fixed price"],
                                    ["hourly", "Hourly rate"],
                                ].map(([value, label]) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => setBudgetType(value)}
                                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                            budgetType === value ? "bg-teal-600 text-white" : "text-slate-600 hover:text-slate-900"
                                        }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-3">
                            <label className="block">
                                <span className="mb-1.5 block text-xs font-medium text-slate-600">
                                    Min {budgetType === "hourly" ? "rate" : "budget"}
                                </span>
                                <input
                                    type="number"
                                    min="1"
                                    required
                                    value={budgetMin}
                                    onChange={(event) => setBudgetMin(event.target.value)}
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1.5 block text-xs font-medium text-slate-600">
                                    Max {budgetType === "hourly" ? "rate" : "budget"}
                                </span>
                                <input
                                    type="number"
                                    min="1"
                                    required
                                    value={budgetMax}
                                    onChange={(event) => setBudgetMax(event.target.value)}
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1.5 block text-xs font-medium text-slate-600">Currency</span>
                                <select
                                    value={currency}
                                    onChange={(event) => setCurrency(event.target.value)}
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
                                >
                                    <option value="USD">USD ($)</option>
                                    <option value="LKR">LKR</option>
                                    <option value="EUR">EUR (€)</option>
                                </select>
                            </label>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-3">
                            <label className="block">
                                <span className="mb-1.5 block text-xs font-medium text-slate-600">Estimated duration</span>
                                <input
                                    value={duration}
                                    onChange={(event) => setDuration(event.target.value)}
                                    placeholder="e.g., 3 weeks"
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1.5 block text-xs font-medium text-slate-600">Target deadline</span>
                                <input
                                    type="date"
                                    value={deadline}
                                    onChange={(event) => setDeadline(event.target.value)}
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
                                />
                            </label>
                            <label className="block">
                                <span className="mb-1.5 block text-xs font-medium text-slate-600">Experience level</span>
                                <select
                                    value={experienceLevel}
                                    onChange={(event) => setExperienceLevel(event.target.value)}
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
                                >
                                    <option value="entry">Entry level</option>
                                    <option value="intermediate">Intermediate</option>
                                    <option value="expert">Expert</option>
                                </select>
                            </label>
                        </div>
                    </div>

                    <div>
                        <span className="mb-1.5 block text-sm font-medium text-slate-700">Required skills</span>
                        <div className="flex gap-2">
                            <input
                                value={skillInput}
                                onChange={(event) => setSkillInput(event.target.value)}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                        event.preventDefault();
                                        addSkill(skillInput);
                                    }
                                }}
                                placeholder="Type a skill and press Enter"
                                className="h-11 flex-1 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500"
                            />
                            <button
                                type="button"
                                onClick={() => addSkill(skillInput)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                <Plus size={16} /> Add
                            </button>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                            {skills.map((skill) => (
                                <span
                                    key={skill}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800"
                                >
                                    {skill}
                                    <button
                                        type="button"
                                        onClick={() => removeSkill(skill)}
                                        aria-label={`Remove ${skill}`}
                                        className="rounded-full p-0.5 text-teal-600 hover:bg-teal-100"
                                    >
                                        <X size={12} />
                                    </button>
                                </span>
                            ))}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                            <span className="text-xs text-slate-400">Suggestions:</span>
                            {SUGGESTED_SKILLS.filter((item) => !skills.includes(item)).slice(0, 6).map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => addSkill(item)}
                                    className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
                                >
                                    + {item}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <span className="mb-1.5 block text-sm font-medium text-slate-700">Expected deliverables</span>
                        <div className="flex gap-2">
                            <input
                                value={deliverableInput}
                                onChange={(event) => setDeliverableInput(event.target.value)}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                        event.preventDefault();
                                        addDeliverable();
                                    }
                                }}
                                placeholder="Add a concrete deliverable (e.g., Responsive Figma prototype)"
                                className="h-11 flex-1 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500"
                            />
                            <button
                                type="button"
                                onClick={addDeliverable}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                <Plus size={16} /> Add
                            </button>
                        </div>
                        <ul className="mt-3 space-y-2">
                            {deliverables.map((item, index) => (
                                <li
                                    key={`${item}-${index}`}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700"
                                >
                                    <span className="flex items-center gap-2">
                                        <Check size={15} className="text-teal-600" />
                                        {item}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => removeDeliverable(index)}
                                        aria-label="Remove deliverable"
                                        className="text-slate-400 hover:text-rose-600"
                                    >
                                        <X size={15} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
                        <Link
                            to="/projects"
                            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={busy}
                            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {busy ? "Publishing…" : "Publish project"}
                        </button>
                    </div>
                </form>
            </section>
        </main>
    );
}
