"use client";
import { FormEvent, useState } from "react";
import { ArrowUpRight } from "lucide-react";
export function EnquiryForm() {
  const [status, setStatus] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(
      "Metropolitan School admissions enquiry",
    );
    const body = encodeURIComponent(
      "Parent / guardian: " +
        data.get("name") +
        "\nEmail: " +
        data.get("email") +
        "\nPhone: " +
        data.get("phone") +
        "\nClass of interest: " +
        data.get("class") +
        "\n\n" +
        data.get("message"),
    );
    window.location.href =
      "mailto:contact@metropolitanschool.edu.in?subject=" +
      subject +
      "&body=" +
      body;
    setStatus(
      "Your enquiry has been prepared in your email app. Please review and send it there. Nothing has been submitted by this website.",
    );
  }
  return (
    <form className="inquiry-form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="name">Parent / guardian name *</label>
        <input
          id="name"
          name="name"
          required
          autoComplete="name"
          placeholder="Your full name"
        />
      </div>
      <div className="field">
        <label htmlFor="email">Email address *</label>
        <input
          id="email"
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
        />
      </div>
      <div className="field">
        <label htmlFor="phone">Phone number *</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          minLength={7}
          maxLength={20}
          placeholder="Your contact number"
        />
      </div>
      <div className="field">
        <label htmlFor="class">Class of interest *</label>
        <select id="class" name="class" required defaultValue="">
          <option value="" disabled>
            Select a class
          </option>
          {[
            "Kindergarten",
            "I",
            "II",
            "III",
            "IV",
            "V",
            "VI",
            "VII",
            "VIII",
            "IX",
            "X",
            "XI",
            "XII",
          ].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="field full">
        <label htmlFor="message">How can we help?</label>
        <textarea
          id="message"
          name="message"
          placeholder="Tell us a little about your enquiry or a campus visit."
          maxLength={2000}
        />
      </div>
      <p className="form-note">
        This form prepares an email to the school. Your email app will open so
        you can review and send the enquiry. You can also email the school
        directly.
      </p>
      <div>
        <button type="submit" className="button-dark">
          Prepare enquiry email <ArrowUpRight size={15} />
        </button>
      </div>
      {status && (
        <div className="form-status" role="status">
          {status}
        </div>
      )}
    </form>
  );
}
