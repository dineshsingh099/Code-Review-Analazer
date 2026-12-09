import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
	Bug,
	Shield,
	Zap,
	Folder,
	FileText,
	Code,
	ArrowRight,
	Layers,
	Menu,
	X,
	Mail,
	Send,
	Copy,
	Check,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import "./Home.css";

const CONTACT = {
	name: "Dinesh Singh",
	email: "dinesh.rawat.cs@gmail.com",
	github: "https://github.com/dineshsingh099",
	linkedin: "https://www.linkedin.com/in/dineshsingh09",
};

const Home = () => {
	const [open, setOpen] = useState(false);
	const [form, setForm] = useState({ name: "", email: "", message: "" });
	const [error, setError] = useState("");
	const [sent, setSent] = useState(false);
	const [copied, setCopied] = useState(false);

	useEffect(() => {
		document.body.style.overflow = open ? "hidden" : "";
		return () => {
			document.body.style.overflow = "";
		};
	}, [open]);

	useEffect(() => {
		const onResize = () => {
			if (window.innerWidth > 991) setOpen(false);
		};
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, []);

	const closeMenu = () => setOpen(false);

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
		<div className="home-wrapper">
			<nav className="navbar">
				<div className="nav-content">
					<Link to="/" className="logo" onClick={closeMenu}>
						<Layers className="logo-icon" />
						<span>
							CodeReview<b>AI</b>
						</span>
					</Link>

					<div className={`nav-links ${open ? "active" : ""}`}>
						<a href="#home" onClick={closeMenu}>
							Home
						</a>
						<a href="#features" onClick={closeMenu}>
							Features
						</a>
						<a href="#how-it-works" onClick={closeMenu}>
							How it Works
						</a>
						<a href="#contact" onClick={closeMenu}>
							Contact
						</a>
						<Link to="/login" className="btn-primary drawer-login">
							<span>Login</span>
							<ArrowRight size={18} />
						</Link>
					</div>

					<Link to="/login" className="btn-primary login-btn">
						<span>Login</span>
						<ArrowRight size={18} />
					</Link>

					<button
						type="button"
						className="menu-toggle"
						onClick={() => setOpen(!open)}
						aria-label={open ? "Close menu" : "Open menu"}
						aria-expanded={open}
					>
						{open ? <X size={24} /> : <Menu size={24} />}
					</button>
				</div>
				<div
					className={`nav-overlay ${open ? "active" : ""}`}
					onClick={closeMenu}
				/>
			</nav>

			<header className="hero container" id="home">
				<div className="hero-text">
					<span className="badge">Powered by Google Gemini</span>

					<h1>
						Accelerate Your <span>Code Reviews</span> with AI
					</h1>

					<p>
						Paste or upload your code and get a clear review report with bugs,
						security risks and performance issues, plus a corrected version of
						your code.
					</p>

					<div className="cta-group">
						<Link to="/login" className="btn-primary lg">
							Analyze My Code Now
						</Link>

						<div className="stats">
							<div>
								<b>Instant</b> AI Analysis
							</div>
							<div>
								<b>Structured</b> Review Reports
							</div>
						</div>
					</div>
				</div>

				<div className="hero-visual">
					<div className="visual-card glass">
						<pre>
							<code>{`function processUsers(users) {
  let result = [];

  for (let i = 0; i < users.length; i++) {
    let user = users[i];

    if (!user || !user.active) continue;

    let newUser = { ...user };

    newUser.isVerified = false;
    newUser.category = newUser.age > 18 ? "adult" : "minor";

    if (!newUser.email) {
      console.warn("Missing email for user:", newUser.id);
    }

    result.push(newUser);
  }

  return result;
}`}</code>
						</pre>
					</div>
				</div>
			</header>

			<section id="features" className="features-section container">
				<div className="section-header">
					<h2>
						Build Better <span>Code Faster</span>
					</h2>
					<p>
						Find bugs, improve performance, and write cleaner code instantly.
					</p>
				</div>

				<div className="feature-grid">
					<FeatureCard
						icon={<Bug size={24} />}
						title="Bug Detection"
						desc="Quickly find errors and issues in your code."
					/>

					<FeatureCard
						icon={<Shield size={24} />}
						title="Security Check"
						desc="Identify basic security problems in your code."
					/>

					<FeatureCard
						icon={<Zap size={24} />}
						title="Fast Analysis"
						desc="Analyze your code instantly with AI."
					/>

					<FeatureCard
						icon={<Folder size={24} />}
						title="File Upload"
						desc="Paste code or upload a source file to review."
					/>

					<FeatureCard
						icon={<FileText size={24} />}
						title="Reports"
						desc="Get simple and clear code review reports."
					/>

					<FeatureCard
						icon={<Code size={24} />}
						title="Clean Code View"
						desc="See your code in a clean and readable format."
					/>
				</div>
			</section>

			<section id="how-it-works" className="how-section">
				<div className="container">
					<div className="section-header">
						<h2>
							How It <span>Works</span>
						</h2>
						<p>Analyze your code in just a few simple steps.</p>
					</div>

					<div className="how-grid">
						<div className="how-card glass">
							<div className="step">01</div>
							<h3>Upload Code</h3>
							<p>Paste your code or upload a source file.</p>
						</div>

						<div className="how-card glass">
							<div className="step">02</div>
							<h3>AI Analysis</h3>
							<p>Our AI scans your code to detect bugs and issues.</p>
						</div>

						<div className="how-card glass">
							<div className="step">03</div>
							<h3>Get Results</h3>
							<p>Get a clear report with issues, a fix, and tests to try.</p>
						</div>
					</div>
				</div>
			</section>

			<section id="contact" className="contact-section container">
				<div className="section-header">
					<h2>
						Get in <span>Touch</span>
					</h2>
					<p>
						Have feedback, a question, or want to work together? Send a message
						and I will get back to you.
					</p>
				</div>

				<div className="contact-grid">
					<div className="contact-info">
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
							className="contact-card"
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
							className="contact-card"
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
					</div>

					<div className="contact-form-box glass">
						<h3>Send a message</h3>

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
					</div>
				</div>
			</section>

			<footer className="container">
				<div className="footer-content">
					<p>
						Built by Dinesh Singh ·{" "}
						<a
							href="https://github.com/dineshsingh099"
							target="_blank"
							rel="noreferrer"
						>
							GitHub
						</a>{" "}
						·{" "}
						<a
							href="https://www.linkedin.com/in/dineshsingh09"
							target="_blank"
							rel="noreferrer"
						>
							LinkedIn
						</a>
					</p>
					<p>© 2026 CodeReviewAI. All rights reserved.</p>
				</div>
			</footer>
		</div>
	);
};

const FeatureCard = ({ icon, title, desc }) => {
	return (
		<div className="feature-card glass">
			<div className="icon-box">{icon}</div>
			<h3>{title}</h3>
			<p>{desc}</p>
		</div>
	);
};

export default Home;
