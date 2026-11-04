import React, { useState } from 'react';
import './WebsiteLeadForm.css';

const MACHINE_OPTIONS = [
  'Automatic Square Bottom Paper Bag Machine',
  'High Speed V-Bottom Paper Bag Machine',
  'Inline 2/4 Color Flexographic Printing Unit',
  'Thermal Paper & Roll Slitting Rewinder',
  'Complete Turnkey Production Plant',
  'Other Packaging / Industrial Machine'
];

function getApiEndpoint() {
  const isLocal = typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  if (isLocal) {
    return 'http://localhost:5003/api/leads';
  }
  return 'https://metacrm-api.ckrtechnologies.in/api/leads';
}

export default function WebsiteLeadForm() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    city: '',
    product_interest: 'Automatic Square Bottom Paper Bag Machine',
    message: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submittedLead, setSubmittedLead] = useState(null);
  const [apiError, setApiError] = useState('');

  function validatePhone(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    if (digits.length === 10) return digits;
    if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
    return null;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError('');

    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    }

    const validPhone = validatePhone(formData.phone);
    if (!validPhone) {
      newErrors.phone = 'Please enter a valid 10-digit mobile number';
    }

    if (!formData.product_interest) {
      newErrors.product_interest = 'Please select a machine model';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: formData.name.trim(),
        phone: '+91' + validPhone,
        city: formData.city.trim() || undefined,
        product_interest: formData.product_interest,
        message: formData.message.trim() || undefined,
        source: 'website'
      };

      const endpoint = getApiEndpoint();
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit enquiry. Please try again.');
      }

      setSubmittedLead({
        name: formData.name.trim(),
        phone: '+91 ' + validPhone,
        city: formData.city.trim(),
        product_interest: formData.product_interest
      });

    } catch (err) {
      setApiError(err.message || 'Something went wrong. Please connect with us directly.');
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setSubmittedLead(null);
    setFormData({
      name: '',
      phone: '',
      city: '',
      product_interest: 'Automatic Square Bottom Paper Bag Machine',
      message: ''
    });
    setErrors({});
    setApiError('');
  }

  return (
    <div className="lead-page-container">
      <div className="inquiry-card">
        {/* Brand Header */}
        <div className="brand-header">
          <div className="brand-logo">PM</div>
          <div>
            <div className="brand-title">PANDA MACHINES</div>
            <span className="brand-sub">ENGINEERING EXCELLENCE</span>
          </div>
        </div>

        {!submittedLead ? (
          <>
            <h1 className="card-title">Product &amp; Quotation Enquiry</h1>
            <p className="card-subtitle">
              Submit your requirements below to receive instant factory quotations, technical specifications, and delivery timelines directly from our engineering team.
            </p>

            {apiError && (
              <div className="error-banner" style={{ marginBottom: 16 }}>
                ⚠️ {apiError}
              </div>
            )}

            <form className="form-layout" onSubmit={handleSubmit} noValidate>
              {/* Full Name */}
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Full Name <span className="req">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Ramesh Sharma"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={loading}
                />
                {errors.name && <div className="form-error-text">{errors.name}</div>}
              </div>

              {/* Mobile / WhatsApp */}
              <div className="form-group">
                <label htmlFor="phone" className="form-label">
                  Mobile / WhatsApp Number <span className="req">*</span>
                </label>
                <div className="phone-wrap">
                  <span className="phone-prefix">🇮🇳 +91</span>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    className="form-input"
                    placeholder="98765 43210"
                    maxLength={10}
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
                {errors.phone && <div className="form-error-text">{errors.phone}</div>}
              </div>

              {/* City & Product Row */}
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="city" className="form-label">City / State</label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Delhi NCR, Surat"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="product_interest" className="form-label">
                    Machine Model <span className="req">*</span>
                  </label>
                  <select
                    id="product_interest"
                    name="product_interest"
                    className="form-input"
                    value={formData.product_interest}
                    onChange={handleChange}
                    disabled={loading}
                  >
                    {MACHINE_OPTIONS.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  {errors.product_interest && (
                    <div className="form-error-text">{errors.product_interest}</div>
                  )}
                </div>
              </div>

              {/* Additional Requirement Notes */}
              <div className="form-group">
                <label htmlFor="message" className="form-label">
                  Production Requirements (Optional)
                </label>
                <textarea
                  id="message"
                  name="message"
                  className="form-input"
                  rows={3}
                  placeholder="e.g. Daily bag production target, paper GSM thickness, timeline"
                  value={formData.message}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="btn btn--primary"
                disabled={loading}
              >
                {loading ? '⏳ Submitting to CRM...' : 'Submit Enquiry & Receive Specs →'}
              </button>

              <p className="privacy-note">
                🔒 Your contact details are securely transmitted directly to Panda Machines CRM.
              </p>
            </form>
          </>
        ) : (
          /* Success Screen */
          <div className="success-card">
            <div className="success-icon">✅</div>
            <h2 className="success-title">Enquiry Received!</h2>
            <p className="success-desc">
              Thank you, <strong>{submittedLead.name}</strong>. Your enquiry has been registered directly in our CRM. Our sales engineer will contact you shortly.
            </p>

            <div className="lead-summary-box">
              <div className="summary-row">
                <span className="summary-label">Contact:</span>
                <span className="summary-val">{submittedLead.name}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Mobile:</span>
                <span className="summary-val">{submittedLead.phone}</span>
              </div>
              {submittedLead.city && (
                <div className="summary-row">
                  <span className="summary-label">Location:</span>
                  <span className="summary-val">{submittedLead.city}</span>
                </div>
              )}
              <div className="summary-row">
                <span className="summary-label">Machine:</span>
                <span className="summary-val">{submittedLead.product_interest}</span>
              </div>
            </div>

            <div className="success-actions">
              <a
                href={`https://wa.me/919124079740?text=${encodeURIComponent(
                  `Hello Panda Machines, my name is ${submittedLead.name}${submittedLead.city ? ' from ' + submittedLead.city : ''}. I just submitted an inquiry on your website for "${submittedLead.product_interest}". Please share quotation & catalogue.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--whatsapp"
              >
                💬 Connect on WhatsApp Now
              </a>

              <button
                type="button"
                className="btn btn--secondary"
                onClick={handleReset}
              >
                Submit Another Enquiry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

