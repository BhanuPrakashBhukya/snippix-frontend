export interface User {

    id: number;
    keycloakUserId: string;
    username: string;
    fullName: string;
    email: string;
    phone: string;
    status: string;
    lastActiveAt: Date;
    createdAt: Date;
    updatedAt: Date;
    unread: number;
}