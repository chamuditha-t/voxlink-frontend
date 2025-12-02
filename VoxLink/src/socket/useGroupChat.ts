// src/socket/useGroupChat.ts
import { useEffect, useState } from "react";
import { useWebSocket } from "../socket/WebSocketProvider";

export interface GroupMessage {
    id: string;
    message: string;
    timestamp: string;
    senderId: number;
    senderName: string;
    senderProfileImage?: string;
    type: 'text' | 'image' | 'file';
}

export function useGroupChat(groupId: string) {
    const { socket, sendMessage } = useWebSocket();
    const [messages, setMessages] = useState<GroupMessage[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!socket || !groupId) return;

        sendMessage({
            type: "get_group_chat_history",
            groupId: parseInt(groupId)
        });

        const onMessage = (event: MessageEvent) => {
            try {
                const response = JSON.parse(event.data);

                if (response.type === "group_chat_history") {
                    const groupMessages: GroupMessage[] = response.payload.map((msg: any) => ({
                        id: msg.id.toString(),
                        message: msg.message,
                        timestamp: msg.timestamp,
                        senderId: msg.senderId,
                        senderName: msg.senderName,
                        senderProfileImage: msg.senderProfileImage,
                        type: msg.type || 'text'
                    }));
                    setMessages(groupMessages);
                    setLoading(false);
                }

                if (response.type === "new_group_message" &&
                    response.payload.groupId === parseInt(groupId)) {
                    const newMessage: GroupMessage = {
                        id: Date.now().toString(), 
                        message: response.payload.message,
                        timestamp: response.payload.timestamp,
                        senderId: response.payload.senderId,
                        senderName: response.payload.senderName,
                        type: 'text'
                    };
                    setMessages(prev => [...prev, newMessage]);
                }
            } catch (error) {
                console.error("Error parsing group chat message:", error);
            }
        };

        socket.addEventListener("message", onMessage);
        return () => {
            socket.removeEventListener("message", onMessage);
        };
    }, [socket, groupId]);

    const sendGroupMessage = (message: string) => {
        if (!socket) return;

        sendMessage({
            type: "send_group_message",
            groupId: parseInt(groupId),
            message: message
        });
    };

    return { messages, loading, sendGroupMessage };
}