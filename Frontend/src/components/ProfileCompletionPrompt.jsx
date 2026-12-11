import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  CalendarDays,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { setUser } from "../feature/userSlice";
import { updateCustomerProfile } from "../services/UserServices";
import {
  isCustomerProfileComplete,
  PROFILE_COMPLETION_OPEN_EVENT,
  shouldPromptForProfileCompletion,
} from "../utils/profileCompletion";

const profileSkipKey = (userId) =>
  `aureve-profile-completion-skipped-${userId}`;

const getFormValues = (user) => ({
  name: user?.name || "",
  email: user?.email || "",
  gender: user?.gender || "",
  dateOfBirth: user?.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : "",
  alternatePhone: user?.alternatePhone || "",
  address: {
    address: user?.address?.address || "",
    city: user?.address?.city || "",
    state: user?.address?.state || "",
    pincode: user?.address?.pincode || "",
  },
});

const validateForm = (form, primaryPhone) => {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = "Enter your full name.";
  else if (form.name.trim().length > 80)
    errors.name = "Keep your name under 80 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    errors.email = "Enter a valid email address.";
  if (form.dateOfBirth) {
    const birthDate = new Date(`${form.dateOfBirth}T00:00:00.000Z`);
    const todayInIndia = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
    }).format(new Date());
    if (
      Number.isNaN(birthDate.valueOf()) ||
      birthDate.toISOString().slice(0, 10) !== form.dateOfBirth ||
      form.dateOfBirth > todayInIndia
    ) {
      errors.dateOfBirth = "Enter a valid date that is not in the future.";
    }
  }
  if (form.alternatePhone && !/^[6-9]\d{9}$/.test(form.alternatePhone)) {
    errors.alternatePhone = "Enter a valid 10-digit mobile number.";
  } else if (form.alternatePhone && form.alternatePhone === primaryPhone) {
    errors.alternatePhone = "Use a number different from your verified mobile.";
  }
  if (form.address.pincode && !/^\d{6}$/.test(form.address.pincode)) {
    errors.pincode = "Enter a valid 6-digit postal code.";
  }
  return errors;
};

const inputClass =
  "w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10";
const labelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-neutral-600";

