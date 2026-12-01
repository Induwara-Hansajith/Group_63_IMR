// FILE: client/src/features/skills-services/ServicePackagesPage.jsx
import { useEffect, useMemo, useState } from "react";
import { Clock3, Plus, Search, Sparkles, Star, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { createServicePackage, getServicePackages } from "./skillsServices.api";

const categories = ["All services", "Design", "Development", "Writing", "Marketing"];

const starterServices = [
    { id: "service-1", title: "I will design a polished landing page in Figma", category: "Design", price: 450, currency: "USD", deliveryDays: 5, rating: 4.9, reviews: 38, seller: "Maya Chen", initials: "MC", color: "bg-rose-100 text-rose-700", tags: ["Figma", "UI/UX", "Landing page"] },
    { id: "service-2", title: "I will build your responsive Webflow website", category: "Development", price: 800, currency: "USD", deliveryDays: 7, rating: 5.0, reviews: 24, seller: "Alex Morgan", initials: "AM", color: "bg-teal-100 text-teal-700", tags: ["Webflow", "Responsive", "CMS"] },
    { id: "service-3", title: "I will craft SEO content that earns attention", category: "Writing", price: 180, currency: "USD", deliveryDays: 3, rating: 4.8, reviews: 51, seller: "Aisha Patel", initials: "AP", color: "bg-amber-100 text-amber-700", tags: ["SEO", "Copywriting", "Content"] },
    { id: "service-4", title: "I will develop a custom React dashboard", category: "Development", price: 1200, currency: "USD", deliveryDays: 10, rating: 4.9, reviews: 19, seller: "Sam Rivera", initials: "SR", color: "bg-blue-100 text-blue-700", tags: ["React", "Dashboard", "Frontend"] },
];

export default function ServicePackagesPage() {
    const { user } = useAuth();
    const [services, setServices] = useState(starterServices);
    const [category, setCategory] = useState("All services");
    const [query, setQuery] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState("");

    useEffect(() => {
        let active = true;
        getServicePackages()
            .then((data) => {
                if (active && Array.isArray(data) && data.length) setServices(data);
            })
            .catch(() => {
                if (active) setServices(starterServices);
            });
        return () => { active = false; };
    }, []);

    const filtered = useMemo(() => services.filter((service) => {
        const categoryMatch = category === "All services" || service.category?.toLowerCase() === category.toLowerCase();
        const text = `${service.title} ${service.seller} ${(service.tags || []).join(" ")}`.toLowerCase();
        return categoryMatch && text.includes(query.toLowerCase());
    }), [services, category, query]);

    async function handleCreate(event) {
        event.preventDefault();
        setBusy(true);
        setNotice("");
        const form = new FormData(event.currentTarget);
        const title = form.get("title").toString();
        const payload = {
            title,
            category: form.get("category"),
            description: form.get("description"),
            price: Number(form.get("price")),
            currency: form.get("currency"),
            deliveryDays: Number(form.get("deliveryDays")),
            seller: user?.displayName || "You",
            initials: (user?.displayName || "You").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
            rating: 0,
            reviews: 0,
            tags: [],
        };

        try {
            const saved = await createServicePackage(payload);
            setServices((current) => [{ ...payload, ...saved, id: saved.id || `service-${Date.now()}` }, ...current]);
            setModalOpen(false);
            setNotice("Your service package has been created.");
        } catch (error) {
            setNotice(error.message || "Could not create service package.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="animate-fadeInUp mx-auto max-w-7xl">
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-800 via-indigo-700 to-teal-700 p-7 text-white sm:p-10">
                <div className="absolute -right-12 -top-24 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
                <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                    <div>
                        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-100"><Sparkles size={14} /> Ready-to-book services</span>
                        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Get great work, faster.</h1>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">Browse thoughtfully packaged services from independent experts.</p>
                    </div>
                    {user?.role === "freelancer" && <button onClick={() => setModalOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-indigo-800 transition hover:bg-indigo-50"><Plus size={17} /> Create service package</button>}
                </div>
            </section>

            {notice && <p role="status" className="mt-5 rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-800">{notice}</p>}

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <label className="relative block w-full max-w-md">
                    <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search services" className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" />
                </label>
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${category === item ? "bg-teal-700 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{item}</button>)}
                </div>
            </div>

            <section className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((service) => (
                    <article key={service.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
                        <div className="grid h-40 place-items-center bg-gradient-to-br from-slate-100 via-teal-50 to-indigo-100">
                            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white/80 text-teal-700 shadow-sm"><Sparkles size={25} /></span>
                        </div>
                        <div className="p-5">
                            <div className="flex items-center gap-2">
                                <span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${service.color || "bg-teal-100 text-teal-700"}`}>{service.initials || "WW"}</span>
                                <span className="text-sm font-medium text-slate-600">{service.seller || "Workwise talent"}</span>
                                <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-slate-600"><Star size={13} className="fill-amber-400 text-amber-400" /> {Number(service.rating || 0).toFixed(1)} <span className="font-normal text-slate-400">({service.reviews || 0})</span></span>
                            </div>
                            <h2 className="mt-4 min-h-12 font-semibold leading-6 text-slate-900">{service.title}</h2>
                            <div className="mt-3 flex flex-wrap gap-1.5">{(service.tags || []).map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{tag}</span>)}</div>
                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500"><Clock3 size={14} /> {service.deliveryDays} day delivery</span>
                                <span className="text-xs font-medium text-slate-500">Starting at <strong className="ml-1 text-base text-slate-900">{service.currency === "LKR" ? "LKR " : service.currency === "EUR" ? "€" : "$"}{service.price}</strong></span>
                            </div>
                        </div>
                    </article>
                ))}
                {filtered.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 sm:col-span-2 lg:col-span-3">No packages match your search. Try another category or search term.</div>}
            </section>

            {modalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
                    <section role="dialog" aria-modal="true" aria-labelledby="service-modal-title" className="animate-fadeInUp max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 id="service-modal-title" className="text-lg font-bold text-slate-900">Create a service package</h2>
                                <p className="mt-1 text-sm text-slate-500">Describe a clear, fixed-price offer.</p>
                            </div>
                            <button onClick={() => setModalOpen(false)} aria-label="Close modal" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
                        </div>
                        <form onSubmit={handleCreate} className="mt-5 space-y-4">
                            <label className="block"><span className="mb-1.5 block text-sm font-medium text-slate-700">Package title</span><input name="title" required minLength={8} placeholder="I will design a polished landing page" className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500" /></label>
                            <label className="block"><span className="mb-1.5 block text-sm font-medium text-slate-700">Description</span><textarea name="description" required minLength={20} rows={3} placeholder="What will the client receive?" className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-teal-500" /></label>
                            <div className="grid grid-cols-2 gap-3">
                                <label className="block"><span className="mb-1.5 block text-sm font-medium text-slate-700">Category</span><select name="category" className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option>Design</option><option>Development</option><option>Writing</option><option>Marketing</option></select></label>
                                <label className="block"><span className="mb-1.5 block text-sm font-medium text-slate-700">Price</span><input name="price" type="number" min="1" required className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-teal-500" /></label>
                                <label className="block"><span className="mb-1.5 block text-sm font-medium text-slate-700">Currency</span><select name="currency" className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option>USD</option><option>LKR</option><option>EUR</option></select></label>
                                <label className="block"><span className="mb-1.5 block text-sm font-medium text-slate-700">Delivery days</span><input name="deliveryDays" type="number" min="1" max="365" required defaultValue="5" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-teal-500" /></label>
                            </div>
                            <button type="submit" disabled={busy} className="w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60">{busy ? "Creating…" : "Create package"}</button>
                        </form>
                    </section>
                </div>
            )}
        </main>
    );
}