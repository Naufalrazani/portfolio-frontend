import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Send } from "lucide-react";

import { staggerContainer, fadeIn } from "../../lib/motion";
import { submitContactMessage } from "../../services/api/contact-messages.api";

import Section from "../../components/ui/Section";

const INITIAL_FORM = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function validate(form) {
  const errors = {};

  const name = form.name.trim();
  const email = form.email.trim();
  const message = form.message.trim();

  if (!name) {
    errors.name = "Name is required.";
  }

  if (!email) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Email must be a valid email address.";
  }

  if (!message) {
    errors.message = "Message is required.";
  }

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
  const [status, setStatus] = useState("idle");

  const abortRef = useRef(null);

  const submitting = status === "submitting";
  const submitted = status === "success";

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFieldErrors((previous) => {
      if (!previous[name]) {
        return previous;
      }

      const next = {
        ...previous,
      };

      delete next[name];

      return next;
    });

    if (formError) {
      setFormError("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const clientErrors = validate(form);

    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    abortRef.current?.abort();

    const controller = new AbortController();

    abortRef.current = controller;

    setStatus("submitting");
    setFieldErrors({});
    setFormError("");

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      message: form.message.trim(),
    };

    const subject = form.subject.trim();

    if (subject) {
      payload.subject = subject;
    }

    try {
      await submitContactMessage(payload, {
        signal: controller.signal,
      });

      setStatus("success");
    } catch (error) {
      if (error.name === "AbortError") {
        return;
      }

      setStatus("idle");
      handleSubmitError(error);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }

  function handleSubmitError(error) {
    if (error.status === 422) {
      const field = FIELD_ERROR_MAP[error.message];

      if (field) {
        setFieldErrors({
          [field]: error.message,
        });

        return;
      }

      setFormError("Some of the information provided is invalid.");

      return;
    }

    if (error.status === 429) {
      setFormError("Too many requests. Please try again later.");

      return;
    }

    setFormError("Something went wrong. Please try again.");
  }

  if (submitted) {
    return (
      <Section id="contact" padding="default">
        <motion.div
          className="mt-12"
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{
            once: true,
            margin: "-80px",
          }}
        >
          <p
            className="text-base text-foreground"
            role="status"
            aria-live="polite"
          >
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
        viewport={{
          once: true,
          margin: "-80px",
        }}
      >
        <motion.p
          variants={fadeIn}
          className="mb-8 max-w-lg text-base leading-relaxed text-foreground/70"
        >
          Have a project in mind, a collaboration idea, or just want to say
          hello? Feel free to reach out.
        </motion.p>
      </motion.div>

      <motion.form
        onSubmit={handleSubmit}
        noValidate
        className="mt-10 max-w-lg"
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{
          once: true,
          margin: "-80px",
        }}
        aria-busy={submitting}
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
          <ContactField
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Name"
            value={form.name}
            error={fieldErrors.name}
            disabled={submitting}
            onChange={handleChange}
          />

          <ContactField
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Email"
            value={form.email}
            error={fieldErrors.email}
            disabled={submitting}
            onChange={handleChange}
          />

          <ContactField
            id="contact-subject"
            name="subject"
            type="text"
            autoComplete="off"
            placeholder="Subject (optional)"
            value={form.subject}
            error={fieldErrors.subject}
            disabled={submitting}
            onChange={handleChange}
          />

          <ContactField
            id="contact-message"
            name="message"
            type="textarea"
            autoComplete="off"
            placeholder="Message"
            value={form.message}
            error={fieldErrors.message}
            disabled={submitting}
            onChange={handleChange}
            rows={4}
          />

          <motion.div variants={fadeIn}>
            <button
              type="submit"
              disabled={submitting}
              className="group mt-2 inline-flex items-center gap-2 bg-primary px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{submitting ? "Sending..." : "Send"}</span>

              <Send
                size={14}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </button>
          </motion.div>
        </div>
      </motion.form>
    </Section>
  );
}

function ContactField({
  id,
  name,
  type,
  autoComplete,
  placeholder,
  value,
  error,
  disabled,
  onChange,
  rows,
}) {
  const isTextarea = type === "textarea";
  const errorId = `${name}-error`;

  const fieldClassName = `
    w-full
    border-b
    bg-transparent
    py-2.5
    text-sm
    text-foreground
    outline-none
    transition-colors
    placeholder:text-muted/50
    focus:border-b-primary
    ${error ? "border-b-error" : "border-b-border"}
  `;

  return (
    <motion.div variants={fadeIn}>
      <label htmlFor={id} className="sr-only">
        {placeholder}
      </label>

      {isTextarea ? (
        <textarea
          id={id}
          name={name}
          rows={rows}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={name !== "subject"}
          disabled={disabled}
          value={value}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`${fieldClassName} resize-y`}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={name !== "subject"}
          disabled={disabled}
          value={value}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={fieldClassName}
        />
      )}

      {error && (
        <p id={errorId} className="mt-1 text-xs text-error" role="alert">
          {error}
        </p>
      )}
    </motion.div>
  );
}
