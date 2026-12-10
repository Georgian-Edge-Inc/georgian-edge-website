'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ImagePlus, Send, X } from 'lucide-react';

const ENDPOINT = 'https://crm.georgianedgeinc.ca/api/public/request';

// Photo rules mirror the CRM's intake exactly: up to 4 photos, each
// 6 MB or smaller, JPG / PNG / WebP only (the CRM re-checks the file
// bytes server-side, so anything that slips past here still gets a
// clear error back rather than a silent drop).
const MAX_PHOTOS = 4;
const MAX_PHOTO_BYTES = 6 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

type PickedPhoto = { file: File; url: string };

function photoProblem(file: File): string {
  if (!PHOTO_TYPES.includes(file.type)) {
    return `"${file.name}" isn't a JPG, PNG or WebP photo — please pick a different file.`;
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return `"${file.name}" is too large — photos can be up to 6 MB each.`;
  }
  return '';
}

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
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [photoError, setPhotoError] = useState('');
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Preview URLs are object URLs — release them when the form goes away.
  const photosRef = useRef<PickedPhoto[]>([]);
  photosRef.current = photos;
  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  function addPhotos(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const picked = Array.from(fileList);
    let problem = '';
    const accepted: PickedPhoto[] = [];
    for (const file of picked) {
      const p = photoProblem(file);
      if (p) {
        problem = p;
        continue;
      }
      if (photos.length + accepted.length >= MAX_PHOTOS) {
        problem = `You can add up to ${MAX_PHOTOS} photos — extras were left off.`;
        continue;
      }
      accepted.push({ file, url: URL.createObjectURL(file) });
    }
    if (accepted.length > 0) setPhotos((prev) => [...prev, ...accepted]);
    setPhotoError(problem);
    // Reset the input so picking the same file again still fires onChange.
    if (photoInputRef.current) photoInputRef.current.value = '';
  }

  function removePhoto(index: number) {
    setPhotos((prev) => {
      const next = [...prev];
      const [gone] = next.splice(index, 1);
      if (gone) URL.revokeObjectURL(gone.url);
      return next;
    });
    setPhotoError('');
  }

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
    // Re-check the picked photos at send time too (the server enforces
    // the same rules — this just saves a round trip).
    for (const { file } of photos) {
      const p = photoProblem(file);
      if (p) {
        setPhotoError(p);
        return;
      }
    }
    if (photos.length > MAX_PHOTOS) {
      setPhotoError(`You can add up to ${MAX_PHOTOS} photos — please remove the extras.`);
      return;
    }
    setStatus('sending');
    setServerError('');
    try {
      // Multipart so the photos ride along with the fields. The CRM
      // accepts this and the plain JSON shape interchangeably.
      const formData = new FormData();
      formData.append('name', values.name.trim());
      formData.append('email', values.email.trim());
      formData.append('phone', values.phone.trim());
      formData.append('address', values.address.trim());
      formData.append('city', values.city.trim());
      formData.append('service', values.service);
      formData.append('timing', values.timing);
      formData.append('description', values.description.trim());
      formData.append('website2', '');
      photos.forEach(({ file }) => formData.append('photos', file));
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        body: formData,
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
        <div className="field full">
          <label htmlFor="request-photos">
            <ImagePlus size={16} aria-hidden="true" /> Add photos (optional, up to {MAX_PHOTOS})
          </label>
          <input
            id="request-photos"
            name="photos"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            ref={photoInputRef}
            onChange={(e) => addPhotos(e.target.files)}
            aria-invalid={!!photoError}
          />
          <p className="formNote">JPG, PNG or WebP, up to 6 MB each — the yard, the beds, the hedge, whatever shows the work.</p>
          {photos.length > 0 && (
            <ul className="photoList">
              {photos.map((p, i) => (
                <li key={p.url}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt="" />
                  <span className="photoName">{p.file.name}</span>
                  <button type="button" className="photoRemove" onClick={() => removePhoto(i)}>
                    <X size={14} aria-hidden="true" /> Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
          {photoError && <p className="fieldError">{photoError}</p>}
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
