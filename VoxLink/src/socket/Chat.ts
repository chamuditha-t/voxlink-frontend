export interface User {
    id: number;
    firstName: String;
    lastName: String;
    countryCode: string;
    contactNo: string;
    profileImage?: string;
    createdAt: string;
    updatedAt: string;
    status: string;
    email: string
}
interface Group {
    id: number;
    name: string;
    description?: string;
    profileImage?: string;
    createdBy: number;
    memberCount: number;
    lastMessage?: string;
    lastTimeStamp?: string;
    unreadCount: number;
}
export interface Chat {
    id: number;
    friendId: number;
    friendName: string;
    lastMessage: string;
    lastTimeStamp: string;
    unreadCount: number;
    profileImage: string;
    from: User;
    to: User;
    createdAt: string;
    updatedAt: string;
    status: string;
    message: string;
}

export interface WSRequest {
    type: string;
    fromUserId?: number;
    toUserId?: number;
    message?: string;
}

export interface WSResponse {
    type: string;
    payload: any;
}
