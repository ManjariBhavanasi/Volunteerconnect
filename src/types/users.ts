export type Role = 'Individual' | 'Institution';

export interface Users {
    uid: string;
    email: string;
    displayName: string;
    phone: string;
    role: Role;
    photoURL: string;
}

export interface IndividualUsers extends Users {
    role: 'Individual';
}
export interface InstitutionUsers extends Users {
    role: 'Institution';
    registrationNumber: string;
}

export interface SignUpIndividualUsers {
    password: string;
    email: string;
    displayName: string;
    phone: string;
}

export interface SignUpInstitutionUsers {
    password: string;
    email: string;
    displayName: string;
    phone: string;
    registrationNumber: string;
}

interface FirebaseTimeStamp {
    nanoseconds: number;
    seconds: number;
}

export interface IndividualProfile {
    email: string;
    phone: string;
    displayName: string;
    photoURL: string;
    bloodGroup: BloodGroup;
    lastBloodDonationDate: FirebaseTimeStamp;
    address: string;
    district: string;
    pinCode: string;
    points: {
        SocialEventsJoinActivityPoint: number;
        ProfessionalRequestJoinActivityPoint: number;
        FinancialRequestJoinActivityPoint: number;
        SocialEventsJoined: number;
        ProfessionalRequestJoined: number;
        FinancialRequestJoined: number;
        TotalBloodDonations: number;
    };
}

export interface IndividualEventProfile {
    email: string;
    phone: string;
    displayName: string;
    photoURL: string;
    bloodGroup: BloodGroup;
    lastBloodDonationDate: FirebaseTimeStamp;
    address: string;
    district: string;
    pinCode: string;
}

export interface IndividualFinancialEventProfile extends IndividualEventProfile {
    amountPaid: number;
}

export interface InstitutionProfile {
    email: string;
    phone: string;
    displayName: string;
    registrationNumber: string;
    photoURL: string;
    address: string;
    district: string;
    pinCode: string;
}

export interface IndividualsData {
    role: 'Individual';
    uid: string;
    profile: IndividualProfile;
    isBloodDonation: boolean;
    joinedEvents: {
        SocialEvent: SocialEventsData[];
        FinancialRequest: FinancialRequestData[];
        ProfessionalRequest: ProfessionalRequestData[];
    };
}

export interface SocialEventsData {
    id?: string;
    uid: string;
    eventsId: string;
    displayName: string;
    eventTitle: string;
    address: string;
    photoURL: string;
    phone: string;
    description: string;
    timeOfEvent: string | Date | FirebaseTimeStamp;
    district: USState;
    meta: {
        photoURL: string;
        displayName: string;
        usersId: string;
    };
    users: IndividualEventProfile[];
}
export interface FinancialRequestData {
    id?: string;
    uid: string;
    eventsId: string;
    displayName: string;
    eventTitle: string;
    address: string;
    photoURL: string;
    phone: string;
    description: string;
    amountPaid: number;
    district: USState;
    meta: {
        photoURL: string;
        displayName: string;
        usersId: string;
    };
    users: IndividualFinancialEventProfile[];
}
export interface ProfessionalRequestData {
    id?: string;
    uid: string;
    eventsId: string;
    displayName: string;
    jobTitle: string;
    address: string;
    photoURL: string;
    email: string;
    phone: string;
    description: string;
    district: USState;
    lastDataForApply: string | Date | FirebaseTimeStamp;
    paid: boolean;
    meta: {
        photoURL: string;
        displayName: string;
        usersId: string;
    };
    users: IndividualEventProfile[];
}

export interface InstitutionsData {
    role: 'Institution';
    uid: string;
    profile: InstitutionProfile;
    events: {
        SocialEvent: SocialEventsData[];
        FinancialRequest: FinancialRequestData[];
        ProfessionalRequest: ProfessionalRequestData[];
    };
}

export type BloodGroup = 'A+' | 'B+' | 'O+' | 'AB+' | 'A-' | 'B-' | 'O-' | 'AB-';

export const bloodGroup: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export type USState =
    | 'Alabama'
    | 'Alaska'
    | 'Arizona'
    | 'Arkansas'
    | 'California'
    | 'Colorado'
    | 'Connecticut'
    | 'Delaware'
    | 'Florida'
    | 'Georgia'
    | 'Hawaii'
    | 'Idaho'
    | 'Illinois'
    | 'Indiana'
    | 'Iowa'
    | 'Kansas'
    | 'Kentucky'
    | 'Louisiana'
    | 'Maine'
    | 'Maryland'
    | 'Massachusetts'
    | 'Michigan'
    | 'Minnesota'
    | 'Mississippi'
    | 'Missouri'
    | 'Montana'
    | 'Nebraska'
    | 'Nevada'
    | 'New Hampshire'
    | 'New Jersey'
    | 'New Mexico'
    | 'New York'
    | 'North Carolina'
    | 'North Dakota'
    | 'Ohio'
    | 'Oklahoma'
    | 'Oregon'
    | 'Pennsylvania'
    | 'Rhode Island'
    | 'South Carolina'
    | 'South Dakota'
    | 'Tennessee'
    | 'Texas'
    | 'Utah'
    | 'Vermont'
    | 'Virginia'
    | 'Washington'
    | 'West Virginia'
    | 'Wisconsin'
    | 'Wyoming';

export type KeralaDistrict = USState;

export interface IndividualBloodDonorsData extends IndividualProfile {
    isBloodDonation: boolean;
    uid: string;
}

export interface ChatProps {
    _id: string;
    createdAt: string;
    text: string;
    user: {
        _id: string;
        avatar: string;
        name: string;
    };
    image: string;
    institutionId: string;
    individualId: string;
}
