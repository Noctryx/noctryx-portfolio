import { useEffect, useEffectEvent, useRef } from "react";
import { useForm as useFormspree, ValidationError } from "@formspree/react";
import { ArcaneButton } from "./ArcaneButton";
export function ContactForm({ professional = false, onSuccess }) {
  const formKey = resolveFormKey();
  if (!formKey) {
    return (
      <a
        className="text-green-400 underline"
        href="mailto:venky18142007@gmail.com"
      >
        Email me at venky18142007@gmail.com
      </a>
    );
  }
  return (
    <ContactFormForm
      professional={professional}
      onSuccess={onSuccess}
      formKey={formKey}
    />
  );
}
function ContactFormForm({ formKey, professional, onSuccess }) {
  const form = useRef(null);
  const [state, handleSubmit, resetForm] = useFormspree(formKey);
  const notifySuccess = useEffectEvent(() => onSuccess?.());
  useEffect(() => {
    if (state.succeeded) {
      form.current.reset();
      notifySuccess();
    }
  }, [state.succeeded]);
  return (
    <form
      ref={form}
      onChange={() => {
        if (state.succeeded) resetForm();
      }}
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      <div>
        <input
          type="text"
          name="name"
          aria-label="Name"
          placeholder={professional ? "Name" : "Adventurer's Name"}
          className="w-full px-4 py-3 rounded-xl bg-[var(--app-surface)] dark:bg-zinc-800/70 border border-[var(--app-border)] dark:border-zinc-700 text-[var(--app-text)] placeholder-[var(--app-placeholder)] focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/50 transition"
          required
        />
        <ValidationError
          prefix="Name"
          field="name"
          errors={state.errors}
          className="text-red-400 text-sm mt-1"
        />
      </div>
      <div>
        <input
          type="email"
          name="email"
          aria-label="Email"
          placeholder={professional ? "Email" : "Return Address (Email)"}
          className="w-full px-4 py-3 rounded-xl bg-[var(--app-surface)] dark:bg-zinc-800/70 border border-[var(--app-border)] dark:border-zinc-700 text-[var(--app-text)] placeholder-[var(--app-placeholder)] focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/50 transition"
          required
        />
        <ValidationError
          prefix="Email"
          field="email"
          errors={state.errors}
          className="text-red-400 text-sm mt-1"
        />
      </div>
      <div>
        <input
          type="text"
          name="subject"
          aria-label="Subject"
          placeholder={professional ? "Subject" : "Scroll Title (Subject)"}
          className="w-full px-4 py-3 rounded-xl bg-[var(--app-surface)] dark:bg-zinc-800/70 border border-[var(--app-border)] dark:border-zinc-700 text-[var(--app-text)] placeholder-[var(--app-placeholder)] focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/50 transition"
          required
        />
        <ValidationError
          prefix="Subject"
          field="subject"
          errors={state.errors}
          className="text-red-400 text-sm mt-1"
        />
      </div>
      <div>
        <textarea
          name="message"
          aria-label="Message"
          placeholder={
            professional ? "Message" : "Inscribe your message here..."
          }
          rows="5"
          className="w-full px-4 py-3 rounded-xl bg-[var(--app-surface)] dark:bg-zinc-800/70 border border-[var(--app-border)] dark:border-zinc-700 text-[var(--app-text)] placeholder-[var(--app-placeholder)] focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/50 transition resize-none"
          required
        />
        <ValidationError
          prefix="Message"
          field="message"
          errors={state.errors}
          className="text-red-400 text-sm mt-1"
        />
      </div>
      <div role="status">
        {state.succeeded &&
          "Submission received. Email delivery may take a few minutes."}
        {state.submitting && "Sending your message…"}
      </div>
      {state.errors && (
        <p role="alert">
          Submission not confirmed. Please check your details or{" "}
          <a className="underline" href="mailto:venky18142007@gmail.com">
            email me directly
          </a>
          .
        </p>
      )}
      {professional ? (
        <button type="submit" disabled={state.submitting}>
          {state.submitting ? "Sending…" : "Send message"}
        </button>
      ) : (
        <ArcaneButton type="submit" disabled={state.submitting} size="full">
          {state.submitting ? "Raven in flight..." : "Dispatch"}
        </ArcaneButton>
      )}
    </form>
  );
}
function resolveFormKey() {
  const explicitKey = import.meta.env.VITE_FORMSPREE_FORM_ID;
  if (explicitKey) return explicitKey;
  const endpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT;
  if (!endpoint) return null;
  try {
    const parsedUrl = new URL(endpoint);
    const segments = parsedUrl.pathname.split("/").filter(Boolean);
    return segments[segments.length - 1] ?? null;
  } catch {
    return endpoint;
  }
}
