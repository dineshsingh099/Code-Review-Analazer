import React, { useState, useEffect, useRef, useContext } from "react";
import "./Sidebar.css";
import { UserDataContext } from "../../Context/UserDataContext";

const MOBILE_QUERY = "(max-width: 767px)";

const useIsMobile = () => {
	const [isMobile, setIsMobile] = useState(
		() => window.matchMedia(MOBILE_QUERY).matches,
	);

	useEffect(() => {
		const media = window.matchMedia(MOBILE_QUERY);
		const handler = (e) => setIsMobile(e.matches);
		media.addEventListener("change", handler);
		return () => media.removeEventListener("change", handler);
	}, []);

	return isMobile;
};

function Sidebar({
	onSelectHistory,
	onNewChat,
	onLogout,
	mobileOpen = false,
	onCloseMobile = () => {},
}) {
	const [extended, setExtended] = useState(false);
	const [history, setHistory] = useState([]);
	const [historyLoading, setHistoryLoading] = useState(true);
	const [historyError, setHistoryError] = useState("");
	const [openMenuId, setOpenMenuId] = useState(null);
	const [deletingId, setDeletingId] = useState(null);
	const [deletingAll, setDeletingAll] = useState(false);
	const menuRef = useRef(null);

	const { refreshTrigger } = useContext(UserDataContext);
	const isMobile = useIsMobile();
	const isOpen = isMobile ? mobileOpen : extended;

	const fetchHistory = async () => {
		setHistoryLoading(true);
		setHistoryError("");
		try {
			const response = await fetch("/users/history", {
				method: "GET",
				credentials: "include",
			});
			if (!response.ok) {
				let detail = `Failed to load history (${response.status})`;
				try {
					const errData = await response.json();
					detail = errData.detail || detail;
				} catch (jsonErr) {
					detail = `${detail} - Response parsing failed: ${jsonErr.message}`;
				}
				throw new Error(detail);
			}
			const data = await response.json();
			setHistory(data.history || []);
		} catch (err) {
			console.error("Failed to load history:", err);
			setHistoryError(err.message || "Failed to load history");
		} finally {
			setHistoryLoading(false);
		}
	};

	useEffect(() => {
		fetchHistory();
	}, [refreshTrigger]);

	useEffect(() => {
		const handleClickOutside = (e) => {
			if (menuRef.current && !menuRef.current.contains(e.target)) {
				setOpenMenuId(null);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const handleMenuClick = () => {
		if (isMobile) onCloseMobile();
		else setExtended((prev) => !prev);
	};

	const handleNewChat = () => {
		onNewChat();
		if (isMobile) onCloseMobile();
	};

	const handleSelect = (item) => {
		onSelectHistory(item);
		if (isMobile) onCloseMobile();
	};

	const handleDeleteOne = async (id) => {
		setOpenMenuId(null);
		setDeletingId(id);
		try {
			const response = await fetch(`/users/history/${id}`, {
				method: "DELETE",
				credentials: "include",
			});
			if (!response.ok) {
				let detail = `Failed to delete (${response.status})`;
				try {
					const errData = await response.json();
					detail = errData.detail || detail;
				} catch (jsonErr) {
					detail = `${detail} - Delete parsing failed: ${jsonErr.message}`;
				}
				throw new Error(detail);
			}
			setHistory((prev) => prev.filter((item) => item.id !== id));
		} catch (err) {
			setHistoryError(err.message || "Failed to delete history item");
		} finally {
			setDeletingId(null);
		}
	};

	const handleDeleteAll = async () => {
		if (history.length === 0) return;
		const confirmed = window.confirm(
			"Delete all history? This cannot be undone.",
		);
		if (!confirmed) return;
		setDeletingAll(true);
		try {
			const response = await fetch("/users/history", {
				method: "DELETE",
				credentials: "include",
			});
			if (!response.ok) {
				let detail = `Failed to delete history (${response.status})`;
				try {
					const errData = await response.json();
					detail = errData.detail || detail;
				} catch (jsonErr) {
					detail = `${detail} - Clear all parsing failed: ${jsonErr.message}`;
				}
				throw new Error(detail);
			}
			setHistory([]);
		} catch (err) {
			setHistoryError(err.message || "Failed to delete history");
		} finally {
			setDeletingAll(false);
		}
	};

	return (
		<aside
			className={`sidebar ${isOpen ? "extended" : ""} ${
				mobileOpen ? "mobile-open" : ""
			}`}
		>
			<div className="top">
				<span
					onClick={handleMenuClick}
					className="menu material-icons"
					role="button"
					aria-label="Toggle menu"
				>
					{isMobile && mobileOpen ? "close" : "menu"}
				</span>

				<div className="new-chat" onClick={handleNewChat}>
					<span className="material-icons">add</span>
					{isOpen ? <p>New chat</p> : null}
				</div>

				{isOpen ? (
					<div className="recent" ref={menuRef}>
						<div className="recent-title-row">
							<p className="recent-title">History</p>
							{history.length > 0 && (
								<button
									className="clear-history-btn"
									onClick={handleDeleteAll}
									disabled={deletingAll}
									title="Delete all history"
								>
									<span className="material-icons">
										{deletingAll ? "hourglass_empty" : "delete_sweep"}
									</span>
								</button>
							)}
						</div>
						<div className="recent-list">
							{historyLoading ? (
								<p className="recent-status">Loading history...</p>
							) : historyError ? (
								<p className="recent-status recent-error">{historyError}</p>
							) : history.length > 0 ? (
								history.map((item, index) => {
									const itemKey = item.id || `idx-${index}`;
									return (
										<div key={itemKey} className="recent-entry">
											<div
												className="recent-entry-main"
												onClick={() => handleSelect(item)}
											>
												<span className="material-icons">history</span>
												<p>{(item.prompt || "").slice(0, 15)}...</p>
											</div>
											<div className="recent-entry-actions">
												<span
													className="material-icons recent-menu-dots"
													onClick={(e) => {
														e.stopPropagation();
														setOpenMenuId(
															openMenuId === itemKey ? null : itemKey,
														);
													}}
												>
													more_vert
												</span>
												{openMenuId === itemKey && (
													<div className="recent-menu-side-button">
														<button
															onClick={(e) => {
																e.stopPropagation();
																if (!item.id) {
																	setHistoryError(
																		"Restart the backend server to enable deleting older items.",
																	);
																	setOpenMenuId(null);
																	return;
																}
																handleDeleteOne(item.id);
															}}
															disabled={deletingId === item.id}
														>
															<span className="material-icons">delete</span>
														</button>
													</div>
												)}
											</div>
										</div>
									);
								})
							) : (
								<p className="recent-status">No history yet</p>
							)}
						</div>
					</div>
				) : null}
			</div>

			<div className="bottom">
				<div className="bottom-item" onClick={onLogout}>
					<span className="material-icons">logout</span>
					{isOpen ? <p>Logout</p> : null}
				</div>
			</div>
		</aside>
	);
}

export default Sidebar;
