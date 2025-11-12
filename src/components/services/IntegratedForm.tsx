import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Chatbot } from '@/components/Chatbot';
import { extractDocumentData } from '@/services/api';

export const IntegratedForm = () => {
  const [formData, setFormData] = useState({
    // Mandatory fields
    availingForGrievance: '',
    workflowAddressType: '',
    issuedCasteCertificateInPast: '',
    casteClaimed: '',
    educationCertificateContainsCaste: '',
    purposeOfCasteCertificate: '',
    revenueVillageWard: '',
    // Optional fields
    rationCardNo: '',
    remarks: '',
  });

  const [documents, setDocuments] = useState({
    // Mandatory documents
    applicationForm: null,
    casteCertificateIssuedToFamilyMembers: null,
    rationCardEpicAadhar: null,
    // Optional documents
    sscMarksOrDobExtract: null,
    studyCertificateOrDobCertificate: null,
    scheduleDocuments: null,
  });

  const [declaration, setDeclaration] = useState(false);
  const [extractedData, setExtractedData] = useState<Record<string, any>>({});
  const [isExtracting, setIsExtracting] = useState(false);

  // Prepare form data for chatbot
  const formDataForChatbot = {
    availingForGrievance: formData.availingForGrievance || '',
    workflowAddressType: formData.workflowAddressType || '',
    issuedCasteCertificateInPast: formData.issuedCasteCertificateInPast || '',
    casteClaimed: formData.casteClaimed || '',
    educationCertificateContainsCaste: formData.educationCertificateContainsCaste || '',
    purposeOfCasteCertificate: formData.purposeOfCasteCertificate || '',
    revenueVillageWard: formData.revenueVillageWard || '',
    rationCardNo: formData.rationCardNo || '',
    remarks: formData.remarks || '',
  };

  // Define form schema for chatbot
  const formSchemaForChatbot = [
    { name: 'availingForGrievance', label: 'Are you availing this service for the purpose of Grievance?', type: 'select', required: true, options: ['yes', 'no'] },
    { name: 'workflowAddressType', label: 'Workflow Address Type', type: 'text', required: true },
    { name: 'issuedCasteCertificateInPast', label: 'Issued Caste Certificate In Past', type: 'select', required: true, options: ['yes', 'no'] },
    { name: 'casteClaimed', label: 'Caste Claimed', type: 'text', required: true },
    { name: 'educationCertificateContainsCaste', label: 'Education Certificate Contains Caste', type: 'select', required: true, options: ['yes', 'no'] },
    { name: 'purposeOfCasteCertificate', label: 'Purpose of Caste Certificate', type: 'text', required: true },
    { name: 'revenueVillageWard', label: 'Revenue Village/Ward', type: 'text', required: true },
    { name: 'rationCardNo', label: 'Ration Card No/Rice Card No', type: 'text', required: false },
    { name: 'remarks', label: 'Remarks', type: 'text', required: false },
  ];

  const handleSubmit = () => {
    // Validate mandatory fields
    if (!formData.availingForGrievance || !formData.workflowAddressType ||
        !formData.issuedCasteCertificateInPast || !formData.casteClaimed ||
        !formData.educationCertificateContainsCaste || !formData.purposeOfCasteCertificate ||
        !formData.revenueVillageWard) {
      toast.error('Please fill all mandatory fields');
      return;
    }

    // Validate mandatory documents
    if (!documents.applicationForm || !documents.casteCertificateIssuedToFamilyMembers ||
        !documents.rationCardEpicAadhar) {
      toast.error('Please upload all mandatory documents');
      return;
    }

    if (!declaration) {
      toast.error('Please accept the declaration');
      return;
    }

    toast.success('Application Submitted Successfully', {
      description: 'Your Integrated Certificate application has been received.',
    });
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
      { file: documents.casteCertificateIssuedToFamilyMembers, type: 'Caste Certificate' },
      { file: documents.rationCardEpicAadhar, type: 'Ration/EPIC/Aadhaar Card' },
      { file: documents.sscMarksOrDobExtract, type: 'SSC Marks/DOB Extract' },
      { file: documents.studyCertificateOrDobCertificate, type: 'Study Certificate/DOB Certificate' },
      { file: documents.scheduleDocuments, type: 'Schedule Documents' },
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
        <h3 className="text-lg font-semibold text-foreground">Integrated Certificate Application</h3>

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
              label="Caste Certificate"
              accept=".pdf,.jpg,.jpeg,.png"
              required
              onChange={(file) => handleDocumentUpload(file, 'casteCertificateIssuedToFamilyMembers')}
            />

            <FileUpload
              label="Ration/EPIC/Aadhaar"
              accept=".pdf,.jpg,.jpeg,.png"
              required
              onChange={(file) => handleDocumentUpload(file, 'rationCardEpicAadhar')}
            />

            <FileUpload
              label="SSC Marks/DOB (Optional)"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(file) => handleDocumentUpload(file, 'sscMarksOrDobExtract')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <FileUpload
              label="Study Cert/DOB Cert (Optional)"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(file) => handleDocumentUpload(file, 'studyCertificateOrDobCertificate')}
            />

            <FileUpload
              label="Schedule I-IV (Optional)"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(file) => handleDocumentUpload(file, 'scheduleDocuments')}
            />
          </div>

          {/* Extract All Documents Button */}
          <div className="flex justify-center">
            <Button
              type="button"
              onClick={handleExtractAllDocuments}
              disabled={isExtracting || (!documents.applicationForm && !documents.casteCertificateIssuedToFamilyMembers && !documents.rationCardEpicAadhar && !documents.sscMarksOrDobExtract && !documents.studyCertificateOrDobCertificate && !documents.scheduleDocuments)}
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
              <Label>
                Are you availing this service for the purpose of Grievance? <span className="text-destructive">*</span>
              </Label>
              <RadioGroup
                value={formData.availingForGrievance}
                onValueChange={(value) => setFormData({ ...formData, availingForGrievance: value })}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="grievance-yes" />
                  <Label htmlFor="grievance-yes">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="grievance-no" />
                  <Label htmlFor="grievance-no">No</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="workflow-address">
                Workflow Address Type <span className="text-destructive">*</span>
              </Label>
              <Input
                id="workflow-address"
                value={formData.workflowAddressType}
                onChange={(e) => setFormData({ ...formData, workflowAddressType: e.target.value })}
                placeholder="Enter workflow address type"
              />
            </div>

            <div className="space-y-2">
              <Label>
                Issued Caste Certificate In Past <span className="text-destructive">*</span>
              </Label>
              <RadioGroup
                value={formData.issuedCasteCertificateInPast}
                onValueChange={(value) => setFormData({ ...formData, issuedCasteCertificateInPast: value })}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="issued-yes" />
                  <Label htmlFor="issued-yes">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="issued-no" />
                  <Label htmlFor="issued-no">No</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="caste-claimed">
                Caste Claimed <span className="text-destructive">*</span>
              </Label>
              <Input
                id="caste-claimed"
                value={formData.casteClaimed}
                onChange={(e) => setFormData({ ...formData, casteClaimed: e.target.value })}
                placeholder="Enter caste claimed"
              />
            </div>

            <div className="space-y-2">
              <Label>
                Education Certificate Contains Caste <span className="text-destructive">*</span>
              </Label>
              <RadioGroup
                value={formData.educationCertificateContainsCaste}
                onValueChange={(value) => setFormData({ ...formData, educationCertificateContainsCaste: value })}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="edu-caste-yes" />
                  <Label htmlFor="edu-caste-yes">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="edu-caste-no" />
                  <Label htmlFor="edu-caste-no">No</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">
                Purpose of Caste Certificate <span className="text-destructive">*</span>
              </Label>
              <Input
                id="purpose"
                value={formData.purposeOfCasteCertificate}
                onChange={(e) => setFormData({ ...formData, purposeOfCasteCertificate: e.target.value })}
                placeholder="Enter purpose"
              />
            </div>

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
          </div>
        </div>

        {/* Optional Details Section */}
        <div className="space-y-6">
          <h4 className="text-md font-medium text-foreground">Optional Details</h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
        formType="integrated"
        formData={formDataForChatbot}
        formSchema={formSchemaForChatbot}
        onFieldUpdate={handleFieldUpdate}
        extractedData={extractedData}
      />
    </div>
  );
};
