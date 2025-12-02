
import { useEffect, useState } from "react";
import { useWebSocket } from "../socket/WebSocketProvider";

export interface Group {
    id: number;
    name: string;
    profileImage?: string;
    lastMessage?: string;
    lastTimeStamp?: string;
    unreadCount: number;
    memberCount: number;
    isGroup: true; 
    lastSender?: string;
}

export function useGroupList(): Group[] {
    const { socket, sendMessage } = useWebSocket();
    const [groupList, setGroupList] = useState<Group[]>([]);

    useEffect(() => {
        if (!socket) {
            return;
        }

        sendMessage({ type: "get_groups" });

        const onMessage = (event: MessageEvent) => {
            let response = JSON.parse(event.data);
            console.log("Groups list response:", response);

            if (response.type === "group_list") {
                const groups: Group[] = response.payload.map((group: any) => ({
                    id: group.id,
                    name: group.name,
                    profileImage: group.profileImage,
                    lastMessage: group.lastMessage || "No messages yet",
                    lastTimeStamp: group.lastMessageTime || group.createdAt || new Date().toISOString(),
                    unreadCount: group.unreadCount || 0,
                    memberCount: group.memberCount || 1,
                    isGroup: true, 
                    lastSender: group.lastSender
                }));
                setGroupList(groups);
            }
        };

        socket.addEventListener("message", onMessage);
        return () => {
            socket.removeEventListener("message", onMessage);
        };
    }, [socket]);

    return groupList;
}