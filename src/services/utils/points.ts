import { supabase } from '../supabase';

type PointField =
    | 'SocialEventsJoinActivityPoint'
    | 'ProfessionalRequestJoinActivityPoint'
    | 'FinancialRequestJoinActivityPoint';

type CountField =
    | 'SocialEventsJoined'
    | 'ProfessionalRequestJoined'
    | 'FinancialRequestJoined'
    | 'TotalBloodDonations';

const incrementProfilePoints = async (uid: string, pointField: PointField, countField: CountField, amount = 1) => {
    const { data, error } = await supabase.from('users').select('profile').eq('uid', uid).single();
    if (error || !data) return;

    const profile = data.profile ?? {};
    const points = profile.points ?? {};

    await supabase
        .from('users')
        .update({
            profile: {
                ...profile,
                points: {
                    ...points,
                    [pointField]: (points[pointField] ?? 0) + amount,
                    [countField]: (points[countField] ?? 0) + 1,
                },
            },
        })
        .eq('uid', uid);
};

export const IncrementSocialEventsJoinActivityPoint = (uid: string) =>
    incrementProfilePoints(uid, 'SocialEventsJoinActivityPoint', 'SocialEventsJoined');

export const IncrementProfessionalRequestJoinActivityPoint = (uid: string) =>
    incrementProfilePoints(uid, 'ProfessionalRequestJoinActivityPoint', 'ProfessionalRequestJoined');

export const IncrementFinancialRequestJoinActivityPoint = (uid: string) =>
    incrementProfilePoints(uid, 'FinancialRequestJoinActivityPoint', 'FinancialRequestJoined');

export const IncrementTotalBloodDonations = async (uid: string) => {
    const { data, error } = await supabase.from('users').select('profile').eq('uid', uid).single();
    if (error || !data) return;

    const profile = data.profile ?? {};
    const points = profile.points ?? {};

    await supabase
        .from('users')
        .update({
            profile: {
                ...profile,
                points: { ...points, TotalBloodDonations: (points.TotalBloodDonations ?? 0) + 1 },
            },
        })
        .eq('uid', uid);
};
