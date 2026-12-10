'use client';

import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';

const ENDPOINT = 'https://crm.georgianedgeinc.ca/api/public/request';

// Service options match the services listed on the site's Services page,
// plus an "Other / not sure" catch-all.
const serviceOptions = [
  'Property management',
  'Garden cleanups',
  'Landscape builds & refreshes',
  'Planting & pruning',
  'Christmas light installation',
  'Greenhouse checks & maintenance',
  'Aerial property photography',
  'Other / not sure',
];

const timingOptions = ['As soon as possible', 'This season', 'Just planning'];

type FormValues = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  service: string;
  timing: string;
  description: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const emptyValues: FormValues = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  service: '',
  timing: '',
  description: '',
};

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }
  if (values.email.trim() && !isValidEmail(values.email)) {
    errors.email = "That email doesn't look quite right — mind checking it?";
  }
  const phoneDigits = values.phone.replace(/\D/g, '').length;
  if (!isValidEmail(values.email) && phoneDigits < 7) {
    errors.phone = 'Please add a valid email or a phone number so we can reach you.';
  }
  if (values.description.trim().length < 3) {
    errors.description = 'Please tell us a little about the work you have in mind.';
  }
  return errors;
}

export default function RequestForm() {
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  function update(field: keyof FormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      // The email/phone "one way to reach you" error clears when either changes.
      if (field === 'email' || field === 'phone') {
        delete next.email;
        delete next.phone;
      }
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setStatus('sending');
    setServerError('');
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          address: values.address.trim(),
          city: values.city.trim(),
          service: values.service,
          timing: values.timing,
          description: values.description.trim(),
          website2: '',
        }),
      });
      if (response.ok) {
        setStatus('sent');
        return;
      }
      let message = '';
      try {
        const data = await response.json();
        if (data && typeof data.error === 'string') message = data.error;
      } catch {
        // Non-JSON error response — fall through to the generic message.
      }
      setServerError(
        message || 'Something went wrong sending your request. Please try again, or call 705-441-1215.'
      );
      setStatus('idle');
    } catch {
      setServerError(
        "We couldn't send your request — please check your connection and try again, or call 705-441-1215."
      );
      setStatus('idle');
    }
  }

  if (status === 'sent') {
    return (
      <div className="requestSuccess">
        <CheckCircle2 size={40} />
        <h3 className="serif">Request received</h3>
        <p>Thanks — we&rsquo;ve got your request. Stephen &amp; Kassidy will follow up shortly.</p>
        <p className="smallNote">
          Need us sooner? Call <a href="tel:+17054411215">705-441-1215</a>.
        </p>
      </div>
    );
  }

  return (
    <form className="requestForm" onSubmit={handleSubmit} noValidate>
      <div className="formGrid">
        <div className="field">
          <label htmlFor="request-name">
            Name <span className="req" aria-hidden="true">*</span>
          </label>
          <input
            id="request-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={values.name}
            onChange={(e) => update('name', e.target.value)}
            aria-invalid={!!errors.name}
          />
          {errors.name && <p className="fieldError">{errors.name}</p>}
        </div>
        <div className="field">
          <label htmlFor="request-email">Email</label>
          <input
            id="request-email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            aria-invalid={!!errors.email}
          />
          {errors.email && <p className="fieldError">{errors.email}</p>}
        </div>
        <div className="field">
          <label htmlFor="request-phone">Phone</label>
          <input
            id="request-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(e) => update('phone', e.target.value)}
            aria-invalid={!!errors.phone}
          />
          {errors.phone && <p className="fieldError">{errors.phone}</p>}
        </div>
        <div className="field">
          <label htmlFor="request-city">City / town</label>
          <input
            id="request-city"
            name="city"
            type="text"
            autoComplete="address-level2"
            value={values.city}
            onChange={(e) => update('city', e.target.value)}
          />
        </div>
        <div className="field full">
          <label htmlFor="request-address">Property address</label>
          <input
            id="request-address"
            name="address"
            type="text"
            autoComplete="street-address"
            value={values.address}
            onChange={(e) => update('address', e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="request-service">Service</label>
          <select
            id="request-service"
            name="service"
            value={values.service}
            onChange={(e) => update('service', e.target.value)}
          >
            <option value="">Choose a service (optional)</option>
            {serviceOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="request-timing">Timing</label>
          <select
            id="request-timing"
            name="timing"
            value={values.timing}
            onChange={(e) => update('timing', e.target.value)}
          >
            <option value="">Choose timing (optional)</option>
            {timingOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="field full">
          <label htmlFor="request-description">
            What work are you thinking about? <span className="req" aria-hidden="true">*</span>
          </label>
          <textarea
            id="request-description"
            name="description"
            required
            value={values.description}
            onChange={(e) => update('description', e.target.value)}
            aria-invalid={!!errors.description}
            placeholder="Tell us about the property and the cleanup, build, planting, checks, or other work you'd like quoted."
          />
          {errors.description && <p className="fieldError">{errors.description}</p>}
        </div>
      </div>

      {/* Honeypot: invisible to people, always submitted empty. Bots that fill it in flag themselves. */}
      <div className="honeypot" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website2" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <p className="formNote">
        Fields marked <span className="req" aria-hidden="true">*</span> are required — and please include an
        email or a phone number so we can follow up.
      </p>

      {serverError && (
        <p className="formError" role="alert">
          {serverError}
        </p>
      )}

      <button className="btn primary requestButton" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send request'} <Send size={18} />
      </button>
    </form>
  );
}
