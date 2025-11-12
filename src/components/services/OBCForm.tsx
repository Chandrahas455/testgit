import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Chatbot } from '@/components/Chatbot';

export const OBCForm = () => {
  const [formData, setFormData] = useState({
    applicantName: '',
    fatherName: '',
    motherName: '',
    religion: '',
    caste: '',
    subCaste: '',
    community: '',
    annualIncome: '',
    occupation: '',
    rationCardNo: '',
    educationalQualification: '',
    permanentAddress: '',
    presentAddress: '',
    purpose: '',
  });
  const [declaration, setDeclaration] = useState(false);

  const handleSubmit = () => {
    toast.success('Application Submitted Successfully (Simulation Only)', {
      description: 'Your OBC Certificate application has been received.',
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
        <h3 className="text-lg font-semibold text-foreground">OBC Certificate Application</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="applicant-name">
              Applicant's Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="applicant-name"
              value={formData.applicantName}
              onChange={(e) => setFormData({ ...formData, applicantName: e.target.value })}
              placeholder="As per Aadhaar / records"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="father-name">
              Father's / Guardian's Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="father-name"
              value={formData.fatherName}
              onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
              placeholder="Enter father/guardian name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mother-name">
              Mother's Name
            </Label>
            <Input
              id="mother-name"
              value={formData.motherName}
              onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
              placeholder="Enter mother's name (optional)"
            />
          </div>

          <div className="space-y-2">
            <Label>
              Religion <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.religion}
              onValueChange={(value) => setFormData({ ...formData, religion: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select religion" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hindu">Hindu</SelectItem>
                <SelectItem value="muslim">Muslim</SelectItem>
                <SelectItem value="christian">Christian</SelectItem>
                <SelectItem value="sikh">Sikh</SelectItem>
                <SelectItem value="buddhist">Buddhist</SelectItem>
                <SelectItem value="jain">Jain</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="caste">
              Caste <span className="text-destructive">*</span>
            </Label>
            <Input
              id="caste"
              value={formData.caste}
              onChange={(e) => setFormData({ ...formData, caste: e.target.value })}
              placeholder="Must be OBC listed"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sub-caste">
              Sub-Caste / Group <span className="text-destructive">*</span>
            </Label>
            <Input
              id="sub-caste"
              value={formData.subCaste}
              onChange={(e) => setFormData({ ...formData, subCaste: e.target.value })}
              placeholder="Enter specific OBC subgroup"
            />
          </div>

          <div className="space-y-2">
            <Label>
              Community <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.community}
              onValueChange={(value) => setFormData({ ...formData, community: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select community" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hindu">Hindu</SelectItem>
                <SelectItem value="muslim">Muslim</SelectItem>
                <SelectItem value="christian">Christian</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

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
            <Label htmlFor="occupation">
              Occupation
            </Label>
            <Input
              id="occupation"
              value={formData.occupation}
              onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
              placeholder="Enter occupation (optional)"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ration-card">
              Ration Card No / Rice Card No
            </Label>
            <Input
              id="ration-card"
              value={formData.rationCardNo}
              onChange={(e) => setFormData({ ...formData, rationCardNo: e.target.value })}
              placeholder="Enter card number (optional)"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="education">
              Educational Qualification
            </Label>
            <Input
              id="education"
              value={formData.educationalQualification}
              onChange={(e) => setFormData({ ...formData, educationalQualification: e.target.value })}
              placeholder="Enter qualification (optional)"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="permanent-address">
              Permanent Address <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="permanent-address"
              value={formData.permanentAddress}
              onChange={(e) => setFormData({ ...formData, permanentAddress: e.target.value })}
              placeholder="Enter complete permanent address"
              rows={2}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="present-address">
              Present Address <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="present-address"
              value={formData.presentAddress}
              onChange={(e) => setFormData({ ...formData, presentAddress: e.target.value })}
              placeholder="Enter complete present address"
              rows={2}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="purpose">
              Purpose of Certificate <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="purpose"
              value={formData.purpose}
              onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
              placeholder="E.g., Employment, Education, Scholarship, etc."
              rows={2}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-md font-semibold text-foreground">Required Documents</h4>
        <FileUpload label="Upload Ration Card / EPIC Card / Aadhaar Card" multiple={false} />
        <FileUpload label="Upload Father/Mother Property Particulars" multiple={false} />
        <FileUpload label="Upload Employment Particulars / Income Tax Returns" multiple={false} />
        <FileUpload label="Upload Additional Documents (if any)" />
      </div>

      <div className="flex items-start space-x-2 p-4 border border-border rounded-lg bg-muted/50">
        <Checkbox
          id="declaration"
          checked={declaration}
          onCheckedChange={(checked) => setDeclaration(checked as boolean)}
        />
        <Label htmlFor="declaration" className="text-sm leading-relaxed cursor-pointer">
          I hereby declare that the information is true and correct to the best of my knowledge.
          <span className="text-destructive ml-1">*</span>
        </Label>
      </div>

      <div className="flex justify-end pt-6 border-t">
        <Button onClick={handleSubmit} size="lg">
          Submit Application
        </Button>
      </div>

      {/* Chatbot Assistant */}
      <Chatbot
        formType="obc"
        formData={formData}
        onFieldUpdate={handleFieldUpdate}
      />
    </div>
  );
};
