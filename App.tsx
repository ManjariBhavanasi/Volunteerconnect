import { NavigationContainer } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { supabase } from './src/services/supabase';
import { AuthStacks, IndividualTabs, InstitutionsTabs } from './src/navigation';
import { IndividualsData, InstitutionsData } from './src/types';
import { UsersContext } from './src/hooks';
import { LoadingScreen } from './src/screens';
import { ErrorBoundary } from './src/components';
import { User } from '@supabase/supabase-js';

function App() {
    const [usersRole, setUsersRole] = useState<'Individual' | 'Institution' | 'NotSat'>('NotSat');
    const [initializing, setInitializing] = useState(true);
    const [user, setUser] = useState<User | null>(null);
    const [usersData, setUsersData] = useState<IndividualsData | InstitutionsData | null>(null);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) {
                setUser(session.user);
            }
            setInitializing(false);
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session) {
                setUser(session.user);
            } else {
                setUser(null);
                setUsersRole('NotSat');
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        let isMounted = true;
        if (user !== null) {
            const fetchUserData = async () => {
                const { data, error } = await supabase.from('users').select('*').eq('uid', user.id).single();

                if (isMounted) {
                    if (data) {
                        if (data.role === undefined || data.role === null) {
                            setUsersRole('NotSat');
                        } else if (data.role === 'Individual') {
                            setUsersRole('Individual');
                            setUsersData(data as unknown as IndividualsData);
                        } else if (data.role === 'Institution') {
                            setUsersRole('Institution');
                            setUsersData(data as unknown as InstitutionsData);
                        }
                    } else if (error) {
                        if (error.code === 'PGRST116') {
                            setTimeout(fetchUserData, 1000);
                        } else {
                            console.error('Error fetching user data:', error);
                            setUsersRole('NotSat');
                        }
                    }
                }
            };

            fetchUserData();

            // Realtime subscription for user data updates (INSERT and UPDATE)
            const channel = supabase
                .channel(`public:users:uid=eq.${user.id}`)
                .on(
                    'postgres_changes',
                    { event: '*', schema: 'public', table: 'users', filter: `uid=eq.${user.id}` },
                    payload => {
                        if (isMounted) {
                            const data = payload.new as IndividualsData | InstitutionsData;
                            if (data) {
                                if (data.role === 'Individual') {
                                    setUsersRole('Individual');
                                } else if (data.role === 'Institution') {
                                    setUsersRole('Institution');
                                }
                                setUsersData(data);
                            }
                        }
                    },
                )
                .subscribe();

            return () => {
                isMounted = false;
                channel.unsubscribe();
            };
        } else {
            setUser(null);
            setUsersData(null);
            setUsersRole('NotSat');
        }
    }, [user]);
    if (initializing) {
        return null;
    }
    // console.log(user);
    return (
        <ErrorBoundary>
            <NavigationContainer>
                {user !== null ? (
                    usersRole === 'NotSat' ? (
                        <LoadingScreen />
                    ) : (
                        <UsersContext.Provider value={{ value: usersData, setValue: setUsersData }}>
                            {usersRole === 'Individual' && <IndividualTabs />}
                            {usersRole === 'Institution' && <InstitutionsTabs />}
                        </UsersContext.Provider>
                    )
                ) : (
                    <AuthStacks />
                )}
            </NavigationContainer>
        </ErrorBoundary>
    );
}

export default App;
