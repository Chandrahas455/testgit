import { useFormContext } from '@/contexts/FormContext';
import { cn } from '@/lib/utils';

export const FormTabs = () => {
  const { activeTab, setActiveTab } = useFormContext();

  const tabs = [
    { id: 'basic', label: 'Basic Details' },
    { id: 'application', label: 'Application Form' },
  ];

  return (
    <div className="border-b border-border bg-card">
      <nav className="flex gap-1 px-6" aria-label="Form tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-6 py-4 text-sm font-medium transition-colors relative",
              "hover:text-primary",
              activeTab === tab.id
                ? "text-primary"
                : "text-muted-foreground"
            )}
          >
            {tab.label}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        ))}
      </nav>
    </div>
  );
};
