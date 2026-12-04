import { useState } from "react";
import {
    ArrowRight,
    Check,
    Code2,
    Megaphone,
    Palette,
    PenTool,
    Search,
    ShieldCheck,
    Sparkles,
    Star,
    Video,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const categories = [
    { name: "Design & creative", count: "2,400+ experts", icon: Palette, color: "bg-pink-50 text-pink-600" },
    { name: "Development", count: "3,100+ experts", icon: Code2, color: "bg-indigo-50 text-indigo-600" },
    { name: "Writing & content", count: "1,800+ experts", icon: PenTool, color: "bg-amber-50 text-amber-600" },
    { name: "Marketing", count: "1,250+ experts", icon: Megaphone, color: "bg-emerald-50 text-emerald-700" },
    { name: "Video & animation", count: "960+ experts", icon: Video, color: "bg-violet-50 text-violet-600" },
];

const talent = [
    { name: "Maya Chen", title: "Brand & product designer", rate: "$85", rating: "5.0", initials: "MC", color: "bg-rose-100 text-rose-700", skills: ["Branding", "Figma", "UI/UX"] },
    { name: "Sam Rivera", title: "Full-stack developer", rate: "$95", rating: "4.9", initials: "SR", color: "bg-blue-100 text-blue-700", skills: ["React", "Node.js", "AI"] },
    { name: "Aisha Patel", title: "Content strategist", rate: "$70", rating: "5.0", initials: "AP", color: "bg-amber-100 text-amber-700", skills: ["SEO", "Strategy", "Writing"] },
];

export default function LandingPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [query, setQuery] = useState("");
    const [audience, setAudience] = useState("clients");

    function search(event) {
        event.preventDefault();
        navigate(`/projects?q=${encodeURIComponent(query)}`);
    }

    return (
        <main className="animate-fadeInUp">
            <section className="relative isolate overflow-hidden bg-slate-950">
                <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_20%,rgba(13,148,136,0.45),transparent_45%),radial-gradient(ellipse_at_80%_70%,rgba(79,70,229,0.38),transparent_42%)]" />
                <div className="absolute -right-24 top-10 -z-10 h-80 w-80 animate-pulse rounded-full bg-teal-400/10 blur-3xl" />
                <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.15fr_0.85fr]">
                    <div className="text-white">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-teal-100">
                            <Sparkles size={14} /> Work, thoughtfully matched
                        </span>
                        <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
                            Find your next great <span className="text-teal-300">collaboration.</span>
                        </h1>
                        <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                            A better way for independent talent and ambitious teams to do meaningful work together.
                        </p>
                        <form onSubmit={search} className="mt-8 flex max-w-2xl rounded-2xl bg-white p-2 shadow-2xl shadow-slate-950/20">
                            <Search size={19} className="ml-3 mt-3.5 shrink-0 text-slate-400" />
                            <input
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                aria-label="Search projects or skills"
                                placeholder='Try "brand designer" or "build an app"'
                                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                            />
                            <button className="shrink-0 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 sm:px-5">
                                Search
                            </button>
                        </form>
                        <div className="mt-6 flex flex-wrap gap-3">
                            {user ? (
                                <Link
                                    to="/dashboard"
                                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-teal-800 transition hover:bg-teal-50"
                                >
                                    Go to dashboard <ArrowRight size={16} />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        to="/register"
                                        className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                                    >
                                        Create account <ArrowRight size={16} />
                                    </Link>
                                    <Link
                                        to="/login"
                                        className="rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                                    >
                                        Sign in
                                    </Link>
                                </>
                            )}
                        </div>
                        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-300">
                            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={14} className="text-teal-300" /> Verified professionals</span>
                            <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-teal-300" /> Secure milestone payments</span>
                        </div>
                    </div>

                    <div className="relative hidden lg:block">
                        <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-teal-500/20 to-indigo-500/20 blur-xl" />
                        <div className="relative rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-xl">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-semibold text-white">A match made for your project</p>
                                    <p className="mt-1 text-xs text-slate-300">AI-assisted talent discovery</p>
                                </div>
                                <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-400/20 text-indigo-200"><Sparkles size={17} /></span>
                            </div>
                            <div className="mt-5 space-y-3">
                                {talent.map((person, index) => (
                                    <div key={person.name} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/30 p-3">
                                        <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold ${person.color}`}>{person.initials}</div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <p className="truncate text-sm font-semibold text-white">{person.name}</p>
                                                {index === 0 && <span className="rounded-full bg-teal-300/15 px-2 py-0.5 text-[10px] font-semibold text-teal-200">Top match</span>}
                                            </div>
                                            <p className="mt-0.5 truncate text-xs text-slate-300">{person.title}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-semibold text-white">{person.rate}<span className="text-xs font-normal text-slate-400">/hr</span></p>
                                            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-amber-300"><Star size={12} className="fill-current" /> {person.rating}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <p className="mt-4 text-center text-xs text-slate-400">Quality people. Clear expectations. Better outcomes.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="border-b border-slate-200 bg-white">
                <div className="mx-auto grid max-w-7xl gap-6 px-5 py-7 sm:grid-cols-3 sm:px-8">
                    {[["10k+", "talented professionals"], ["2.4k+", "projects completed"], ["4.9/5", "average platform rating"]].map(([value, label]) => (
                        <div key={label} className="text-center">
                            <p className="text-2xl font-bold tracking-tight text-slate-900">{value}</p>
                            <p className="mt-1 text-sm text-slate-500">{label}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-sm font-semibold text-teal-700">Find your people</p>
                        <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Explore popular categories</h2>
                    </div>
                    <Link to="/projects" className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800">
                        Explore projects <ArrowRight size={16} />
                    </Link>
                </div>
                <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {categories.map(({ name, count, icon: Icon, color }) => (
                        <Link key={name} to={`/projects?q=${encodeURIComponent(name)}`} className="rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
                            <span className={`grid h-11 w-11 place-items-center rounded-xl ${color}`}><Icon size={20} /></span>
                            <h3 className="mt-4 font-semibold text-slate-900">{name}</h3>
                            <p className="mt-1 text-xs text-slate-500">{count}</p>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="bg-white">
                <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-sm font-semibold text-indigo-600">Simple by design</p>
                            <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">A better way to work</h2>
                        </div>
                        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                            <button onClick={() => setAudience("clients")} className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${audience === "clients" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>For clients</button>
                            <button onClick={() => setAudience("freelancers")} className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${audience === "freelancers" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>For freelancers</button>
                        </div>
                    </div>
                    <div className="mt-8 grid gap-5 md:grid-cols-3">
                        {(audience === "clients"
                            ? [["01", "Share your vision", "Post a project with the scope, budget, and skills you need."], ["02", "Meet your match", "Compare thoughtful proposals from vetted independent talent."], ["03", "Make great work", "Collaborate securely and release payment as milestones are completed."]]
                            : [["01", "Build your profile", "Showcase your experience, skills, and best work in one place."], ["02", "Find meaningful work", "Discover projects that fit your interests and expertise."], ["03", "Grow your business", "Manage proposals, deliver confidently, and build your reputation."]]
                        ).map(([number, title, description]) => (
                            <article key={number} className="rounded-2xl border border-slate-200 p-6">
                                <span className="text-sm font-bold text-teal-700">{number}</span>
                                <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
                                <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-sm font-semibold text-teal-700">Talent worth knowing</p>
                        <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Featured professionals</h2>
                    </div>
                    <Link to="/talent" className="text-sm font-semibold text-teal-700 hover:text-teal-800">Meet more talent <ArrowRight size={15} className="inline" /></Link>
                </div>
                <div className="mt-7 grid gap-5 md:grid-cols-3">
                    {talent.map((person) => (
                        <article key={person.name} className="rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
                            <div className="flex items-center gap-3">
                                <div className={`grid h-12 w-12 place-items-center rounded-full font-bold ${person.color}`}>{person.initials}</div>
                                <div>
                                    <h3 className="font-semibold text-slate-900">{person.name}</h3>
                                    <p className="text-sm text-slate-500">{person.title}</p>
                                </div>
                            </div>
                            <div className="mt-5 flex items-center justify-between text-sm">
                                <span className="inline-flex items-center gap-1 font-medium text-slate-700"><Star size={15} className="fill-amber-400 text-amber-400" /> {person.rating}</span>
                                <span className="font-semibold text-slate-900">{person.rate}<span className="font-normal text-slate-500"> / hr</span></span>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {person.skills.map((skill) => <span key={skill} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{skill}</span>)}
                            </div>
                        </article>
                    ))}
                </div>
            </section>
        </main>
    );
}