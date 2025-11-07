import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface FamilyMember {
  id: string;
  name: string;
  age: string;
  gender: string;
  relation: string;
}

export const FamilyForm = () => {
  const [headOfFamily, setHeadOfFamily] = useState('');
  const [relationWithHead, setRelationWithHead] = useState('');
  const [members, setMembers] = useState<FamilyMember[]>([
    { id: '1', name: '', age: '', gender: '', relation: '' },
  ]);

  const addMember = () => {
    setMembers([
      ...members,
      { id: Date.now().toString(), name: '', age: '', gender: '', relation: '' },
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

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Family Member Certificate Application</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="head-of-family">
              Head of Family Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="head-of-family"
              value={headOfFamily}
              onChange={(e) => setHeadOfFamily(e.target.value)}
              placeholder="Enter name"
            />
          </div>

          <div className="space-y-2">
            <Label>
              Relation with Head of Family <span className="text-destructive">*</span>
            </Label>
            <Select value={relationWithHead} onValueChange={setRelationWithHead}>
              <SelectTrigger>
                <SelectValue placeholder="Select relation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="self">Self</SelectItem>
                <SelectItem value="spouse">Spouse</SelectItem>
                <SelectItem value="son">Son</SelectItem>
                <SelectItem value="daughter">Daughter</SelectItem>
                <SelectItem value="parent">Parent</SelectItem>
                <SelectItem value="sibling">Sibling</SelectItem>
              </SelectContent>
            </Select>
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
                  type="number"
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
            </div>
          </div>
        ))}
      </div>

      <FileUpload label="Upload Family Ration Card Copy" multiple={false} />
      <FileUpload />

      <div className="flex justify-end pt-6 border-t">
        <Button onClick={handleSubmit} size="lg">
          Submit Application
        </Button>
      </div>
    </div>
  );
};
