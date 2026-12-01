// FILE: client/src/features/accounts/FreelancerProfilePage.jsx
import { useEffect, useState } from "react";
import { BriefcaseBusiness, Check, ExternalLink, MapPin, Pencil, Save, Star } from "lucide-react";
import { getFreelancerProfile, getMyProfile, updateMyProfile } from "./accounts.api";
import { useAuth } from "../../context/AuthContext";

const fallbackProfile = {
    displayName: "Alex Morgan",
    headline: "Product designer & no-code developer",
    bio: "I help ambitious teams turn complex ideas into polished digital experiences.",
    location: "Colombo, Sri Lanka",
    hourlyRate: 65,
    experienceYears: 7,
    portfolioUrl: "https://example.com/portfolio",
    availability: "available",
    skills: ["Product Design", "Figma", "Webflow", "UX Research"],
    averageRating: 4.9,
    completedProjects: 28,
};

export default function FreelancerProfilePage({ userId }) {
    const { user } = useAuth();
    const isOwnProfile = !userId || userId === user?.userId;
    const [profile, setProfile] = useState(fallbackProfile);
    const [edit, setEdit] = useState(false);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState("");

    useEffect(() => {
        let active = true;
        const load = isOwnProfile ? getMyProfile() : getFreelancerProfile(userId);
        load.then((data) => {
            if (active && data) setProfile({ ...fallbackProfile, ...data });
        }).catch(() => {
            if (active) setProfile(fallbackProfile);
        });
        return () => { active = false; };
    }, [isOwnProfile, userId]);

    function setField(event) {
        const { name, value } = event.target;
        setProfile((current) => ({ ...current, [name]: value }));
    }

    async function save(event) {
        event.preventDefault();
        setBusy(true);
        setNotice("");
        const payload = {
            ...profile,
            hourlyRate: Number(profile.hourlyRate),
            experienceYears: Number(profile.experienceYears),
        };
        try {
            const result = await updateMyProfile(payload);
            setProfile((current) => ({ ...current, ...result }));
            setEdit(false);
            setNotice("Your profile has been saved.");
        } catch (error) {
            setNotice(error.message || "Could not save profile.");
        } finally {
            setBusy(false);
        }
    }

    const skills = Array.isArray(profile.skills) ? profile.skills : [];

    return (
        <main className="animate-fadeInUp mx-auto max-w-5xl">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="h-36 bg-gradient-to-r from-teal-700 via-teal-600 to-indigo-700 sm:h-48" />
                <div className="px-5 pb-7 sm:px-8">
                    <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
                        <div className="grid h-24 w-24 place-items-center rounded-3xl border-4 border-white bg-teal-100 text-3xl font-bold text-teal-800 shadow-sm sm:h-28 sm:w-28">
                            {profile.displayName?.split(" ").map((part) => part[0]).join("").slice(0, 2)}
                        </div>
                        {isOwnProfile && (
                            <button onClick={() => setEdit((value) => !value)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                                <Pencil size={16} /> {edit ? "Cancel editing" : "Edit profile"}
                            </button>
                        )}
                    </div>

                    {notice && <p role="status" className="mt-4 rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-800">{notice}</p>}

                    <form onSubmit={save} className="mt-5">
                        <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
                            <section>
                                {edit ? (
                                    <div className="space-y-4">
                                        <Field label="Display name" name="displayName" value={profile.displayName} onChange={setField} />
                                        <Field label="Professional headline" name="headline" value={profile.headline} onChange={setField} />
                                        <label className="block">
                                            <span className="mb-1.5 block text-sm font-medium text-slate-700">About</span>
                                            <textarea name="bio" value={profile.bio} onChange={setField} rows={4} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" />
                                        </label>
                                        <Field label="Location" name="location" value={profile.location} onChange={setField} />
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <Field label="Hourly rate (USD)" name="hourlyRate" type="number" min="0" value={profile.hourlyRate} onChange={setField} />
                                            <Field label="Years of experience" name="experienceYears" type="number" min="0" value={profile.experienceYears} onChange={setField} />
                                        </div>
                                        <Field label="Portfolio URL" name="portfolioUrl" type="url" value={profile.portfolioUrl} onChange={setField} />
                                        <label className="block">
                                            <span className="mb-1.5 block text-sm font-medium text-slate-700">Availability</span>
                                            <select name="availability" value={profile.availability} onChange={setField} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-teal-500">
                                                <option value="available">Available</option>
                                                <option value="busy">Busy</option>
                                                <option value="unavailable">Unavailable</option>
                                            </select>
                                        </label>
                                        <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60">
                                            <Save size={16} /> {busy ? "Saving…" : "Save profile"}
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{profile.displayName}</h1>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700"><Check size={13} /> Verified freelancer</span>
                                        </div>
                                        <p className="mt-1 text-base text-slate-600">{profile.headline}</p>
                                        <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-slate-500"><MapPin size={15} /> {profile.location}</p>
                                        <p className="mt-5 max-w-2xl whitespace-pre-line text-sm leading-7 text-slate-600">{profile.bio}</p>
                                        <div className="mt-7">
                                            <h2 className="text-sm font-semibold text-slate-900">Verified skills</h2>
                                            <div className="mt-3 flex flex-wrap gap-2">{skills.map((skill) => <span key={skill} className="rounded-full border border-teal-100 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800">{skill}</span>)}</div>
                                        </div>
                                        {profile.portfolioUrl && <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-800">View portfolio <ExternalLink size={15} /></a>}
                                    </>
                                )}
                            </section>

                            <aside className="space-y-3">
                                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium text-slate-600">Availability</p>
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${profile.availability === "available" ? "bg-emerald-100 text-emerald-700" : profile.availability === "busy" ? "bg-amber-100 text-amber-700" : "bg-slate-200 text-slate-600"}`}>{profile.availability}</span>
                                    </div>
                                    <p className="mt-4 text-2xl font-bold text-slate-900">${profile.hourlyRate}<span className="text-sm font-normal text-slate-500"> / hr</span></p>
                                    <p className="mt-1 text-sm text-slate-500">{profile.experienceYears} years experience</p>
                                </div>
                                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                                    <p className="flex items-center gap-2 text-sm text-slate-600"><Star size={17} className="fill-amber-400 text-amber-400" /><strong className="text-slate-900">{Number(profile.averageRating || 0).toFixed(1)}</strong> average rating</p>
                                    <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><BriefcaseBusiness size={17} className="text-teal-700" /><strong className="text-slate-900">{profile.completedProjects}</strong> projects completed</p>
                                </div>
                            </aside>
                        </div>
                    </form>
                </div>
            </div>
        </main>
    );
}

function Field({ label, name, value, onChange, type = "text", ...props }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
            <input name={name} type={type} value={value ?? ""} onChange={onChange} {...props} className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" />
        </label>
    );
}