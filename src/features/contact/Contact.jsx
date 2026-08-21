import { useState, useRef } from "react";
import { motion } from "motion/react";
import { Send } from "lucide-react";
import { staggerContainer, fadeIn } from "../../lib/motion";
import { submitContactMessage } from "../../services/api/contact-messages.api";
import Section from "../../components/ui/Section";
import SocialLinks from "./SocialLinks";

const INITIAL_FORM = { name: "", email: "", subject: "", message: "" };

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Name is required.";
  if (!form.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Email must be a valid email address.";
  }
  if (!form.message.trim()) errors.message = "Message is required.";
  return errors;
}

const FIELD_ERROR_MAP = {
  "Name is required.": "name",
  "Email is required.": "email",
  "Email must be a valid email address.": "email",
  "Subject must be a string.": "subject",
  "Message is required.": "message",
};

export default function Contact() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const abortRef = useRef(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (formError) setFormError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const clientErrors = validate(form);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setFormError("");

    const controller = new AbortController();
    abortRef.current = controller;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      message: form.message.trim(),
    };
    if (form.subject.trim()) {
      payload.subject = form.subject.trim();
    }

    try {
      await submitContactMessage(payload, { signal: controller.signal });
      setSubmitted(true);
    } catch (err) {
      if (err.name === "AbortError") return;

      if (err.status === 422) {
        const field = FIELD_ERROR_MAP[err.message];
        if (field) {
          setFieldErrors({ [field]: err.message });
        } else {
          setFormError("Something went wrong. Please try again.");
        }
      } else if (err.status === 429) {
        setFormError("Too many requests. Please try again later.");
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
      abortRef.current = null;
    }
  }

  if (submitted) {
    return (
      <Section id="contact" padding="default">
        <SocialLinks />
        <motion.div
          className="mt-12"
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          <p className="text-base text-foreground">
            Message sent. I&apos;ll get back to you soon.
          </p>
        </motion.div>
      </Section>
    );
  }

  return (
    <Section id="contact" padding="default">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        <motion.p
          variants={fadeIn}
          className="mb-8 max-w-lg text-base leading-relaxed text-foreground/70"
        >
          Have a project in mind, a collaboration idea, or just want to say hello? Feel free to reach out.
        </motion.p>
      </motion.div>

      <SocialLinks />

      <motion.form
        onSubmit={handleSubmit}
        noValidate
        className="mt-10 max-w-lg"
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        {formError && (
          <motion.p
            variants={fadeIn}
            role="alert"
            className="mb-6 text-sm text-error"
          >
            {formError}
          </motion.p>
        )}

        <div className="flex flex-col gap-5">
          <motion.div variants={fadeIn}>
            <label htmlFor="contact-name" className="sr-only">
              Name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Name"
              required
              disabled={submitting}
              value={form.name}
              onChange={handleChange}
              aria-invalid={!!fieldErrors.name}
              aria-describedby={fieldErrors.name ? "name-error" : undefined}
              className={`w-full border-b bg-transparent py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted/50 focus:border-b-primary ${
                fieldErrors.name ? "border-b-error" : "border-b-border"
              }`}
            />
            {fieldErrors.name && (
              <p id="name-error" className="mt-1 text-xs text-error" role="alert">
                {fieldErrors.name}
              </p>
            )}
          </motion.div>

          <motion.div variants={fadeIn}>
            <label htmlFor="contact-email" className="sr-only">
              Email
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Email"
              required
              disabled={submitting}
              value={form.email}
              onChange={handleChange}
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              className={`w-full border-b bg-transparent py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted/50 focus:border-b-primary ${
                fieldErrors.email ? "border-b-error" : "border-b-border"
              }`}
            />
            {fieldErrors.email && (
              <p id="email-error" className="mt-1 text-xs text-error" role="alert">
                {fieldErrors.email}
              </p>
            )}
          </motion.div>

          <motion.div variants={fadeIn}>
            <label htmlFor="contact-subject" className="sr-only">
              Subject
            </label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              autoComplete="off"
              placeholder="Subject (optional)"
              disabled={submitting}
              value={form.subject}
              onChange={handleChange}
              aria-invalid={!!fieldErrors.subject}
              aria-describedby={fieldErrors.subject ? "subject-error" : undefined}
              className={`w-full border-b bg-transparent py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted/50 focus:border-b-primary ${
                fieldErrors.subject ? "border-b-error" : "border-b-border"
              }`}
            />
            {fieldErrors.subject && (
              <p id="subject-error" className="mt-1 text-xs text-error" role="alert">
                {fieldErrors.subject}
              </p>
            )}
          </motion.div>

          <motion.div variants={fadeIn}>
            <label htmlFor="contact-message" className="sr-only">
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              autoComplete="off"
              placeholder="Message"
              required
              disabled={submitting}
              value={form.message}
              onChange={handleChange}
              aria-invalid={!!fieldErrors.message}
              aria-describedby={fieldErrors.message ? "message-error" : undefined}
              className={`w-full resize-y border-b bg-transparent py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted/50 focus:border-b-primary ${
                fieldErrors.message ? "border-b-error" : "border-b-border"
              }`}
            />
            {fieldErrors.message && (
              <p id="message-error" className="mt-1 text-xs text-error" role="alert">
                {fieldErrors.message}
              </p>
            )}
          </motion.div>

          <motion.div variants={fadeIn}>
            <button
              type="submit"
              disabled={submitting}
              className="group mt-2 inline-flex items-center gap-2 bg-primary px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Sending..." : "Send"}
              <Send
                size={14}
                className="transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </motion.div>
        </div>
      </motion.form>
    </Section>
  );
}
