import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import api, { errorMessage } from "../api/client.js";
import Icon from "../components/Icon.jsx";
import ServiceBadge from "../components/ServiceBadge.jsx";
import { SERVICES, AREAS } from "../utils/services.js";
import { btn, card, errorText, input, label } from "../utils/ui.js";

export default function CreateBooking() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: { category: "Home Services", area: "DHA" },
  });
  const category = watch("category");
  const [error, setError] = useState("");

  const onSubmit = async (v) => {
    setError("");
    try {
      const parsedDate = v.scheduledAt ? new Date(v.scheduledAt) : null;
      const validIso =
        parsedDate && !Number.isNaN(parsedDate.getTime())
          ? parsedDate.toISOString()
          : undefined;

      const { data } = await api.post("/bookings", {
        category: v.category,
        area: v.area,
        address: v.address ? v.address.trim() : undefined,
        scheduledAt: validIso,
        amount: Number(v.amount),
      });
      navigate(`/bookings/${data._id}`);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-4xl font-extrabold">Book a service</h1>
        <p className="mt-2 text-slate-600">Choose a service, then add the details.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <section className={card}>
          <p className={label}>Service</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {SERVICES.map((s) => (
              <label
                key={s.key}
                className={`group card-lift flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 transition duration-300 ${
                  category === s.key
                    ? "border-brand bg-gradient-to-br from-brand-soft to-white shadow-glow"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  value={s.key}
                  className="sr-only"
                  {...register("category", { required: true })}
                />
                <ServiceBadge category={s.key} />
                <span className="font-semibold">{s.label}</span>
                {category === s.key && (
                  <Icon name="check" className="ml-auto h-5 w-5 text-brand animate-rise" />
                )}
              </label>
            ))}
          </div>
        </section>

        <section className={`${card} grid gap-4 sm:grid-cols-2`}>
          {error && <p className={`${errorText} sm:col-span-2`}>{error}</p>}
          <div>
            <label className={label}>Area</label>
            <select className={input} {...register("area", { required: true })}>
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>Date and time</label>
            <input className={input} type="datetime-local" {...register("scheduledAt")} />
          </div>
          <div className="sm:col-span-2">
            <label className={label}>Address</label>
            <input
              className={input}
              placeholder="House, street, block"
              {...register("address")}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={label}>Amount (Rs)</label>
            <input
              className={input}
              type="number"
              min="0"
              placeholder="e.g. 1500"
              {...register("amount", { required: true, min: 0 })}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {[500, 1000, 1500, 2500].map((v) => (
                <button
                  type="button"
                  key={v}
                  className="chip"
                  onClick={() => setValue("amount", v)}
                >
                  Rs {v}
                </button>
              ))}
            </div>
          </div>
        </section>

        <button type="submit" className={`${btn} w-full py-3.5 text-base`} disabled={isSubmitting}>
          {isSubmitting ? "Booking..." : "Confirm booking"}
        </button>
      </form>
    </div>
  );
}