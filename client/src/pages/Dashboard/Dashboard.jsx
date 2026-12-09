import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { UserDataContext } from "../../Context/UserDataContext";
import Sidebar from "../Sidebar/Sidebar";
import Main from "../Main/Main";
import "./Dashboard.css";

const Dashboard = () => {
	const { user, setUser } = useContext(UserDataContext);
	const [loading, setLoading] = useState(true);
	const [selectedHistory, setSelectedHistory] = useState(null);
	const [mobileOpen, setMobileOpen] = useState(false);
	const navigate = useNavigate();

	useEffect(() => {
		const fetchUser = async () => {
			try {
				const res = await axios.get("/users/profile", {
					withCredentials: true,
				});
				setUser(res.data);
			} catch {
				setUser(null);
				navigate("/login");
			} finally {
				setLoading(false);
			}
		};
		if (!user) fetchUser();
		else setLoading(false);
	}, [navigate, setUser, user]);

	useEffect(() => {
		const onResize = () => {
			if (window.innerWidth > 767) setMobileOpen(false);
		};
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, []);

	const handleLogout = async () => {
		await axios.post("/users/logout", {}, { withCredentials: true });
		setUser(null);
		navigate("/login");
	};

	const handleSelectHistory = (historyItem) => {
		setSelectedHistory(historyItem);
	};

	const handleNewChat = () => {
		setSelectedHistory(null);
	};

	if (loading) return <div className="dashboard-loading">Loading...</div>;

	return (
		<div className="dashboard-wrapper">
			<Sidebar
				onSelectHistory={handleSelectHistory}
				onNewChat={handleNewChat}
				onLogout={handleLogout}
				mobileOpen={mobileOpen}
				onCloseMobile={() => setMobileOpen(false)}
			/>

			{mobileOpen && (
				<div
					className="sidebar-backdrop"
					onClick={() => setMobileOpen(false)}
				/>
			)}

			<Main
				selectedHistory={selectedHistory}
				username={user?.name}
				onMenuClick={() => setMobileOpen(true)}
			/>
		</div>
	);
};

export default Dashboard;
