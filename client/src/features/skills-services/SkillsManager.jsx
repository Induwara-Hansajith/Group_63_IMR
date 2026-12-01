// FILE: client/src/features/skills-services/SkillsManager.jsx
import { useEffect, useMemo, useState } from "react";
import { Check, Plus, Search, X } from "lucide-react";
import { addSkill, getMySkills, removeSkill, searchSkills } from "./skillsServices.api";

const levels = ["beginner", "intermediate", "advanced", "expert"];

export default function SkillsManager() {
    const [skills, setSkills] = useState([]);
    const [catalog, setCatalog] = useState([]);
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [notice, setNotice] = useState("");

    useEffect(() => {
        let active = true;
        Promise.all([getMySkills(), searchSkills()])
            .then(([mine, available]) => {
                if (active) {
                    setSkills(mine);
                    setCatalog(available);
                }
            })
            .catch(() => {
                if (active) {
                    setSkills([]);
                    setCatalog(["Product Design", "Figma", "Webflow", "UX Research", "React", "TypeScript"]);
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, []);

    const filteredCatalog = useMemo(() => {
        const current = new Set(skills.map((skill) => (typeof skill === "string" ? skill : skill.name).toLowerCase()));
        return catalog.filter((name) => !current.has(name.toLowerCase()) && name.toLowerCase().includes(query.trim().toLowerCase()));
    }, [catalog, query, skills]);

    async function handleAdd(name) {
        try {
            const saved = await addSkill({ name, proficiency: "intermediate" });
            setSkills((current) => [...current, saved?.name ? saved : { name, proficiency: "intermediate" }]);
            setNotice(`${name} added to your profile.`);
        } catch (error) {
            setNotice(error.message || "Could not add this skill.");
        }
    }

    async function handleRemove(skill) {
        const skillName = typeof skill === "string" ? skill : skill.name;
        try {
            if (skill?.id) await removeSkill(skill.id);
            setSkills((current) => current.filter((item) => (typeof item === "string" ? item : item.name) !== skillName));
            setNotice(`${skillName} removed from your profile.`);
        } catch (error) {
            setNotice(error.message || "Could not remove this skill.");
        }
    }

    function updateLevel(skillName, proficiency) {
        setSkills((current) => current.map((skill) => {
            const name = typeof skill === "string" ? skill : skill.name;
            return name === skillName ? { ...(typeof skill === "object" ? skill : { name }), proficiency } : skill;
        }));
    }

    return (
        <section className="animate-fadeInUp mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div>
                <p className="text-sm font-semibold text-teal-700">Show clients what you do best</p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Manage your skills</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Add relevant skills and set your proficiency to help clients find the right fit.</p>
            </div>

            {notice && <p role="status" className="mt-5 rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-800">{notice}</p>}

            <div className="mt-7">
                <h2 className="text-sm font-semibold text-slate-900">Your skills <span className="ml-1 text-slate-400">({skills.length})</span></h2>
                {loading ? (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div className="skeleton h-20" /><div className="skeleton h-20" />
                    </div>
                ) : skills.length === 0 ? (
                    <p className="mt-3 rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">You have not added any skills yet. Search below to get started.</p>
                ) : (
                    <div className="mt-3 space-y-3">
                        {skills.map((skill) => {
                            const name = typeof skill === "string" ? skill : skill.name;
                            const proficiency = typeof skill === "string" ? "intermediate" : skill.proficiency || "intermediate";
                            return (
                                <div key={typeof skill === "string" ? skill : skill.id || skill.name} className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-center">
                                    <span className="flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold text-slate-800"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700"><Check size={15} /></span>{name}</span>
                                    <select aria-label={`${name} proficiency`} value={proficiency} onChange={(event) => updateLevel(name, event.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium capitalize text-slate-600 outline-none focus:border-teal-500">
                                        {levels.map((level) => <option key={level} value={level}>{level}</option>)}
                                    </select>
                                    <button type="button" onClick={() => handleRemove(skill)} aria-label={`Remove ${name}`} className="grid h-9 w-9 place-items-center self-end rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 sm:self-auto"><X size={16} /></button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="mt-8">
                <h2 className="text-sm font-semibold text-slate-900">Add a skill</h2>
                <label className="relative mt-3 block">
                    <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search skills, e.g. React or brand strategy" className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-4 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" />
                </label>
                <div className="mt-3 flex flex-wrap gap-2">
                    {filteredCatalog.slice(0, 12).map((name) => (
                        <button key={name} type="button" onClick={() => handleAdd(name)} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800">
                            <Plus size={14} /> {name}
                        </button>
                    ))}
                    {!loading && filteredCatalog.length === 0 && <p className="text-sm text-slate-500">No matching skills found.</p>}
                </div>
            </div>
        </section>
    );
}