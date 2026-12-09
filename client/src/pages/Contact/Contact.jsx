import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Copy, Check, Layers, Mail, Send } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import "./Contact.css";

const CONTACT = {
	name: "Dinesh Singh",
	email: "dinesh.rawat.cs@gmail.com",
	github: "https://github.com/dineshsingh099",
	linkedin: "https://www.linkedin.com/in/dineshsingh09",
};

const Contact = () => {
	const [form, setForm] = useState({ name: "", email: "", message: "" });
	const [error, setError] = useState("");
	const [sent, setSent] = useState(false);
	const [copied, setCopied] = useState(false);

	const handleChange = (e) => {
		setForm({ ...form, [e.target.name]: e.target.value });
		setError("");
		setSent(false);
	};

	const handleSubmit = (e) => {
		e.preventDefault();

		if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
			setError("Please fill in all the fields.");
			return;
		}

		const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
		if (!emailOk) {
			setError("Please enter a valid email address.");
			return;
		}

		const subject = `CodeReview AI - message from ${form.name.trim()}`;
		const body = `${form.message.trim()}\n\n--\n${form.name.trim()}\n${form.email.trim()}`;

		window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
			subject,
		)}&body=${encodeURIComponent(body)}`;

		setSent(true);
	};

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(CONTACT.email);
			setCopied(true);
			setTimeout(() => setCopied(false), 1800);
		} catch {
			setCopied(false);
		}
	};

	return (
		<div className="contact-page">
			<header className="contact-topbar">
				<Link to="/" className="contact-logo">
					<Layers size={22} />
					<span>
						CodeReview<b>AI</b>
					</span>
				</Link>

				<Link to="/" className="contact-back">
					<ArrowLeft size={18} />
					<span>Back to Home</span>
				</Link>
			</header>

			<main className="contact-main">
				<div className="contact-heading">
					<span className="contact-badge">Contact</span>
					<h1>
						Get in <span>Touch</span>
					</h1>
					<p>
						Have feedback, a question, or want to work together? Send a message
						and I will get back to you.
					</p>
				</div>

				<div className="contact-grid">
					<section className="contact-info">
						<div className="contact-card">
							<div className="contact-icon">
								<Mail size={22} />
							</div>
							<div className="contact-card-text">
								<h3>Email</h3>
								<p>{CONTACT.email}</p>
							</div>
							<button
								type="button"
								className="contact-copy"
								onClick={handleCopy}
								aria-label="Copy email address"
							>
								{copied ? <Check size={18} /> : <Copy size={18} />}
							</button>
						</div>

						<a
							className="contact-card contact-link"
							href={CONTACT.github}
							target="_blank"
							rel="noreferrer"
						>
							<div className="contact-icon">
								<FaGithub size={22} />
							</div>
							<div className="contact-card-text">
								<h3>GitHub</h3>
								<p>@dineshsingh099</p>
							</div>
						</a>

						<a
							className="contact-card contact-link"
							href={CONTACT.linkedin}
							target="_blank"
							rel="noreferrer"
						>
							<div className="contact-icon">
								<FaLinkedin size={22} />
							</div>
							<div className="contact-card-text">
								<h3>LinkedIn</h3>
								<p>{CONTACT.name}</p>
							</div>
						</a>
					</section>

					<section className="contact-form-box">
						<h2>Send a message</h2>

						<form className="contact-form" onSubmit={handleSubmit} noValidate>
							<label htmlFor="contact-name">Your name</label>
							<input
								id="contact-name"
								type="text"
								name="name"
								placeholder="John Doe"
								value={form.name}
								onChange={handleChange}
							/>

							<label htmlFor="contact-email">Your email</label>
							<input
								id="contact-email"
								type="email"
								name="email"
								placeholder="john@example.com"
								value={form.email}
								onChange={handleChange}
							/>

							<label htmlFor="contact-message">Message</label>
							<textarea
								id="contact-message"
								name="message"
								rows="6"
								placeholder="Write your message here..."
								value={form.message}
								onChange={handleChange}
							/>

							{error && <p className="contact-error">{error}</p>}
							{sent && (
								<p className="contact-success">
									Your email app should open with the message ready to send. If
									nothing opens, please email me directly at {CONTACT.email}.
								</p>
							)}

							<button type="submit" className="contact-submit">
								<Send size={18} />
								<span>Send Message</span>
							</button>
						</form>
					</section>
				</div>
			</main>

			<footer className="contact-footer">
				<p>© 2026 CodeReviewAI. All rights reserved.</p>
			</footer>
		</div>
	);
};

export default Contact;
