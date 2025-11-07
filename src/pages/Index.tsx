import { FormProvider, useFormContext } from '@/contexts/FormContext';
import { Sidebar } from '@/components/Sidebar';
import { FormTabs } from '@/components/FormTabs';
import { BasicDetailsForm } from '@/components/BasicDetailsForm';
import { EWSForm } from '@/components/services/EWSForm';
import { FamilyForm } from '@/components/services/FamilyForm';
import { IncomeForm } from '@/components/services/IncomeForm';
import { IntegratedForm } from '@/components/services/IntegratedForm';
import { OBCForm } from '@/components/services/OBCForm';

const serviceNames: Record<string, string> = {
  ews: 'EWS Certificate',
  family: 'Family Member Certificate',
  income: 'Income Certificate',
  integrated: 'Integrated Certificate',
  obc: 'OBC Certificate',
};

const MainContent = () => {
  const { currentService, activeTab } = useFormContext();

  const renderApplicationForm = () => {
    switch (currentService) {
      case 'ews':
        return <EWSForm />;
      case 'family':
        return <FamilyForm />;
      case 'income':
        return <IncomeForm />;
      case 'integrated':
        return <IntegratedForm />;
      case 'obc':
        return <OBCForm />;
      default:
        return <EWSForm />;
    }
  };

  return (
    <main className="flex-1 overflow-y-auto">
      <div className="bg-card border-b border-border px-6 py-4">
        <h2 className="text-2xl font-bold text-foreground">
          {serviceNames[currentService]}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Complete the form below to apply for this certificate
        </p>
      </div>

      <FormTabs />

      <div className="p-6">
        <div className="max-w-5xl mx-auto bg-card rounded-lg border border-border p-8">
          {activeTab === 'basic' ? <BasicDetailsForm /> : renderApplicationForm()}
        </div>
      </div>
    </main>
  );
};

const Index = () => {
  return (
    <FormProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar />
        <MainContent />
      </div>
    </FormProvider>
  );
};

export default Index;
