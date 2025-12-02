import { useEffect, useState } from "react";
import { useWebSocket } from "../socket/WebSocketProvider";

interface User {
    id: number;
    firstName: string;
    lastName: string;
    contactNo: string;
    profileImage?: string;
    isOnline?: boolean;
    lastSeen?: string;
}

export function useUserList(): User[] {
    const { socket, sendMessage } = useWebSocket();
    const [userList, setUserList] = useState<User[]>([]);

    useEffect(() => {
        if (!socket) {
            return;
        }

        sendMessage({ type: "get_all_users" });

        const onMessage = (event: MessageEvent) => {
            let response = JSON.parse(event.data);
            console.log("User list response:", response);

            if (response.type === "user_list") {
                setUserList(response.payload);
            }
        };

        socket.addEventListener("message", onMessage);

        return () => {
            socket.removeEventListener("message", onMessage);
        };

    }, [socket]);

    return userList;
}