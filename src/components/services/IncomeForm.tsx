import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Chatbot } from '@/components/Chatbot';

export const IncomeForm = () => {
  const [formData, setFormData] = useState({
    annualIncome: '',
    sourceOfIncome: '',
    employmentDetails: '',
  });

  const handleSubmit = () => {
    toast.success('Application Submitted Successfully (Simulation Only)', {
      description: 'Your Income Certificate application has been received.',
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
        <h3 className="text-lg font-semibold text-foreground">Income Certificate Application</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="annual-income">
              Annual Income (₹) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="annual-income"
              value={formData.annualIncome}
              onChange={(e) => setFormData({ ...formData, annualIncome: e.target.value })}
              placeholder="Enter annual income"
            />
          </div>

          <div className="space-y-2">
            <Label>
              Source of Income <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.sourceOfIncome}
              onValueChange={(value) => setFormData({ ...formData, sourceOfIncome: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employment">Employment</SelectItem>
                <SelectItem value="business">Business</SelectItem>
                <SelectItem value="agriculture">Agriculture</SelectItem>
                <SelectItem value="pension">Pension</SelectItem>
                <SelectItem value="others">Others</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="employment-details">
              Employment Details (Optional)
            </Label>
            <Textarea
              id="employment-details"
              value={formData.employmentDetails}
              onChange={(e) => setFormData({ ...formData, employmentDetails: e.target.value })}
              placeholder="Provide details about your employment or income source"
              rows={4}
            />
          </div>
        </div>
      </div>

      <FileUpload label="Upload Income Tax Return / Pay Slip" multiple={false} />
      <FileUpload />

      <div className="flex justify-end pt-6 border-t">
        <Button onClick={handleSubmit} size="lg">
          Submit Application
        </Button>
      </div>

      {/* Chatbot Assistant */}
      <Chatbot
        formType="income"
        formData={formData}
        onFieldUpdate={handleFieldUpdate}
      />
    </div>
  );
};