function ProfileCompletionPrompt() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user?.user);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(() => getFormValues(user));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const shouldPrompt = shouldPromptForProfileCompletion(
      user,
      Boolean(localStorage.getItem("token")),
      Boolean(user?._id && sessionStorage.getItem(profileSkipKey(user._id))),
    );
    if (!shouldPrompt) {
      setIsOpen(false);
      return;
    }

    setForm(getFormValues(user));
    setIsOpen(true);
  }, [user]);

  useEffect(() => {
    const handleOpenRequest = () => {
      if (!user || user.role !== "customer" || !localStorage.getItem("token")) {
        toast.error("Please sign in to update your profile.");
        return;
      }
      setForm(getFormValues(user));
      setErrors({});
      setIsOpen(true);
    };

    window.addEventListener(PROFILE_COMPLETION_OPEN_EVENT, handleOpenRequest);
    return () =>
      window.removeEventListener(
        PROFILE_COMPLETION_OPEN_EVENT,
        handleOpenRequest,
      );
  }, [user]);

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const updateAddress = (field) => (event) => {
    setForm((current) => ({
      ...current,
      address: { ...current.address, [field]: event.target.value },
    }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSkip = () => {
    if (user?._id) sessionStorage.setItem(profileSkipKey(user._id), "1");
    setIsOpen(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user || loading) return;

    const validationErrors = validateForm(form, user.phone);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) {
      toast.error("Please check the highlighted profile details.");
      return;
    }

    try {
      setLoading(true);
      const response = await updateCustomerProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        gender: form.gender,
        dateOfBirth: form.dateOfBirth,
        alternatePhone: form.alternatePhone,
        address: Object.fromEntries(
          Object.entries(form.address).map(([key, value]) => [
            key,
            value.trim(),
          ]),
        ),
      });

      if (!response?.success || !response?.user) {
        throw new Error(
          response?.message || "Your profile could not be updated.",
        );
      }

      dispatch(setUser(response.user));
      sessionStorage.removeItem(profileSkipKey(user._id));
      setIsOpen(false);
      toast.success(response.message || "Your profile is complete.");
    } catch (error) {
      const message =
        error?.message ||
        "Your profile could not be updated. Please try again.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-neutral-950/60 px-3 py-5 backdrop-blur-sm sm:px-6"
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-completion-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/60 bg-[#FAF7F2] shadow-2xl"
      >
        <div className="relative overflow-hidden bg-gradient-to-br from-neutral-950 via-neutral-900 to-amber-950 px-6 py-7 text-white sm:px-9 sm:py-8">
          <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-amber-500/15 blur-3xl" />
          <div className="relative flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-300/25 bg-amber-400/10 text-amber-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-300">
                <span className="h-px w-5 bg-amber-300/70" /> Your AUREVE
                account
              </p>
              <h2
                id="profile-completion-title"
                className="font-display text-2xl font-medium tracking-wide sm:text-3xl"
              >
                Make it personal.
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-neutral-300">
                Add a few details for a more thoughtful shopping experience.
                This is optional and you can finish it later from My Account.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 px-5 py-6 sm:px-9 sm:py-8"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="profile-name">
                Full name
              </label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-neutral-400" />
                <input
                  id="profile-name"
                  autoComplete="name"
                  maxLength={80}
                  value={form.name}
                  onChange={updateField("name")}
                  className={`${inputClass} pl-10`}
                  placeholder="Your full name"
                  aria-invalid={Boolean(errors.name)}
                />
              </div>
              {errors.name && (
                <p className="mt-1.5 text-xs text-red-600">{errors.name}</p>
              )}
            </div>
            <div>
              <label className={labelClass} htmlFor="profile-email">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-neutral-400" />
                <input
                  id="profile-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={form.email}
                  onChange={updateField("email")}
                  className={`${inputClass} pl-10`}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="profile-gender">
                Gender{" "}
                <span className="normal-case tracking-normal text-neutral-400">
                  · optional
                </span>
              </label>
              <select
                id="profile-gender"
                value={form.gender}
                onChange={updateField("gender")}
                className={inputClass}
              >
                <option value="">Choose an option</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="profile-dob">
                Date of birth{" "}
                <span className="normal-case tracking-normal text-neutral-400">
                  · optional
                </span>
              </label>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-neutral-400" />
                <input
                  id="profile-dob"
                  type="date"
                  max={today}
                  value={form.dateOfBirth}
                  onChange={updateField("dateOfBirth")}
                  className={`${inputClass} pl-10`}
                  aria-invalid={Boolean(errors.dateOfBirth)}
                />
              </div>
              {errors.dateOfBirth && (
                <p className="mt-1.5 text-xs text-red-600">
                  {errors.dateOfBirth}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="profile-phone">
                Verified mobile
              </label>
              <div className="relative">
                <ShieldCheck className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-emerald-600" />
                <input
                  id="profile-phone"
                  value={user?.phone || ""}
                  readOnly
                  className={`${inputClass} cursor-not-allowed bg-neutral-100 pl-10 text-neutral-500`}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-neutral-500">
                Your verified number cannot be changed here.
              </p>
            </div>
            <div>
              <label className={labelClass} htmlFor="profile-alt-phone">
                Alternate mobile{" "}
                <span className="normal-case tracking-normal text-neutral-400">
                  · optional
                </span>
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-neutral-400" />
                <input
                  id="profile-alt-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  value={form.alternatePhone}
                  onChange={(event) => {
                    const value = event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 10);
                    setForm((current) => ({
                      ...current,
                      alternatePhone: value,
                    }));
                    setErrors((current) => ({
                      ...current,
                      alternatePhone: undefined,
                    }));
                  }}
                  className={`${inputClass} pl-10`}
                  placeholder="10-digit number"
                  aria-invalid={Boolean(errors.alternatePhone)}
                />
              </div>
              {errors.alternatePhone && (
                <p className="mt-1.5 text-xs text-red-600">
                  {errors.alternatePhone}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white/70 p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-800">
              <MapPin className="h-4 w-4 text-amber-600" /> Address{" "}
              <span className="text-xs font-normal text-neutral-400">
                · optional
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="profile-address">
                  Street address
                </label>
                <input
                  id="profile-address"
                  autoComplete="street-address"
                  maxLength={200}
                  value={form.address.address}
                  onChange={updateAddress("address")}
                  className={inputClass}
                  placeholder="House, street, area"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="profile-city">
                  City
                </label>
                <input
                  id="profile-city"
                  autoComplete="address-level2"
                  maxLength={100}
                  value={form.address.city}
                  onChange={updateAddress("city")}
                  className={inputClass}
                  placeholder="City"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="profile-state">
                  State
                </label>
                <input
                  id="profile-state"
                  autoComplete="address-level1"
                  maxLength={100}
                  value={form.address.state}
                  onChange={updateAddress("state")}
                  className={inputClass}
                  placeholder="State"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="profile-pincode">
                  Postal code
                </label>
                <input
                  id="profile-pincode"
                  autoComplete="postal-code"
                  inputMode="numeric"
                  maxLength={6}
                  value={form.address.pincode}
                  onChange={(event) => {
                    const value = event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 6);
                    setForm((current) => ({
                      ...current,
                      address: { ...current.address, pincode: value },
                    }));
                    setErrors((current) => ({
                      ...current,
                      pincode: undefined,
                    }));
                  }}
                  className={inputClass}
                  placeholder="6-digit PIN"
                  aria-invalid={Boolean(errors.pincode)}
                />
                {errors.pincode && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.pincode}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-neutral-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleSkip}
              disabled={loading}
              className="rounded-full px-5 py-3 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-100 disabled:opacity-50"
            >
              Skip for Now
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-neutral-950/10 transition hover:bg-amber-700 disabled:cursor-wait disabled:opacity-70"
            >
              {loading ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" /> Saving your
                  profile…
                </>
              ) : (
                <>
                  {isCustomerProfileComplete(user)
                    ? "Save Profile"
                    : "Complete Profile"}
                  <span aria-hidden="true">→</span>
                </>
              )}
            </button>
          </div>
          <p className="text-center text-[11px] leading-5 text-neutral-400">
            Your profile details stay private and help us serve you better.
          </p>
        </form>
      </section>
    </div>
  );
}

export default ProfileCompletionPrompt;
