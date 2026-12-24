import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

type RegistrationMode = "create" | "join";

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, register, join } = useAuth();
  const [mode, setMode] = useState<RegistrationMode>("create");
  const [formState, setFormState] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    organizationName: "",
    organizationSlug: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await register(formState);
      void navigate("/");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Registration failed",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await join({
        firstName: formState.firstName,
        lastName: formState.lastName,
        email: formState.email,
        password: formState.password,
        organizationSlug: formState.organizationSlug,
      });
      void navigate("/");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to join organization",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_right,#fde68a,transparent_35%),linear-gradient(135deg,#f8fafc,#e2e8f0)] px-4 py-10">
      <div className="w-full max-w-2xl rounded-[2rem] bg-white p-8 shadow-xl">
        <p className="text-sm uppercase text-accent">
          {mode === "create" ? "Create Workspace" : "Join Workspace"}
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">Register</h1>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            className={`rounded-[12px] px-4 py-3 font-medium transition ${
              mode === "create"
                ? "bg-ink text-white"
                : "border border-slate-200 bg-white text-ink"
            }`}
            onClick={() => {
              setMode("create");
              setError(null);
            }}
            type="button"
          >
            Create organization
          </button>
          <button
            className={`rounded-[12px] px-4 py-3 font-medium transition ${
              mode === "join"
                ? "bg-ink text-white"
                : "border border-slate-200 bg-white text-ink"
            }`}
            onClick={() => {
              setMode("join");
              setError(null);
            }}
            type="button"
          >
            Join organization
          </button>
        </div>

        <form
          className="mt-8 grid gap-4 md:grid-cols-2"
          onSubmit={(event) =>
            void (mode === "create" ? handleCreate(event) : handleJoin(event))
          }
        >
          <input
            className="rounded-2xl border border-slate-200 transition hover:border-slate-300 px-4 py-3 placeholder:text-[#94A3B880]"
            onChange={(event) =>
              setFormState((current) => ({
                ...current,
                firstName: event.target.value,
              }))
            }
            placeholder="First name"
            value={formState.firstName}
          />
          <input
            className="rounded-2xl border border-slate-200 transition hover:border-slate-300 px-4 py-3 placeholder:text-[#94A3B880]"
            onChange={(event) =>
              setFormState((current) => ({
                ...current,
                lastName: event.target.value,
              }))
            }
            placeholder="Last name"
            value={formState.lastName}
          />
          <input
            className="rounded-2xl border border-slate-200 transition hover:border-slate-300 px-4 py-3 md:col-span-2 placeholder:text-[#94A3B880]"
            onChange={(event) =>
              setFormState((current) => ({
                ...current,
                email: event.target.value,
              }))
            }
            placeholder="Email"
            type="email"
            value={formState.email}
          />
          <input
            className="rounded-2xl border border-slate-200 transition hover:border-slate-300 px-4 py-3 md:col-span-2 placeholder:text-[#94A3B880]"
            onChange={(event) =>
              setFormState((current) => ({
                ...current,
                password: event.target.value,
              }))
            }
            placeholder="Password"
            type="password"
            value={formState.password}
          />
          {mode === "create" ? (
            <input
              className="rounded-2xl border border-slate-200 transition hover:border-slate-300 px-4 py-3 placeholder:text-[#94A3B880]"
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  organizationName: event.target.value,
                }))
              }
              placeholder="Organization name"
              value={formState.organizationName}
            />
          ) : null}
          <div className={mode === "create" ? "space-y-2" : "space-y-2 md:col-span-2"}>
            <input
              className="w-full rounded-2xl border border-slate-200 transition hover:border-slate-300 px-4 py-3 placeholder:text-[#94A3B880]"
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  organizationSlug: event.target.value.toLowerCase(),
                }))
              }
              placeholder={
                mode === "create"
                  ? "url-org-identifier ex: tripleten"
                  : "Organization code or slug"
              }
              value={formState.organizationSlug}
            />
            <p className="text-xs text-slate-500">
              {mode === "create"
                ? "A unique URL identifier for your organization"
                : "Enter the existing organization's code or slug"}
            </p>
          </div>
          {error ? (
            <p className="text-sm text-danger md:col-span-2">{error}</p>
          ) : null}
          <button
            className="rounded-[12px] bg-ink px-4 py-3 font-medium text-white transition hover:opacity-80 active:opacity-70 disabled:cursor-not-allowed disabled:opacity-50 md:col-span-2"
            disabled={submitting}
            type="submit"
          >
            {submitting
              ? mode === "create"
                ? "Creating workspace..."
                : "Joining organization..."
              : mode === "create"
                ? "Create organization"
                : "Join organization"}
          </button>
        </form>
        <p className="mt-6 text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            className="font-medium text-brand transition hover:underline active:opacity-70"
            to="/login"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
