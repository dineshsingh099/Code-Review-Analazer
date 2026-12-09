import React, { useState, useEffect } from "react";
import { UserDataContext } from "./UserDataContext";

function UserContext({ children }) {
	const [user, setUser] = useState(null);
	const [refreshTrigger, setRefreshTrigger] = useState(0);

	useEffect(() => {
		const storedUser = localStorage.getItem("user");
		if (storedUser) setUser(JSON.parse(storedUser));
	}, []);

	useEffect(() => {
		if (user) {
			localStorage.setItem("user", JSON.stringify(user));
		} else {
			localStorage.removeItem("user");
		}
	}, [user]);

	const triggerHistoryRefresh = () => {
		setRefreshTrigger((prev) => prev + 1);
	};

	return (
		<UserDataContext.Provider
			value={{ user, setUser, refreshTrigger, triggerHistoryRefresh }}
		>
			{children}
		</UserDataContext.Provider>
	);
}

export default UserContext;
