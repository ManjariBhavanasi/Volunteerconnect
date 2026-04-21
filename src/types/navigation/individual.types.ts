import { FinancialRequestData, IndividualBloodDonorsData, ProfessionalRequestData, SocialEventsData } from '../users';

export type IndividualTabParamList = {
    IndividualHomeTab: IndividualHomeStackParamList;
    IndividualMessagesTab: IndividualMessagesParamList;
    IndividualProfileTab: IndividualProfileParamList;
};
export type IndividualMessagesParamList = {
    IndividualMessages: undefined;
    IndividualChat: {
        _id: string;
        name: string;
        avatar: string;
    };
};

export type IndividualProfileParamList = {
    IndividualProfile: undefined;
    IndividualEditProfile: undefined;
};

export type IndividualHomeStackParamList = {
    IndividualHome: undefined;
    IndividualEvents: undefined;
    BloodDonorsList: undefined;
    BloodDonorsDetailed: IndividualBloodDonorsData;
    IndividualFinancialRequest: undefined;
    IndividualSocialEvents: undefined;
    IndividualProfessionalRequest: undefined;
    IndividualJoinedFinancialRequest: undefined;
    IndividualJoinedSocialEvents: undefined;
    IndividualJoinedProfessionalRequest: undefined;
    IndividualFinancialRequestDetailed: FinancialRequestData;
    IndividualSocialEventsDetailed: SocialEventsData;
    IndividualProfessionalRequestDetailed: ProfessionalRequestData;
};
