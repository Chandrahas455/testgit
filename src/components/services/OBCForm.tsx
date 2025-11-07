import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export const OBCForm = () => {
  const [formData, setFormData] = useState({
    community: '',
    casteCategory: '',
    annualIncome: '',
  });

  const handleSubmit = () => {
    toast.success('Application Submitted Successfully (Simulation Only)', {
      description: 'Your OBC Certificate application has been received.',
    });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-foreground">OBC Certificate Application</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="community">
              Community <span className="text-destructive">*</span>
            </Label>
            <Input
              id="community"
              value={formData.community}
              onChange={(e) => setFormData({ ...formData, community: e.target.value })}
              placeholder="Enter community"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="caste-category">
              Caste Category <span className="text-destructive">*</span>
            </Label>
            <Input
              id="caste-category"
              value={formData.casteCategory}
              onChange={(e) => setFormData({ ...formData, casteCategory: e.target.value })}
              placeholder="Enter caste category"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="annual-income">
              Annual Income (₹) <span className="text-destructive">*</span>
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

      <FileUpload label="Upload Caste Proof" multiple={false} />
      <FileUpload label="Upload Residence Proof" multiple={false} />
      <FileUpload />

      <div className="flex justify-end pt-6 border-t">
        <Button onClick={handleSubmit} size="lg">
          Submit Application
        </Button>
      </div>
    </div>
  );
};
