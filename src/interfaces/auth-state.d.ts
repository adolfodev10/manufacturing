type AuthState = {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (user: User, token: string) => void;
    logout: () => void;
    updateAvatar: (avatar: string | null) => void;
    setAvatar: (avatar: string | null) => Promise<void>;
}