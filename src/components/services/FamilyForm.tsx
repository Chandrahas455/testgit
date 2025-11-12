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
import { extractDocumentData } from '@/services/api';

interface FamilyMember {
  name: string;
  gender: string;
  age: string;
  relationshipWithDeceased: string;
  maritalStatus: string;
  identityProof: string;
  identityId: string;
}

export const FamilyForm = () => {
  const [formData, setFormData] = useState({
    // Mandatory fields
    revenueVillageWard: '',
    deceasedFirstName: '',
    deceasedLastName: '',
    fatherHusbandName: '',
    dateOfDeath: '',
    reasonForDeath: '',
    occupation: '',
    deathPlaceHospitalOrHome: '',
    // Optional fields
    rationCardNo: '',
    remarks: '',
    deceasedMiddleName: '',
    aadhaarNumber: '',
  });

  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);

  const [documents, setDocuments] = useState({
    // Mandatory documents
    applicationForm: null,
    notarizedAffidavit: null,
    relationshipDocument: null,
    deathCertificateOrFIR: null,
  });

  const [declaration, setDeclaration] = useState(false);
  const [extractedData, setExtractedData] = useState<Record<string, any>>({});
  const [isExtracting, setIsExtracting] = useState(false);

  // Prepare form data for chatbot
  const formDataForChatbot = {
    revenueVillageWard: formData.revenueVillageWard || '',
    deceasedFirstName: formData.deceasedFirstName || '',
    deceasedLastName: formData.deceasedLastName || '',
    deceasedMiddleName: formData.deceasedMiddleName || '',
    fatherHusbandName: formData.fatherHusbandName || '',
    dateOfDeath: formData.dateOfDeath || '',
    reasonForDeath: formData.reasonForDeath || '',
    occupation: formData.occupation || '',
    deathPlaceHospitalOrHome: formData.deathPlaceHospitalOrHome || '',
    rationCardNo: formData.rationCardNo || '',
    remarks: formData.remarks || '',
    aadhaarNumber: formData.aadhaarNumber || '',
  };

  // Define form schema for chatbot
  const formSchemaForChatbot = [
    { name: 'revenueVillageWard', label: 'Revenue Village/Ward', type: 'text', required: true },
    { name: 'deceasedFirstName', label: 'Deceased First Name', type: 'text', required: true },
    { name: 'deceasedLastName', label: 'Deceased Last Name', type: 'text', required: true },
    { name: 'deceasedMiddleName', label: 'Deceased Middle Name', type: 'text', required: false },
    { name: 'fatherHusbandName', label: 'Father/Husband Name', type: 'text', required: true },
    { name: 'dateOfDeath', label: 'Date of Death', type: 'date', required: true },
    { name: 'reasonForDeath', label: 'Reason for Death', type: 'text', required: true },
    { name: 'occupation', label: 'Occupation', type: 'text', required: true },
    { name: 'deathPlaceHospitalOrHome', label: 'Death Happened Place (Hospital Name / Home)', type: 'text', required: true },
    { name: 'rationCardNo', label: 'Ration Card No/Rice Card No', type: 'text', required: false },
    { name: 'remarks', label: 'Remarks', type: 'text', required: false },
    { name: 'aadhaarNumber', label: 'Aadhar/AADHAR Enrolment Number', type: 'text', required: false },
  ];

  const handleSubmit = () => {
    // Validate mandatory fields
    if (!formData.revenueVillageWard || !formData.deceasedFirstName ||
        !formData.deceasedLastName || !formData.fatherHusbandName ||
        !formData.dateOfDeath || !formData.reasonForDeath ||
        !formData.occupation || !formData.deathPlaceHospitalOrHome) {
      toast.error('Please fill all mandatory fields');
      return;
    }

    // Validate mandatory documents
    if (!documents.applicationForm || !documents.notarizedAffidavit ||
        !documents.relationshipDocument || !documents.deathCertificateOrFIR) {
      toast.error('Please upload all mandatory documents');
      return;
    }

    if (!declaration) {
      toast.error('Please accept the declaration');
      return;
    }

    toast.success('Application Submitted Successfully', {
      description: 'Your Family Member Certificate application has been received.',
    });
  };

  const addFamilyMember = () => {
    setFamilyMembers([
      ...familyMembers,
      {
        name: '',
        gender: '',
        age: '',
        relationshipWithDeceased: '',
        maritalStatus: '',
        identityProof: '',
        identityId: '',
      },
    ]);
  };

  const removeFamilyMember = (index: number) => {
    setFamilyMembers(familyMembers.filter((_, i) => i !== index));
  };

  const updateFamilyMember = (index: number, field: keyof FamilyMember, value: string) => {
    const updatedMembers = [...familyMembers];
    updatedMembers[index][field] = value;
    setFamilyMembers(updatedMembers);
  };

  // Handle document upload (no auto-extraction)
  const handleDocumentUpload = (file: File | null, fieldName: keyof typeof documents) => {
    setDocuments({ ...documents, [fieldName]: file });
  };

  // Extract all uploaded documents at once
  const handleExtractAllDocuments = async () => {
    // Get all uploaded documents
    const uploadedDocs = [
      { file: documents.applicationForm, type: 'Application Form' },
      { file: documents.notarizedAffidavit, type: 'Notarized Affidavit' },
      { file: documents.relationshipDocument, type: 'Relationship Document' },
      { file: documents.deathCertificateOrFIR, type: 'Death Certificate/FIR' },
    ].filter(doc => doc.file !== null) as Array<{ file: File; type: string }>;

    if (uploadedDocs.length === 0) {
      toast.error('Please upload at least one document first');
      return;
    }

    setIsExtracting(true);
    toast.loading(`Extracting data from ${uploadedDocs.length} document(s)...`, { id: 'extract-all' });

    let totalFieldsExtracted = 0;

    try {
      // Extract from all documents in parallel
      const extractionPromises = uploadedDocs.map(doc =>
        extractDocumentData(doc.file, doc.type)
      );

      const results = await Promise.all(extractionPromises);

      // Merge all extracted data
      let mergedData: Record<string, any> = {};
      results.forEach((result, index) => {
        if (result.success && result.extracted_data) {
          mergedData = { ...mergedData, ...result.extracted_data };
          totalFieldsExtracted += Object.keys(result.extracted_data).length;
        }
      });

      setExtractedData(mergedData);

      toast.success(`Successfully extracted data from ${uploadedDocs.length} document(s)`, {
        id: 'extract-all',
        description: `Found ${totalFieldsExtracted} fields total`,
      });
    } catch (error) {
      toast.error('Failed to extract data from documents', {
        id: 'extract-all',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setIsExtracting(false);
    }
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
        <h3 className="text-lg font-semibold text-foreground">Family Member Certificate Application</h3>

        {/* Documents Upload Section - First */}
        <div className="space-y-4">
          <h4 className="text-md font-medium text-foreground">Upload Documents</h4>
          <p className="text-sm text-muted-foreground">
            Upload all required documents. Our AI will automatically extract information to help fill the form.
          </p>

          {/* Documents in grid layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <FileUpload
              label="Application Form"
              accept=".pdf,.jpg,.jpeg,.png"
              required
              onChange={(file) => handleDocumentUpload(file, 'applicationForm')}
            />

            <FileUpload
              label="Notarized Affidavit"
              accept=".pdf,.jpg,.jpeg,.png"
              required
              onChange={(file) => handleDocumentUpload(file, 'notarizedAffidavit')}
            />

            <FileUpload
              label="Relationship Document"
              accept=".pdf,.jpg,.jpeg,.png"
              required
              onChange={(file) => handleDocumentUpload(file, 'relationshipDocument')}
            />

            <FileUpload
              label="Death Certificate/FIR"
              accept=".pdf,.jpg,.jpeg,.png"
              required
              onChange={(file) => handleDocumentUpload(file, 'deathCertificateOrFIR')}
            />
          </div>

          {/* Extract All Documents Button */}
          <div className="flex justify-center">
            <Button
              type="button"
              onClick={handleExtractAllDocuments}
              disabled={isExtracting || (!documents.applicationForm && !documents.notarizedAffidavit && !documents.relationshipDocument && !documents.deathCertificateOrFIR)}
              className="w-full md:w-auto"
              size="lg"
            >
              {isExtracting ? 'Extracting...' : 'Extract All Documents'}
            </Button>
          </div>

          {isExtracting && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3 text-sm text-blue-800">
              🔄 Extracting information from documents... This may take a few seconds.
            </div>
          )}

          {Object.keys(extractedData).length > 0 && !isExtracting && (
            <div className="bg-green-50 border border-green-200 rounded-md p-3 text-sm text-green-800">
              ✓ Extracted {Object.keys(extractedData).length} fields from documents. Open the chatbot to auto-fill the form!
            </div>
          )}
        </div>

        {/* Mandatory Details Section */}
        <div className="space-y-6">
          <h4 className="text-md font-medium text-foreground">Mandatory Details</h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="revenue-village">
                Revenue Village/Ward <span className="text-destructive">*</span>
              </Label>
              <Input
                id="revenue-village"
                value={formData.revenueVillageWard}
                onChange={(e) => setFormData({ ...formData, revenueVillageWard: e.target.value })}
                placeholder="Enter revenue village/ward"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deceased-first-name">
                Deceased First Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="deceased-first-name"
                value={formData.deceasedFirstName}
                onChange={(e) => setFormData({ ...formData, deceasedFirstName: e.target.value })}
                placeholder="Enter first name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deceased-last-name">
                Deceased Last Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="deceased-last-name"
                value={formData.deceasedLastName}
                onChange={(e) => setFormData({ ...formData, deceasedLastName: e.target.value })}
                placeholder="Enter last name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="father-husband-name">
                Father/Husband Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="father-husband-name"
                value={formData.fatherHusbandName}
                onChange={(e) => setFormData({ ...formData, fatherHusbandName: e.target.value })}
                placeholder="Enter father/husband name"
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
              <Label htmlFor="reason-for-death">
                Reason for Death <span className="text-destructive">*</span>
              </Label>
              <Input
                id="reason-for-death"
                value={formData.reasonForDeath}
                onChange={(e) => setFormData({ ...formData, reasonForDeath: e.target.value })}
                placeholder="Enter reason for death"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="occupation">
                Occupation <span className="text-destructive">*</span>
              </Label>
              <Input
                id="occupation"
                value={formData.occupation}
                onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                placeholder="Enter occupation"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="death-place">
                Death Happened Place (Hospital Name / Home) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="death-place"
                value={formData.deathPlaceHospitalOrHome}
                onChange={(e) => setFormData({ ...formData, deathPlaceHospitalOrHome: e.target.value })}
                placeholder="Enter hospital name or 'Home'"
              />
            </div>
          </div>
        </div>

        {/* Optional Details Section */}
        <div className="space-y-6">
          <h4 className="text-md font-medium text-foreground">Optional Details</h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="deceased-middle-name">
                Deceased Middle Name
              </Label>
              <Input
                id="deceased-middle-name"
                value={formData.deceasedMiddleName}
                onChange={(e) => setFormData({ ...formData, deceasedMiddleName: e.target.value })}
                placeholder="Enter middle name (optional)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="aadhaar">
                Aadhar / AADHAR Enrolment Number
              </Label>
              <Input
                id="aadhaar"
                value={formData.aadhaarNumber}
                onChange={(e) => setFormData({ ...formData, aadhaarNumber: e.target.value })}
                placeholder="Enter Aadhaar number (optional)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ration-card">
                Ration Card No/Rice Card No
              </Label>
              <Input
                id="ration-card"
                value={formData.rationCardNo}
                onChange={(e) => setFormData({ ...formData, rationCardNo: e.target.value })}
                placeholder="Enter ration/rice card number (optional)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks">
                Remarks
              </Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                placeholder="Any additional remarks (optional)"
              />
            </div>
          </div>
        </div>

        {/* Family Members Table (Optional) */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-md font-medium text-foreground">Family Members (Optional)</h4>
            <Button onClick={addFamilyMember} variant="outline" size="sm">
              + Add Family Member
            </Button>
          </div>

          {familyMembers.map((member, index) => (
            <div key={index} className="border border-border rounded-lg p-4 space-y-4">
              <div className="flex justify-between items-center">
                <h5 className="text-sm font-medium">Family Member {index + 1}</h5>
                <Button
                  onClick={() => removeFamilyMember(index)}
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                >
                  Remove
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input
                    value={member.name}
                    onChange={(e) => updateFamilyMember(index, 'name', e.target.value)}
                    placeholder="Enter name"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select
                    value={member.gender}
                    onValueChange={(value) => updateFamilyMember(index, 'gender', value)}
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
                  <Label>Age</Label>
                  <Input
                    type="number"
                    value={member.age}
                    onChange={(e) => updateFamilyMember(index, 'age', e.target.value)}
                    placeholder="Enter age"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Relationship with Deceased</Label>
                  <Input
                    value={member.relationshipWithDeceased}
                    onChange={(e) => updateFamilyMember(index, 'relationshipWithDeceased', e.target.value)}
                    placeholder="e.g., Son, Daughter, Spouse"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Marital Status</Label>
                  <Select
                    value={member.maritalStatus}
                    onValueChange={(value) => updateFamilyMember(index, 'maritalStatus', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">Single</SelectItem>
                      <SelectItem value="married">Married</SelectItem>
                      <SelectItem value="divorced">Divorced</SelectItem>
                      <SelectItem value="widowed">Widowed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Identity Proof</Label>
                  <Input
                    value={member.identityProof}
                    onChange={(e) => updateFamilyMember(index, 'identityProof', e.target.value)}
                    placeholder="e.g., Aadhaar, PAN, etc."
                  />
                </div>

                <div className="space-y-2">
                  <Label>Identity ID</Label>
                  <Input
                    value={member.identityId}
                    onChange={(e) => updateFamilyMember(index, 'identityId', e.target.value)}
                    placeholder="Enter ID number"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Declaration */}
        <div className="flex items-start space-x-2">
          <Checkbox
            id="declaration"
            checked={declaration}
            onCheckedChange={(checked) => setDeclaration(checked as boolean)}
          />
          <Label htmlFor="declaration" className="text-sm leading-relaxed">
            I hereby declare that the information provided above is true and correct to the best of my knowledge.
            I understand that providing false information may result in rejection of my application.
          </Label>
        </div>

        <Button onClick={handleSubmit} className="w-full" size="lg">
          Submit Application
        </Button>
      </div>

      {/* Chatbot Assistant - Now includes extracted data context */}
      <Chatbot
        formType="family"
        formData={formDataForChatbot}
        formSchema={formSchemaForChatbot}
        onFieldUpdate={handleFieldUpdate}
        extractedData={extractedData}
      />
    </div>
  );
};
