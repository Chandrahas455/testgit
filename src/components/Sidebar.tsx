import { FileText, Users, DollarSign, FileCheck, Award } from 'lucide-react';
import { useFormContext } from '@/contexts/FormContext';
import { cn } from '@/lib/utils';

const services = [
  { id: 'ews', name: 'EWS Certificate', icon: FileText },
  { id: 'family', name: 'Family Member Certificate', icon: Users },
  { id: 'income', name: 'Income Certificate', icon: DollarSign },
  { id: 'integrated', name: 'Integrated Certificate', icon: FileCheck },
  { id: 'obc', name: 'OBC Certificate', icon: Award },
];

export const Sidebar = () => {
  const { currentService, setCurrentService, setActiveTab } = useFormContext();

  const handleServiceClick = (serviceId: string) => {
    setCurrentService(serviceId);
    setActiveTab('basic');
  };

  return (
    <aside className="w-72 bg-sidebar h-screen sticky top-0 flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-xl font-bold text-sidebar-foreground">AP Seva Portal</h1>
        <p className="text-sm text-sidebar-foreground/80 mt-1">Citizen Services</p>
      </div>
      
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-2">
          {services.map((service) => {
            const Icon = service.icon;
            const isActive = currentService === service.id;
            
            return (
              <li key={service.id}>
                <button
                  onClick={() => handleServiceClick(service.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                    "hover:bg-sidebar-accent",
                    isActive && "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-sm font-medium">{service.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <p className="text-xs text-sidebar-foreground/60 text-center">
          © Government of Andhra Pradesh
        </p>
      </div>
    </aside>
  );
};
