import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface BasicDetails {
  aadhaarNumber: string;
  citizenName: string;
  fatherHusbandName: string;
  gender: string;
  dateOfBirth: Date | undefined;
  caste: string;
  religion: string;
  qualification: string;
  maritalStatus: string;
  mobileNumber: string;
  email: string;
  permanentAddress: {
    doorNoStreet: string;
    district: string;
    mandal: string;
    villageWard: string;
    pinCode: string;
    postalOffice: string;
    postalVillage: string;
  };
  presentAddress: {
    sameAsPermanent: boolean;
    doorNoStreet: string;
    district: string;
    mandal: string;
    villageWard: string;
    pinCode: string;
    postalOffice: string;
    postalVillage: string;
  };
}

interface FormContextType {
  basicDetails: BasicDetails;
  setBasicDetails: React.Dispatch<React.SetStateAction<BasicDetails>>;
  currentService: string;
  setCurrentService: (service: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const FormContext = createContext<FormContextType | undefined>(undefined);

const initialBasicDetails: BasicDetails = {
  aadhaarNumber: '',
  citizenName: '',
  fatherHusbandName: '',
  gender: '',
  dateOfBirth: undefined,
  caste: '',
  religion: '',
  qualification: '',
  maritalStatus: '',
  mobileNumber: '',
  email: '',
  permanentAddress: {
    doorNoStreet: '',
    district: '',
    mandal: '',
    villageWard: '',
    pinCode: '',
    postalOffice: '',
    postalVillage: '',
  },
  presentAddress: {
    sameAsPermanent: false,
    doorNoStreet: '',
    district: '',
    mandal: '',
    villageWard: '',
    pinCode: '',
    postalOffice: '',
    postalVillage: '',
  },
};

export const FormProvider = ({ children }: { children: ReactNode }) => {
  const [basicDetails, setBasicDetails] = useState<BasicDetails>(initialBasicDetails);
  const [currentService, setCurrentService] = useState<string>('ews');
  const [activeTab, setActiveTab] = useState<string>('basic');

  return (
    <FormContext.Provider
      value={{
        basicDetails,
        setBasicDetails,
        currentService,
        setCurrentService,
        activeTab,
        setActiveTab,
      }}
    >
      {children}
    </FormContext.Provider>
  );
};

export const useFormContext = () => {
  const context = useContext(FormContext);
  if (context === undefined) {
    throw new Error('useFormContext must be used within a FormProvider');
  }
  return context;
};
