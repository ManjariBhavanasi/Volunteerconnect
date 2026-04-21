import {
    FinancialRequestData,
    IndividualEventProfile,
    IndividualFinancialEventProfile,
    ProfessionalRequestData,
    SocialEventsData,
} from '../users';

export type InstitutionsTabParamList = {
    InstitutionsHomeTab: InstitutionsHomeStackParamList;
    InstitutionsMessagesTab: InstitutionsMessagesParamList;
    InstitutionsProfileTab: InstitutionsProfileParamList;
};

export type InstitutionsMessagesParamList = {
    InstitutionsMessages: undefined;
    InstitutionsChat: {
        _id: string;
        name: string;
        avatar: string;
    };
};

export type InstitutionsHomeStackParamList = {
    InstitutionsHome: undefined;
    SocialEvents: undefined;
    CreateSocialEvents: undefined;
    EditSocialEvents: SocialEventsData;
    FinancialRequest: undefined;
    CreateFinancialRequest: undefined;
    EditFinancialRequest: FinancialRequestData;
    ProfessionalRequest: undefined;
    CreateProfessionalRequest: undefined;
    InstitutionsUsersList: {
        eventId: string;
        eventType: 'social' | 'financial' | 'professional';
    };
    UsersDetailed: IndividualFinancialEventProfile | IndividualEventProfile;
    EditProfessionalRequest: ProfessionalRequestData;
};

export type InstitutionsProfileParamList = {
    InstitutionsProfile: undefined;
    InstitutionsEditProfile: undefined;
};
