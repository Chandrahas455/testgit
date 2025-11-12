import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Chatbot } from '@/components/Chatbot';

interface FamilyMember {
  id: string;
  name: string;
  age: string;
  gender: string;
  relation: string;
  aadhaar: string;
}

export const FamilyForm = () => {
  const [formData, setFormData] = useState({
    deceasedName: '',
    relationWithDeceased: '',
    rationCardNo: '',
    incomeSource: '',
    deathCertificateNo: '',
    dateOfDeath: '',
    purpose: '',
  });
  const [declaration, setDeclaration] = useState(false);
  const [members, setMembers] = useState<FamilyMember[]>([
    { id: '1', name: '', age: '', gender: '', relation: '', aadhaar: '' },
  ]);

  const addMember = () => {
    setMembers([
      ...members,
      { id: Date.now().toString(), name: '', age: '', gender: '', relation: '', aadhaar: '' },
    ]);
  };

  const removeMember = (id: string) => {
    setMembers(members.filter((m) => m.id !== id));
  };

  const updateMember = (id: string, field: keyof FamilyMember, value: string) => {
    setMembers(members.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
  };

  const handleSubmit = () => {
    toast.success('Application Submitted Successfully (Simulation Only)', {
      description: 'Your Family Member Certificate application has been received.',
    });
  };

  const handleFieldUpdate = (fieldName: string, value: any) => {
    // Update the form data based on field name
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
        <h3 className="text-lg font-semibold text-foreground">Family Member Certificate Application</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="deceased-name">
              Deceased Person's Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="deceased-name"
              value={formData.deceasedName}
              onChange={(e) => setFormData({ ...formData, deceasedName: e.target.value })}
              placeholder="Enter deceased person's name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="relation-deceased">
              Relationship of Applicant with Deceased <span className="text-destructive">*</span>
            </Label>
            <Input
              id="relation-deceased"
              value={formData.relationWithDeceased}
              onChange={(e) => setFormData({ ...formData, relationWithDeceased: e.target.value })}
              placeholder="Enter relationship"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="death-cert-no">
              Death Certificate No <span className="text-destructive">*</span>
            </Label>
            <Input
              id="death-cert-no"
              value={formData.deathCertificateNo}
              onChange={(e) => setFormData({ ...formData, deathCertificateNo: e.target.value })}
              placeholder="Enter death certificate number"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date-of-death">
              Date of Death <span className="text-destructive">*</span>
            </Label>
            <Input
              id="date-of-death"
              type="date"
              value={formData.dateOfDeath}
              onChange={(e) => setFormData({ ...formData, dateOfDeath: e.target.value })}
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
              placeholder="Enter ration card number (optional)"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="income-source">
              Income Source
            </Label>
            <Input
              id="income-source"
              value={formData.incomeSource}
              onChange={(e) => setFormData({ ...formData, incomeSource: e.target.value })}
              placeholder="Enter income source (optional)"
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
              placeholder="E.g., For pension, succession, record update etc."
              rows={3}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-md font-semibold text-foreground">Family Members</h4>
          <Button type="button" variant="outline" size="sm" onClick={addMember}>
            <Plus className="h-4 w-4 mr-2" />
            Add Member
          </Button>
        </div>

        {members.map((member, index) => (
          <div key={member.id} className="p-4 border border-border rounded-lg bg-card space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Member {index + 1}</span>
              {members.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeMember(member.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name <span className="text-destructive">*</span></Label>
                <Input
                  value={member.name}
                  onChange={(e) => updateMember(member.id, 'name', e.target.value)}
                  placeholder="Enter name"
                />
              </div>

              <div className="space-y-2">
                <Label>Age <span className="text-destructive">*</span></Label>
                <Input
                  value={member.age}
                  onChange={(e) => updateMember(member.id, 'age', e.target.value)}
                  placeholder="Enter age"
                />
              </div>

              <div className="space-y-2">
                <Label>Gender <span className="text-destructive">*</span></Label>
                <Select
                  value={member.gender}
                  onValueChange={(value) => updateMember(member.id, 'gender', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Relation <span className="text-destructive">*</span></Label>
                <Input
                  value={member.relation}
                  onChange={(e) => updateMember(member.id, 'relation', e.target.value)}
                  placeholder="Enter relation"
                />
              </div>

              <div className="space-y-2">
                <Label>Aadhaar Number</Label>
                <Input
                  value={member.aadhaar}
                  onChange={(e) => updateMember(member.id, 'aadhaar', e.target.value)}
                  placeholder="Enter Aadhaar (if available)"
                  maxLength={12}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <h4 className="text-md font-semibold text-foreground">Required Documents</h4>
        <FileUpload label="Upload Notarized Affidavit (Name, Age, Relationship)" multiple={false} />
        <FileUpload label="Upload Relationship Document (Ration Card/Voter ID/Passport/Aadhaar)" multiple={false} />
        <FileUpload label="Upload Death Certificate / FIR" multiple={false} />
        <FileUpload label="Upload Additional Documents (if any)" />
      </div>

      <div className="flex items-start space-x-2 p-4 border border-border rounded-lg bg-muted/50">
        <Checkbox
          id="declaration"
          checked={declaration}
          onCheckedChange={(checked) => setDeclaration(checked as boolean)}
        />
        <Label htmlFor="declaration" className="text-sm leading-relaxed cursor-pointer">
          I hereby declare that the details provided are true and correct to the best of my knowledge.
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
        formType="family"
        formData={{...formData, familyMembers: members}}
        onFieldUpdate={handleFieldUpdate}
      />
    </div>
  );
};
