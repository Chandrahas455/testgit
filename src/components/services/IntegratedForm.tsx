import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export const IntegratedForm = () => {
  const [formData, setFormData] = useState({
    casteCategory: '',
    subCaste: '',
    annualIncome: '',
  });

  const handleSubmit = () => {
    toast.success('Application Submitted Successfully (Simulation Only)', {
      description: 'Your Integrated Certificate application has been received.',
    });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Integrated Certificate Application</h3>
        <p className="text-sm text-muted-foreground">
          Combined certificate for Caste, Income, and Residence
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>
              Caste Category <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.casteCategory}
              onValueChange={(value) => setFormData({ ...formData, casteCategory: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sc">SC (Scheduled Caste)</SelectItem>
                <SelectItem value="st">ST (Scheduled Tribe)</SelectItem>
                <SelectItem value="bc">BC (Backward Class)</SelectItem>
                <SelectItem value="oc">OC (Other Caste)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sub-caste">
              Sub-Caste <span className="text-destructive">*</span>
            </Label>
            <Input
              id="sub-caste"
              value={formData.subCaste}
              onChange={(e) => setFormData({ ...formData, subCaste: e.target.value })}
              placeholder="Enter sub-caste"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="annual-income">
              Annual Family Income (₹) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="annual-income"
              type="number"
              value={formData.annualIncome}
              onChange={(e) => setFormData({ ...formData, annualIncome: e.target.value })}
              placeholder="Enter annual income"
            />
          </div>
        </div>
      </div>

      <FileUpload label="Upload Proof of Residence" multiple={false} />
      <FileUpload label="Upload Caste Proof" multiple={false} />
      <FileUpload />

      <div className="flex justify-end pt-6 border-t">
        <Button onClick={handleSubmit} size="lg">
          Submit Application
        </Button>
      </div>
    </div>
  );
};
