import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import api, { errorMessage } from "../api/client.js";
import Icon from "../components/Icon.jsx";
import { btn, card, errorText, label } from "../utils/ui.js";

const DOC_TYPES = ["CNIC", "Certificate", "License", "Other"];

const STATUS_UI = {
  pending: { text: "Under review", tone: "from-gold-soft to-amber-100 text-amber-800 ring-amber-300/60", grad: "from-gold to-amber-500" },
  verified: { text: "Verified", tone: "from-brand-soft to-emerald-100 text-brand-deep ring-emerald-300/60", grad: "from-brand to-emerald-500" },
  rejected: { text: "Rejected", tone: "from-red-100 to-rose-100 text-red-700 ring-red-300/60", grad: "from-red-500 to-rose-500" },
};

export default function ProviderApply() {
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { register, handleSubmit, reset, watch, formState: { isSubmitting } } = useForm({
    defaultValues: { docType: "CNIC" },
  });
  const docType = watch("docType");
  const files = watch("documents");

  const load = () =>
    api.get("/providers/me").then((r) => setProfile(r.data)).catch((e) => setError(errorMessage(e)));

  useEffect(() => { load(); }, []);

  const onSubmit = async (v) => {
    setError("");
    setMessage("");
    const form = new FormData();
    form.append("docType", v.docType);
    Array.from(v.documents || []).forEach((file) => form.append("documents", file));
    try {
      await api.post("/providers/apply", form);
      setMessage("Documents submitted. An admin will review them.");
      reset({ docType: "CNIC" });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const status = profile ? STATUS_UI[profile.verificationStatus] : null;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-4xl font-extrabold">Verification</h1>
        <p className="mt-2 text-slate-600">Verified providers get a badge that customers can see.</p>
      </div>

      {profile && (
        <section className={`animate-rise card overflow-hidden p-0`}>
          <div className={`flex items-center justify-between gap-4 bg-gradient-to-r p-6 text-white ${status.grad}`}>
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/25 backdrop-blur">
                <Icon name="shieldCheck" className="h-7 w-7" />
              </span>
              <div>
                <p className="text-sm text-white/85">Service</p>
                <p className="font-display text-xl font-bold">{profile.category}</p>
              </div>
            </div>
            <span className={`rounded-full bg-white/90 px-3 py-1 text-sm font-semibold ring-1 ${status.tone.split(" ").filter((c) => c.startsWith("text-")).join(" ")}`}>
              {status.text}
            </span>
          </div>
          <div className="p-6">
            {profile.rejectionReason && (
              <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">Reason: {profile.rejectionReason}</p>
            )}
            <p className="text-sm text-slate-500">{profile.documents.length} document(s) uploaded</p>
          </div>
        </section>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className={`${card} animate-rise space-y-6`} style={{ animationDelay: "120ms" }}>
        <h2 className="text-xl font-bold">Upload documents</h2>
        {error && <p className={errorText}>{error}</p>}
        {message && (
          <p className="rounded-xl bg-gradient-to-r from-brand-soft to-emerald-50 px-3.5 py-2.5 text-sm font-medium text-brand-deep ring-1 ring-brand/20">
            {message}
          </p>
        )}

        <div>
          <p className={label}>Document type</p>
          <div className="flex flex-wrap gap-2">
            {DOC_TYPES.map((t) => (
              <label
                key={t}
                className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition duration-300 hover:-translate-y-0.5 ${
                  docType === t
                    ? "border-transparent bg-gradient-to-r from-brand to-brand-deep text-white shadow-glow"
                    : "border-slate-300 bg-white hover:border-brand"
                }`}
              >
                <input type="radio" value={t} className="sr-only" {...register("docType")} />
                {t}
              </label>
            ))}
          </div>
        </div>

        <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand/40 bg-gradient-to-br from-paper to-brand-soft/40 px-6 py-10 text-center transition duration-300 hover:border-brand hover:bg-brand-soft/60">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand to-emerald-500 text-white shadow-glow transition duration-300 group-hover:-translate-y-1">
            <Icon name="upload" className="h-7 w-7" />
          </span>
          <span className="mt-4 font-semibold">
            {files && files.length ? `${files.length} file(s) selected` : "Choose a file or drop it here"}
          </span>
          <span className="mt-1 text-xs text-slate-500">PDF, JPG or PNG, up to 4MB each</span>
          <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="sr-only" {...register("documents", { required: true })} />
        </label>

        <button className={`${btn} w-full py-3`} disabled={isSubmitting}>
          {isSubmitting ? "Uploading..." : "Submit documents"}
        </button>
      </form>
    </div>
  );
}
