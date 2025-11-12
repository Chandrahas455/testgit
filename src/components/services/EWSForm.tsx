import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Chatbot } from '@/components/Chatbot';

export const EWSForm = () => {
  const [formData, setFormData] = useState({
    annualIncome: '',
    occupation: '',
    dependents: '',
    residentialStatus: '',
  });

  const handleSubmit = () => {
    toast.success('Application Submitted Successfully (Simulation Only)', {
      description: 'Your EWS Certificate application has been received.',
    });
  };

  const handleFieldUpdate = (fieldName: string, value: any) => {
    setFormData((prevData) => {
      if (fieldName in prevData) {
        toast.success(`Updated ${fieldName}`, {
          description: `Set to: ${value}`,
        });
        return { ...prevData, [fieldName]: value };
      }
      return prevData;
    });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-foreground">EWS Certificate Application</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="annual-income">
              Annual Family Income (₹) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="annual-income"
              value={formData.annualIncome}
              onChange={(e) => setFormData({ ...formData, annualIncome: e.target.value })}
              placeholder="Enter annual income"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="occupation">
              Occupation of Applicant <span className="text-destructive">*</span>
            </Label>
            <Input
              id="occupation"
              value={formData.occupation}
              onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
              placeholder="Enter occupation"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dependents">
              Number of Dependents <span className="text-destructive">*</span>
            </Label>
            <Input
              id="dependents"
              value={formData.dependents}
              onChange={(e) => setFormData({ ...formData, dependents: e.target.value })}
              placeholder="Enter number"
            />
          </div>

          <div className="space-y-2">
            <Label>
              Residential Status <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.residentialStatus}
              onValueChange={(value) => setFormData({ ...formData, residentialStatus: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="own">Own</SelectItem>
                <SelectItem value="rented">Rented</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <FileUpload label="Upload Income Proof" multiple={false} />
      <FileUpload />

      <div className="flex justify-end pt-6 border-t">
        <Button onClick={handleSubmit} size="lg">
          Submit Application
        </Button>
      </div>

      {/* Chatbot Assistant */}
      <Chatbot
        formType="ews"
        formData={formData}
        onFieldUpdate={handleFieldUpdate}
      />
    </div>
  );
};
