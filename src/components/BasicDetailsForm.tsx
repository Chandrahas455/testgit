import { useState } from 'react';
import { useFormContext } from '@/contexts/FormContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { CalendarIcon, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Chatbot } from '@/components/Chatbot';
import { prefillFromAadhaar } from '@/services/api';

export const BasicDetailsForm = () => {
  const { basicDetails, setBasicDetails, setActiveTab } = useFormContext();
  const [isPrefilling, setIsPrefilling] = useState(false);

  // Prepare form data for chatbot
  const formDataForChatbot = {
    fullName: basicDetails.citizenName || '',
    fatherName: basicDetails.fatherHusbandName || '',
    gender: basicDetails.gender || '',
    dateOfBirth: basicDetails.dateOfBirth ? format(basicDetails.dateOfBirth, 'yyyy-MM-dd') : '',
    caste: basicDetails.caste || '',
    religion: basicDetails.religion || '',
    qualification: basicDetails.qualification || '',
    maritalStatus: basicDetails.maritalStatus || '',
    mobileNumber: basicDetails.mobileNumber || '',
    emailAddress: basicDetails.email || '',
    aadhaarNumber: basicDetails.aadhaarNumber || '',
    permanentDoorNo: basicDetails.permanentAddress.doorNoStreet || '',
    permanentDistrict: basicDetails.permanentAddress.district || '',
    permanentMandal: basicDetails.permanentAddress.mandal || '',
    permanentVillage: basicDetails.permanentAddress.villageWard || '',
    permanentPincode: basicDetails.permanentAddress.pinCode || '',
    permanentPostalOffice: basicDetails.permanentAddress.postalOffice || '',
    permanentPostalVillage: basicDetails.permanentAddress.postalVillage || '',
    presentDoorNo: basicDetails.presentAddress.doorNoStreet || '',
    presentDistrict: basicDetails.presentAddress.district || '',
    presentMandal: basicDetails.presentAddress.mandal || '',
    presentVillage: basicDetails.presentAddress.villageWard || '',
    presentPincode: basicDetails.presentAddress.pinCode || '',
    presentPostalOffice: basicDetails.presentAddress.postalOffice || '',
    presentPostalVillage: basicDetails.presentAddress.postalVillage || '',
  };

  // Define form schema for chatbot
  const formSchemaForChatbot = [
    { name: 'fullName', label: 'Full name as per Aadhaar', type: 'text', required: true },
    { name: 'fatherName', label: "Father's/Husband's full name", type: 'text', required: true },
    { name: 'gender', label: 'Gender', type: 'select', required: true, options: ['male', 'female', 'other'] },
    { name: 'dateOfBirth', label: 'Date of birth', type: 'date', required: true },
    { name: 'caste', label: 'Caste', type: 'text', required: true },
    { name: 'religion', label: 'Religion', type: 'select', required: true, options: ['hindu', 'muslim', 'christian', 'sikh', 'buddhist', 'jain', 'other'] },
    { name: 'qualification', label: 'Educational qualification', type: 'select', required: true, options: ['below 10th', '10th pass', '12th pass', 'graduate', 'post graduate'] },
    { name: 'maritalStatus', label: 'Marital status', type: 'select', required: true, options: ['single', 'married', 'divorced', 'widowed'] },
    { name: 'mobileNumber', label: '10-digit mobile number', type: 'number', required: true },
    { name: 'emailAddress', label: 'Email address', type: 'email', required: false },
    { name: 'aadhaarNumber', label: '12-digit Aadhaar number', type: 'number', required: true },
    { name: 'permanentDoorNo', label: 'Permanent address - Door/House number', type: 'text', required: true },
    { name: 'permanentDistrict', label: 'Permanent address - District', type: 'text', required: true },
    { name: 'permanentMandal', label: 'Permanent address - Mandal', type: 'text', required: true },
    { name: 'permanentVillage', label: 'Permanent address - Village/Town', type: 'text', required: true },
    { name: 'permanentPincode', label: 'Permanent address - 6-digit Pincode', type: 'number', required: true },
    { name: 'presentDoorNo', label: 'Present address - Door/House number', type: 'text', required: true },
    { name: 'presentDistrict', label: 'Present address - District', type: 'text', required: true },
    { name: 'presentMandal', label: 'Present address - Mandal', type: 'text', required: true },
    { name: 'presentVillage', label: 'Present address - Village/Town', type: 'text', required: true },
    { name: 'presentPincode', label: 'Present address - 6-digit Pincode', type: 'number', required: true },
  ];

  const handlePrefill = async () => {
    // Validate Aadhaar number
    if (!basicDetails.aadhaarNumber || basicDetails.aadhaarNumber.length !== 12) {
      toast.error('Please enter a valid 12-digit Aadhaar number');
      return;
    }

    setIsPrefilling(true);
    try {
      const aadhaarData = await prefillFromAadhaar(basicDetails.aadhaarNumber);

      // Map API response to form fields
      setBasicDetails({
        ...basicDetails,
        citizenName: aadhaarData.name,
        fatherHusbandName: aadhaarData.father_name || '',
        gender: aadhaarData.gender.toLowerCase(),
        dateOfBirth: new Date(aadhaarData.dob),
        caste: aadhaarData.caste,
        religion: aadhaarData.religion || '',
        qualification: aadhaarData.Qualification || '',
        maritalStatus: aadhaarData.Marital_status?.toLowerCase() || '',
        mobileNumber: aadhaarData.mobile,
        permanentAddress: {
          ...basicDetails.permanentAddress,
          doorNoStreet: aadhaarData.address.street
            ? `${aadhaarData.address.door_no}, ${aadhaarData.address.street}`
            : aadhaarData.address.door_no,
          district: aadhaarData.address.district,
          mandal: aadhaarData.address.mandal,
          villageWard: aadhaarData.address.village,
          pinCode: aadhaarData.address.pincode,
          postalOffice: aadhaarData.address.Postal_Office || '',
          postalVillage: aadhaarData.address.Postal_Village || '',
        },
      });

      toast.success('Details prefilled from Aadhaar successfully!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch Aadhaar details');
    } finally {
      setIsPrefilling(false);
    }
  };

  const handleSameAddressChange = (checked: boolean) => {
    if (checked) {
      setBasicDetails({
        ...basicDetails,
        presentAddress: {
          ...basicDetails.permanentAddress,
          sameAsPermanent: true,
        },
      });
    } else {
      setBasicDetails({
        ...basicDetails,
        presentAddress: {
          ...basicDetails.presentAddress,
          sameAsPermanent: false,
        },
      });
    }
  };

  const handleFieldUpdate = (fieldName: string, value: any) => {
    // Map chatbot field names to form field names using functional updates
    const fieldMapping: Record<string, (prev: any) => any> = {
      fullName: (prev) => ({ ...prev, citizenName: value }),
      fatherName: (prev) => ({ ...prev, fatherHusbandName: value }),
      gender: (prev) => ({ ...prev, gender: value }),
      dateOfBirth: (prev) => ({ ...prev, dateOfBirth: new Date(value) }),
      caste: (prev) => ({ ...prev, caste: value }),
      religion: (prev) => ({ ...prev, religion: value }),
      qualification: (prev) => ({ ...prev, qualification: value }),
      maritalStatus: (prev) => ({ ...prev, maritalStatus: value }),
      mobileNumber: (prev) => ({ ...prev, mobileNumber: value }),
      emailAddress: (prev) => ({ ...prev, email: value }),
      aadhaarNumber: (prev) => ({ ...prev, aadhaarNumber: value }),
      permanentDoorNo: (prev) => ({ ...prev, permanentAddress: { ...prev.permanentAddress, doorNoStreet: value } }),
      permanentDistrict: (prev) => ({ ...prev, permanentAddress: { ...prev.permanentAddress, district: value } }),
      permanentMandal: (prev) => ({ ...prev, permanentAddress: { ...prev.permanentAddress, mandal: value } }),
      permanentVillage: (prev) => ({ ...prev, permanentAddress: { ...prev.permanentAddress, villageWard: value } }),
      permanentPincode: (prev) => ({ ...prev, permanentAddress: { ...prev.permanentAddress, pinCode: value } }),
      presentDoorNo: (prev) => ({ ...prev, presentAddress: { ...prev.presentAddress, doorNoStreet: value } }),
      presentDistrict: (prev) => ({ ...prev, presentAddress: { ...prev.presentAddress, district: value } }),
      presentMandal: (prev) => ({ ...prev, presentAddress: { ...prev.presentAddress, mandal: value } }),
      presentVillage: (prev) => ({ ...prev, presentAddress: { ...prev.presentAddress, villageWard: value } }),
      presentPincode: (prev) => ({ ...prev, presentAddress: { ...prev.presentAddress, pinCode: value } }),
    };

    if (fieldMapping[fieldName]) {
      setBasicDetails((prevDetails) => {
        const updated = fieldMapping[fieldName](prevDetails);
        toast.success(`Updated ${fieldName}`, {
          description: `Set to: ${value}`,
        });
        return updated;
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Personal Information */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Personal Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="aadhaar">
              Aadhaar Number <span className="text-destructive">*</span>
            </Label>
            <div className="flex gap-2">
              <Input
                id="aadhaar"
                value={basicDetails.aadhaarNumber}
                onChange={(e) => setBasicDetails({ ...basicDetails, aadhaarNumber: e.target.value })}
                placeholder="Enter 12-digit Aadhaar"
                maxLength={12}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePrefill}
                disabled={isPrefilling}
              >
                <Sparkles className="h-4 w-4 mr-1" />
                {isPrefilling ? 'Loading...' : 'Prefill'}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="citizenName">
              Citizen Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="citizenName"
              value={basicDetails.citizenName}
              onChange={(e) => setBasicDetails({ ...basicDetails, citizenName: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fatherHusbandName">
              Father/Husband Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="fatherHusbandName"
              value={basicDetails.fatherHusbandName}
              onChange={(e) => setBasicDetails({ ...basicDetails, fatherHusbandName: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Gender <span className="text-destructive">*</span></Label>
            <Select
              value={basicDetails.gender}
              onValueChange={(value) => setBasicDetails({ ...basicDetails, gender: value })}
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
            <Label>Date of Birth <span className="text-destructive">*</span></Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !basicDetails.dateOfBirth && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {basicDetails.dateOfBirth ? format(basicDetails.dateOfBirth, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={basicDetails.dateOfBirth}
                  onSelect={(date) => setBasicDetails({ ...basicDetails, dateOfBirth: date })}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="caste">Caste <span className="text-destructive">*</span></Label>
            <Input
              id="caste"
              value={basicDetails.caste}
              onChange={(e) => setBasicDetails({ ...basicDetails, caste: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Religion <span className="text-destructive">*</span></Label>
            <Select
              value={basicDetails.religion}
              onValueChange={(value) => setBasicDetails({ ...basicDetails, religion: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select religion" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Hindu">Hindu</SelectItem>
                <SelectItem value="Muslim">Muslim</SelectItem>
                <SelectItem value="Christian">Christian</SelectItem>
                <SelectItem value="Sikh">Sikh</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Qualification <span className="text-destructive">*</span></Label>
            <Select
              value={basicDetails.qualification}
              onValueChange={(value) => setBasicDetails({ ...basicDetails, qualification: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select qualification" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="below-10">Below 10th</SelectItem>
                <SelectItem value="10th">10th Pass</SelectItem>
                <SelectItem value="12th">12th Pass</SelectItem>
                <SelectItem value="graduate">Graduate</SelectItem>
                <SelectItem value="postgraduate">Post Graduate</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Marital Status <span className="text-destructive">*</span></Label>
            <Select
              value={basicDetails.maritalStatus}
              onValueChange={(value) => setBasicDetails({ ...basicDetails, maritalStatus: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single">Single</SelectItem>
                <SelectItem value="married">Married</SelectItem>
                <SelectItem value="widowed">Widowed</SelectItem>
                <SelectItem value="divorced">Divorced</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mobile">Mobile Number <span className="text-destructive">*</span></Label>
            <Input
              id="mobile"
              type="tel"
              value={basicDetails.mobileNumber}
              onChange={(e) => setBasicDetails({ ...basicDetails, mobileNumber: e.target.value })}
              maxLength={10}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email <span className="text-destructive">*</span></Label>
            <Input
              id="email"
              type="email"
              value={basicDetails.email}
              onChange={(e) => setBasicDetails({ ...basicDetails, email: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Permanent Address */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Permanent Address</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="perm-door">Door No & Street Name <span className="text-destructive">*</span></Label>
            <Input
              id="perm-door"
              value={basicDetails.permanentAddress.doorNoStreet}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  permanentAddress: { ...basicDetails.permanentAddress, doorNoStreet: e.target.value },
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="perm-district">District <span className="text-destructive">*</span></Label>
            <Input
              id="perm-district"
              value={basicDetails.permanentAddress.district}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  permanentAddress: { ...basicDetails.permanentAddress, district: e.target.value },
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="perm-mandal">Mandal/Municipality <span className="text-destructive">*</span></Label>
            <Input
              id="perm-mandal"
              value={basicDetails.permanentAddress.mandal}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  permanentAddress: { ...basicDetails.permanentAddress, mandal: e.target.value },
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="perm-village">Village/Ward/Secretariat <span className="text-destructive">*</span></Label>
            <Input
              id="perm-village"
              value={basicDetails.permanentAddress.villageWard}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  permanentAddress: { ...basicDetails.permanentAddress, villageWard: e.target.value },
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="perm-pin">Pin Code <span className="text-destructive">*</span></Label>
            <Input
              id="perm-pin"
              value={basicDetails.permanentAddress.pinCode}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  permanentAddress: { ...basicDetails.permanentAddress, pinCode: e.target.value },
                })
              }
              maxLength={6}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="perm-postal">Postal Office <span className="text-destructive">*</span></Label>
            <Input
              id="perm-postal"
              value={basicDetails.permanentAddress.postalOffice}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  permanentAddress: { ...basicDetails.permanentAddress, postalOffice: e.target.value },
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="perm-postal-village">Postal Village <span className="text-destructive">*</span></Label>
            <Input
              id="perm-postal-village"
              value={basicDetails.permanentAddress.postalVillage}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  permanentAddress: { ...basicDetails.permanentAddress, postalVillage: e.target.value },
                })
              }
            />
          </div>
        </div>
      </div>

      {/* Present Address */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Present Address (Mailing Address)</h3>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="same-address"
              checked={basicDetails.presentAddress.sameAsPermanent}
              onCheckedChange={handleSameAddressChange}
            />
            <Label htmlFor="same-address" className="cursor-pointer">
              Same as Permanent Address
            </Label>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="pres-door">Door No & Street Name <span className="text-destructive">*</span></Label>
            <Input
              id="pres-door"
              value={basicDetails.presentAddress.doorNoStreet}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  presentAddress: { ...basicDetails.presentAddress, doorNoStreet: e.target.value },
                })
              }
              disabled={basicDetails.presentAddress.sameAsPermanent}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pres-district">District <span className="text-destructive">*</span></Label>
            <Input
              id="pres-district"
              value={basicDetails.presentAddress.district}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  presentAddress: { ...basicDetails.presentAddress, district: e.target.value },
                })
              }
              disabled={basicDetails.presentAddress.sameAsPermanent}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pres-mandal">Mandal/Municipality <span className="text-destructive">*</span></Label>
            <Input
              id="pres-mandal"
              value={basicDetails.presentAddress.mandal}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  presentAddress: { ...basicDetails.presentAddress, mandal: e.target.value },
                })
              }
              disabled={basicDetails.presentAddress.sameAsPermanent}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pres-village">Village/Ward/Secretariat <span className="text-destructive">*</span></Label>
            <Input
              id="pres-village"
              value={basicDetails.presentAddress.villageWard}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  presentAddress: { ...basicDetails.presentAddress, villageWard: e.target.value },
                })
              }
              disabled={basicDetails.presentAddress.sameAsPermanent}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pres-pin">Pin Code <span className="text-destructive">*</span></Label>
            <Input
              id="pres-pin"
              value={basicDetails.presentAddress.pinCode}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  presentAddress: { ...basicDetails.presentAddress, pinCode: e.target.value },
                })
              }
              maxLength={6}
              disabled={basicDetails.presentAddress.sameAsPermanent}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pres-postal">Postal Office <span className="text-destructive">*</span></Label>
            <Input
              id="pres-postal"
              value={basicDetails.presentAddress.postalOffice}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  presentAddress: { ...basicDetails.presentAddress, postalOffice: e.target.value },
                })
              }
              disabled={basicDetails.presentAddress.sameAsPermanent}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pres-postal-village">Postal Village <span className="text-destructive">*</span></Label>
            <Input
              id="pres-postal-village"
              value={basicDetails.presentAddress.postalVillage}
              onChange={(e) =>
                setBasicDetails({
                  ...basicDetails,
                  presentAddress: { ...basicDetails.presentAddress, postalVillage: e.target.value },
                })
              }
              disabled={basicDetails.presentAddress.sameAsPermanent}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-6 border-t">
        <Button onClick={() => setActiveTab('application')}>
          Next: Application Form
        </Button>
      </div>

      {/* Chatbot Assistant */}
      <Chatbot
        formType="basic_details"
        formData={formDataForChatbot}
        formSchema={formSchemaForChatbot}
        onFieldUpdate={handleFieldUpdate}
      />
    </div>
  );
};
