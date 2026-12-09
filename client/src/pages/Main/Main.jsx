import React, { useState, useEffect, useContext } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { UserDataContext } from "../../Context/UserDataContext";
import "./Main.css";

function CopyButton({ text }) {
	const [copied, setCopied] = useState(false);

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(text);
			setCopied(true);
			setTimeout(() => setCopied(false), 1500);
		} catch {
			setCopied(false);
		}
	};

	return (
		<button className="copy-code-btn" onClick={handleCopy} type="button">
			<span className="material-icons">
				{copied ? "check" : "content_copy"}
			</span>
			{copied ? "Copied" : "Copy"}
		</button>
	);
}

function Main({ selectedHistory, username, onMenuClick }) {
	const [code, setCode] = useState("");
	const [output, setOutput] = useState("");
	const [isAnalyzing, setIsAnalyzing] = useState(false);
	const displayName = username || "User";
	const firstLetter = displayName.charAt(0).toUpperCase();

	const { triggerHistoryRefresh } = useContext(UserDataContext);

	useEffect(() => {
		if (selectedHistory) {
			setCode(selectedHistory.prompt || selectedHistory.input || "");
			let resp = selectedHistory.responses || selectedHistory.response;
			if (Array.isArray(resp)) resp = resp.join("\n");
			setOutput(
				resp && resp.trim() !== ""
					? resp
					: "Loaded from history — no output was saved.",
			);
		} else {
			setCode("");
			setOutput("");
		}
	}, [selectedHistory]);

	const handleFileUpload = (event) => {
		const file = event.target.files[0];
		if (file) {
			const reader = new FileReader();
			reader.onload = (e) => {
				setCode(e.target.result);
				setOutput("");
			};
			reader.readAsText(file);
		}
	};

	const handleClear = () => {
		setCode("");
		setOutput("");
	};

	const handleAnalyze = async () => {
		if (!code.trim()) return;
		setOutput("");
		setIsAnalyzing(true);

		try {
			const response = await fetch("/users/generate", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({ prompt: code }),
			});

			if (!response.ok) {
				let detail = `Request failed with status ${response.status}`;
				try {
					const errData = await response.json();
					detail = errData.detail || detail;
				} catch (jsonErr) {
					detail = `${detail} (Failed to parse server error: ${jsonErr.message})`;
				}
				throw new Error(detail);
			}
			if (!response.body) {
				throw new Error("No response received from server");
			}

			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let done = false;

			while (!done) {
				const { value, done: readerDone } = await reader.read();
				done = readerDone;
				if (value) {
					setOutput((prev) => prev + decoder.decode(value));
				}
			}

			triggerHistoryRefresh();
		} catch (err) {
			setOutput(`**Error:** ${err.message}`);
		} finally {
			setIsAnalyzing(false);
		}
	};

	return (
		<div className="main">
			<div className="nav">
				<div className="nav-left">
					<button
						type="button"
						className="nav-menu-btn"
						onClick={onMenuClick}
						aria-label="Open menu"
					>
						<span className="material-icons">menu</span>
					</button>
					<p>Code Analyzer</p>
				</div>
				<div className="profile-icon" title={displayName}>
					{firstLetter}
				</div>
			</div>

			<div className="editor-layout">
				<div className="editor-left">
					<div className="button-group">
						<label className="upload-btn" htmlFor="file-upload">
							<span className="material-icons">upload_file</span>
							Upload
						</label>
						<input
							id="file-upload"
							type="file"
							style={{ display: "none" }}
							onChange={handleFileUpload}
						/>
						<button
							type="button"
							className="clear-btn"
							onClick={handleClear}
							disabled={!code && !output}
						>
							<span className="material-icons">delete_sweep</span>
							Clear
						</button>
					</div>

					<div className="textarea-container">
						<textarea
							value={code}
							onChange={(e) => setCode(e.target.value)}
							placeholder="Type or paste your code here..."
							spellCheck={false}
						/>
						<button
							className="analyze-btn"
							onClick={handleAnalyze}
							disabled={isAnalyzing || !code.trim()}
						>
							<span className="material-icons">analytics</span>
							{isAnalyzing ? "Analyzing..." : "Analyze"}
						</button>
					</div>
				</div>

				<div className="editor-right">
					<div className="output-header">Output Console</div>
					<div className="output-content">
						{isAnalyzing && !output ? (
							<div className="loading">
								<div className="spinner"></div>
								<p>Analyzing your code... please wait</p>
							</div>
						) : output ? (
							<div className="formatted-output">
								<ReactMarkdown
									remarkPlugins={[remarkGfm]}
									components={{
										code({ className, children, ...props }) {
											const match = /language-(\w+)/.exec(className || "");
											const codeText = String(children).replace(/\n$/, "");
											return match ? (
												<div className="code-block-wrapper">
													<div className="code-block-toolbar">
														<span className="code-block-lang">{match[1]}</span>
														<CopyButton text={codeText} />
													</div>
													<SyntaxHighlighter
														style={oneDark}
														language={match[1]}
														PreTag="div"
														customStyle={{
															borderRadius: "0 0 10px 10px",
															fontSize: "13.5px",
															margin: 0,
														}}
													>
														{codeText}
													</SyntaxHighlighter>
												</div>
											) : (
												<code className="inline-code" {...props}>
													{children}
												</code>
											);
										},
									}}
								>
									{output}
								</ReactMarkdown>
							</div>
						) : (
							<p className="empty-state">
								No output yet. Paste some code and hit Analyze.
							</p>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}

export default Main;
