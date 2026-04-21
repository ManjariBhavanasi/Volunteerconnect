import React, { Dispatch } from 'react';
import { IndividualsData, InstitutionsData } from '../../types';
interface UsersContextProps {
    value: IndividualsData | InstitutionsData | null;
    setValue: Dispatch<React.SetStateAction<IndividualsData | InstitutionsData | null>>;
}
export const UsersContext = React.createContext<UsersContextProps>({
    value: null,
    setValue: () => {},
});
