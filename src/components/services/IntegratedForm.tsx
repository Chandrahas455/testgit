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

export const IntegratedForm = () => {
  const [formData, setFormData] = useState({
    certificateType: '',
    religion: '',
    caste: '',
    subCaste: '',
    nativeDistrict: '',
    nativeMandal: '',
    nativeVillage: '',
    educationalQualification: '',
    incomeDetails: '',
    occupation: '',
    rationCardNo: '',
    fatherName: '',
    fatherOccupation: '',
    fatherAddress: '',
    reasonForApplying: '',
  });
  const [declaration, setDeclaration] = useState(false);

  const handleSubmit = () => {
    toast.success('Application Submitted Successfully (Simulation Only)', {
      description: 'Your Integrated Certificate application has been received.',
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
        <h3 className="text-lg font-semibold text-foreground">Integrated Certificate Application</h3>
        <p className="text-sm text-muted-foreground">
          Combined certificate for Community / Nativity / DOB
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>
              Certificate Type <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.certificateType}
              onValueChange={(value) => setFormData({ ...formData, certificateType: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="community">Community Certificate</SelectItem>
                <SelectItem value="nativity">Nativity Certificate</SelectItem>
                <SelectItem value="dob">Date of Birth Certificate</SelectItem>
                <SelectItem value="combined">Combined Certificate</SelectItem>
              </SelectContent>
            </Select>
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
              placeholder="Enter caste"
            />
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
            <Label htmlFor="native-district">
              Native District <span className="text-destructive">*</span>
            </Label>
            <Input
              id="native-district"
              value={formData.nativeDistrict}
              onChange={(e) => setFormData({ ...formData, nativeDistrict: e.target.value })}
              placeholder="Enter native district"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="native-mandal">
              Native Mandal <span className="text-destructive">*</span>
            </Label>
            <Input
              id="native-mandal"
              value={formData.nativeMandal}
              onChange={(e) => setFormData({ ...formData, nativeMandal: e.target.value })}
              placeholder="Enter native mandal"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="native-village">
              Native Village / Ward <span className="text-destructive">*</span>
            </Label>
            <Input
              id="native-village"
              value={formData.nativeVillage}
              onChange={(e) => setFormData({ ...formData, nativeVillage: e.target.value })}
              placeholder="Enter native village/ward"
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

          <div className="space-y-2">
            <Label htmlFor="income">
              Income Details
            </Label>
            <Input
              id="income"
              value={formData.incomeDetails}
              onChange={(e) => setFormData({ ...formData, incomeDetails: e.target.value })}
              placeholder="Enter income details (optional)"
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
              Ration Card No
            </Label>
            <Input
              id="ration-card"
              value={formData.rationCardNo}
              onChange={(e) => setFormData({ ...formData, rationCardNo: e.target.value })}
              placeholder="Enter ration card number (optional)"
            />
          </div>
        </div>

        <div className="space-y-4 mt-6">
          <h4 className="text-md font-semibold text-foreground">Father / Guardian Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="father-name">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="father-name"
                value={formData.fatherName}
                onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                placeholder="Enter father/guardian name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="father-occupation">
                Occupation <span className="text-destructive">*</span>
              </Label>
              <Input
                id="father-occupation"
                value={formData.fatherOccupation}
                onChange={(e) => setFormData({ ...formData, fatherOccupation: e.target.value })}
                placeholder="Enter occupation"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="father-address">
                Address <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="father-address"
                value={formData.fatherAddress}
                onChange={(e) => setFormData({ ...formData, fatherAddress: e.target.value })}
                placeholder="Enter complete address"
                rows={2}
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="reason">
            Reason for Applying <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="reason"
            value={formData.reasonForApplying}
            onChange={(e) => setFormData({ ...formData, reasonForApplying: e.target.value })}
            placeholder="E.g., For Education Purpose, For Employment, etc."
            rows={3}
          />
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-md font-semibold text-foreground">Required Documents</h4>
        <FileUpload label="Upload Caste Certificate (issued to family members)" multiple={false} />
        <FileUpload label="Upload SSC Marks Memo / DOB Extract / Transfer Certificate" multiple={false} />
        <FileUpload label="Upload Study Certificate (1-10th) / DOB Certificate" multiple={false} />
        <FileUpload label="Upload Ration Card / EPIC Card / Aadhaar Card" multiple={false} />
        <FileUpload label="Upload Schedule I to IV (if applicable)" multiple={false} />
        <FileUpload label="Upload Additional Documents (if any)" />
      </div>

      <div className="flex items-start space-x-2 p-4 border border-border rounded-lg bg-muted/50">
        <Checkbox
          id="declaration"
          checked={declaration}
          onCheckedChange={(checked) => setDeclaration(checked as boolean)}
        />
        <Label htmlFor="declaration" className="text-sm leading-relaxed cursor-pointer">
          I hereby declare that the information provided is true and correct to the best of my knowledge.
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
        formType="integrated"
        formData={formData}
        onFieldUpdate={handleFieldUpdate}
      />
    </div>
  );
};
