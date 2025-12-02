import { createContext, ReactNode, useContext, useState } from "react";

export interface UserRegistrationData {
    email: string;
    firstName: string;
    lastName: string;
    contactNo: string;
    countryCode: string;
    profileImage: string | null;
}

interface UserRegistrationContextType {
    userData: UserRegistrationData,
    setUserData: React.Dispatch<React.SetStateAction<UserRegistrationData>>;
}

const UserRegistrationContext = createContext<
    UserRegistrationContextType | undefined
>(undefined);

export const UserRegistrationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [userData, setUserData] = useState<UserRegistrationData>({
        email: "",
        firstName: "",
        lastName: "",
        contactNo: "",
        countryCode: "",
        profileImage: null
    });

    return (
        <UserRegistrationContext.Provider value={{ userData, setUserData }}>
            {children}
        </UserRegistrationContext.Provider>
    );
};

export const useUserRegistration = (): UserRegistrationContextType => {
    const ctx = useContext(UserRegistrationContext);
    if (!ctx) {
        throw new Error("useUserRegistration must be used with a UserRegistrationProvider");
    }
    return ctx;
}