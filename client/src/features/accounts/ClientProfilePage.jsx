// FILE: client/src/features/accounts/ClientProfilePage.jsx
import { useEffect, useState } from "react";
import { Building2, Check, ExternalLink, MapPin, Pencil, Save, Star } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getClientProfile, getMyProfile, updateMyProfile } from "./accounts.api";

const fallbackProfile = {
    displayName: "Jordan Lee",
    companyName: "Northstar Studio",
    bio: "We partner with independent experts to build thoughtful digital products and create lasting relationships.",
    location: "New York, United States",
    website: "https://example.com",
    completedProjects: 12,
    averageRating: 4.8,
};

export default function ClientProfilePage({ userId }) {
    const { user } = useAuth();
    const isOwnProfile = !userId || userId === user?.userId;
    const [profile, setProfile] = useState(fallbackProfile);
    const [edit, setEdit] = useState(false);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState("");

    useEffect(() => {
        let active = true;
        const load = isOwnProfile ? getMyProfile() : getClientProfile(userId);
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
        try {
            const result = await updateMyProfile(profile);
            setProfile((current) => ({ ...current, ...result }));
            setEdit(false);
            setNotice("Your profile has been saved.");
        } catch (error) {
            setNotice(error.message || "Could not save profile.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="animate-fadeInUp mx-auto max-w-5xl">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="h-36 bg-gradient-to-r from-indigo-700 via-indigo-600 to-teal-600 sm:h-48" />
                <div className="px-5 pb-7 sm:px-8">
                    <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
                        <div className="grid h-24 w-24 place-items-center rounded-3xl border-4 border-white bg-indigo-100 text-indigo-700 shadow-sm sm:h-28 sm:w-28"><Building2 size={36} /></div>
                        {isOwnProfile && (
                            <button onClick={() => setEdit((value) => !value)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                                <Pencil size={16} /> {edit ? "Cancel editing" : "Edit profile"}
                            </button>
                        )}
                    </div>

                    {notice && <p role="status" className="mt-4 rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-800">{notice}</p>}

                    <form onSubmit={save} className="mt-5 grid gap-8 lg:grid-cols-[1fr_280px]">
                        <section className="space-y-4">
                            {edit ? (
                                <>
                                    <Field label="Your name" name="displayName" value={profile.displayName} onChange={setField} />
                                    <Field label="Company or organization" name="companyName" value={profile.companyName} onChange={setField} />
                                    <label className="block">
                                        <span className="mb-1.5 block text-sm font-medium text-slate-700">About your company</span>
                                        <textarea name="bio" value={profile.bio} onChange={setField} rows={5} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" />
                                    </label>
                                    <Field label="Location" name="location" value={profile.location} onChange={setField} />
                                    <Field label="Website" name="website" type="url" value={profile.website} onChange={setField} />
                                    <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60">
                                        <Save size={16} /> {busy ? "Saving…" : "Save profile"}
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{profile.displayName}</h1>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700"><Check size={13} /> Verified client</span>
                                    </div>
                                    <p className="text-base font-medium text-slate-700">{profile.companyName}</p>
                                    <p className="inline-flex items-center gap-1.5 text-sm text-slate-500"><MapPin size={15} /> {profile.location}</p>
                                    <p className="max-w-2xl whitespace-pre-line text-sm leading-7 text-slate-600">{profile.bio}</p>
                                    {profile.website && <a href={profile.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-800">Visit website <ExternalLink size={15} /></a>}
                                </>
                            )}
                        </section>

                        <aside className="space-y-3">
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                                <p className="text-sm font-medium text-slate-600">Client since</p>
                                <p className="mt-2 text-xl font-bold text-slate-900">2022</p>
                                <p className="mt-1 text-sm text-slate-500">Building great partnerships</p>
                            </div>
                            <div className="rounded-2xl border border-slate-200 bg-white p-5">
                                <p className="flex items-center gap-2 text-sm text-slate-600"><Star size={17} className="fill-amber-400 text-amber-400" /><strong className="text-slate-900">{Number(profile.averageRating || 0).toFixed(1)}</strong> client rating</p>
                                <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><Building2 size={17} className="text-indigo-700" /><strong className="text-slate-900">{profile.completedProjects}</strong> projects completed</p>
                            </div>
                        </aside>
                    </form>
                </div>
            </div>
        </main>
    );
}

function Field({ label, name, value, onChange, type = "text" }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
            <input name={name} type={type} value={value ?? ""} onChange={onChange} className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" />
        </label>
    );
}