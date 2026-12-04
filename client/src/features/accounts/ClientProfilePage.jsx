// FILE: client/src/features/accounts/ClientProfilePage.jsx
import { useEffect, useState } from "react";
import { Building2, Check, ExternalLink, MapPin, Pencil, Phone, Save, Star } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getClientProfile, getMyProfile, updateMyProfile } from "./accounts.api";

const fallbackProfile = {
  contactName: "Alex Client",
  displayName: "Alex Client",
  organizationName: "Nova AI Labs",
  phone: "+94 77 100 0001",
  websiteURL: "https://example.com",
  billingAddress: "100 Innovation Way, Colombo 03",
  completedProjects: 1,
  averageRating: 5.0,
};

export default function ClientProfilePage({ userId }) {
  const { user, updateUser } = useAuth();
  const isOwnProfile = !userId || String(userId) === String(user?.userId);
  const [profile, setProfile] = useState(fallbackProfile);
  const [edit, setEdit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = isOwnProfile ? getMyProfile() : getClientProfile(userId);
    load
      .then((data) => {
        if (active && data) {
          setProfile({
            ...fallbackProfile,
            ...data,
            contactName: data.contactName ?? data.displayName ?? "",
            organizationName: data.organizationName ?? data.companyName ?? "",
            websiteURL: data.websiteURL ?? data.website ?? "",
          });
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load client profile.");
      });
    return () => {
      active = false;
    };
  }, [isOwnProfile, userId]);

  function setField(event) {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    setError("");
    const payload = {
      contactName: profile.contactName,
      organizationName: profile.organizationName || null,
      phone: profile.phone || null,
      websiteURL: profile.websiteURL || null,
      billingAddress: profile.billingAddress || null,
    };

    try {
      const result = await updateMyProfile(payload);
      setProfile((current) => ({
        ...current,
        ...result,
        contactName: result.contactName ?? result.displayName ?? payload.contactName,
        organizationName: result.organizationName ?? result.companyName ?? payload.organizationName ?? "",
        websiteURL: result.websiteURL ?? result.website ?? payload.websiteURL ?? "",
      }));
      if (isOwnProfile) {
        updateUser({ displayName: result.contactName ?? result.displayName ?? payload.contactName });
      }
      setEdit(false);
      setNotice("Your profile has been saved.");
    } catch (err) {
      setError(err.message || "Could not save profile.");
    } finally {
      setBusy(false);
    }
  }

  const memberSince = profile.createdAt ? new Date(profile.createdAt).getFullYear() : "Current";

  return (
    <main className="animate-fadeInUp mx-auto max-w-5xl">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="h-36 bg-gradient-to-r from-indigo-700 via-indigo-600 to-teal-600 sm:h-48" />
        <div className="px-5 pb-7 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="grid h-24 w-24 place-items-center rounded-3xl border-4 border-white bg-indigo-100 text-indigo-700 shadow-sm sm:h-28 sm:w-28">
              <Building2 size={36} />
            </div>
            {isOwnProfile && (
              <button
                type="button"
                onClick={() => setEdit((value) => !value)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Pencil size={16} /> {edit ? "Cancel editing" : "Edit profile"}
              </button>
            )}
          </div>

          {notice && <p role="status" className="mt-4 rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-800">{notice}</p>}
          {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

          <form onSubmit={save} className="mt-5 grid gap-8 lg:grid-cols-[1fr_280px]">
            <section className="space-y-4">
              {edit ? (
                <>
                  <Field label="Contact name" name="contactName" required value={profile.contactName} onChange={setField} />
                  <Field label="Organization name" name="organizationName" value={profile.organizationName} onChange={setField} />
                  <Field label="Phone" name="phone" value={profile.phone} onChange={setField} />
                  <Field label="Website URL" name="websiteURL" type="url" value={profile.websiteURL} onChange={setField} />
                  <Field label="Billing address" name="billingAddress" value={profile.billingAddress} onChange={setField} />
                  <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60">
                    <Save size={16} /> {busy ? "Saving..." : "Save profile"}
                  </button>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">{profile.contactName || profile.displayName}</h1>
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                      <Check size={13} /> Client
                    </span>
                  </div>
                  {profile.organizationName && <p className="text-base font-medium text-slate-700">{profile.organizationName}</p>}
                  {profile.email && <p className="text-sm text-slate-500">{profile.email}</p>}
                  {isOwnProfile && profile.phone && <p className="inline-flex items-center gap-1.5 text-sm text-slate-600"><Phone size={15} /> {profile.phone}</p>}
                  {isOwnProfile && profile.billingAddress && <p className="flex items-center gap-1.5 text-sm text-slate-600"><MapPin size={15} /> {profile.billingAddress}</p>}
                  {profile.websiteURL && (
                    <div>
                      <a href={profile.websiteURL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-800">
                        Visit website <ExternalLink size={15} />
                      </a>
                    </div>
                  )}
                </>
              )}
            </section>

            <aside className="space-y-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-600">Client since</p>
                <p className="mt-2 text-xl font-bold text-slate-900">{memberSince}</p>
                <p className="mt-1 text-sm text-slate-500">Verified platform organization</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <Star size={17} className="fill-amber-400 text-amber-400" />
                  <strong className="text-slate-900">{Number(profile.averageRating || 0).toFixed(1)}</strong> client rating
                </p>
                <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                  <Building2 size={17} className="text-indigo-700" />
                  <strong className="text-slate-900">{profile.completedProjects ?? 0}</strong> projects completed
                </p>
              </div>
            </aside>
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