import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Chatbot } from '@/components/Chatbot';
import { extractDocumentData } from '@/services/api';

export const EWSForm = () => {
  const [formData, setFormData] = useState({
    // Mandatory fields
    subCaste: '',
    revenueVillageWard: '',
    grossAnnualIncome: '',
    has5AcresAgriLand: '',
    hasResidentialFlat1000SqFt: '',
    hasResidentialPlot100SqYardsNotified: '',
    hasResidentialPlot200SqYardsOther: '',
    // Optional fields
    rationCardNo: '',
  });

  const [documents, setDocuments] = useState({
    // Mandatory documents
    applicationForm: null,
    rationCardEpicAadhar: null,
    photo: null,
    // Optional documents
    itReturnsCopyOrPaySlips: null,
    affidavit: null,
  });

  const [declaration, setDeclaration] = useState(false);
  const [extractedData, setExtractedData] = useState<Record<string, any>>({});
  const [isExtracting, setIsExtracting] = useState(false);

  // Prepare form data for chatbot
  const formDataForChatbot = {
    subCaste: formData.subCaste || '',
    revenueVillageWard: formData.revenueVillageWard || '',
    grossAnnualIncome: formData.grossAnnualIncome || '',
    has5AcresAgriLand: formData.has5AcresAgriLand || '',
    hasResidentialFlat1000SqFt: formData.hasResidentialFlat1000SqFt || '',
    hasResidentialPlot100SqYardsNotified: formData.hasResidentialPlot100SqYardsNotified || '',
    hasResidentialPlot200SqYardsOther: formData.hasResidentialPlot200SqYardsOther || '',
    rationCardNo: formData.rationCardNo || '',
  };

  // Define form schema for chatbot
  const formSchemaForChatbot = [
    { name: 'subCaste', label: 'Subcaste', type: 'text', required: true },
    { name: 'revenueVillageWard', label: 'Revenue Village/Ward', type: 'text', required: true },
    { name: 'grossAnnualIncome', label: 'Gross Annual Income (in rupees)', type: 'number', required: true },
    { name: 'has5AcresAgriLand', label: '5 Acres of agriculture land and above', type: 'select', required: true, options: ['yes', 'no'] },
    { name: 'hasResidentialFlat1000SqFt', label: 'Residential flat of 1000 sq.ft. and above', type: 'select', required: true, options: ['yes', 'no'] },
    { name: 'hasResidentialPlot100SqYardsNotified', label: 'Residential plot of 100 sq.yards and above in notified municipalities', type: 'select', required: true, options: ['yes', 'no'] },
    { name: 'hasResidentialPlot200SqYardsOther', label: 'Residential plot of 200 sq.yards and above in areas other than notified municipalities', type: 'select', required: true, options: ['yes', 'no'] },
    { name: 'rationCardNo', label: 'Ration Card No/Rice Card No', type: 'text', required: false },
  ];

  const handleSubmit = () => {
    // Validate mandatory fields
    if (!formData.subCaste || !formData.revenueVillageWard ||
        !formData.grossAnnualIncome || !formData.has5AcresAgriLand ||
        !formData.hasResidentialFlat1000SqFt || !formData.hasResidentialPlot100SqYardsNotified ||
        !formData.hasResidentialPlot200SqYardsOther) {
      toast.error('Please fill all mandatory fields');
      return;
    }

    // Validate mandatory documents
    if (!documents.applicationForm || !documents.rationCardEpicAadhar || !documents.photo) {
      toast.error('Please upload all mandatory documents');
      return;
    }

    if (!declaration) {
      toast.error('Please accept the declaration');
      return;
    }

    toast.success('Application Submitted Successfully', {
      description: 'Your EWS Certificate application has been received.',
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
      { file: documents.rationCardEpicAadhar, type: 'Ration/EPIC/Aadhaar Card' },
      { file: documents.photo, type: 'Photo' },
      { file: documents.itReturnsCopyOrPaySlips, type: 'IT Returns/Pay Slips' },
      { file: documents.affidavit, type: 'Affidavit' },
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
        <h3 className="text-lg font-semibold text-foreground">EWS Certificate Application</h3>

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
              label="Ration/EPIC/Aadhaar Card"
              accept=".pdf,.jpg,.jpeg,.png"
              required
              onChange={(file) => handleDocumentUpload(file, 'rationCardEpicAadhar')}
            />

            <FileUpload
              label="Photo"
              accept=".jpg,.jpeg,.png"
              required
              onChange={(file) => handleDocumentUpload(file, 'photo')}
            />

            <FileUpload
              label="IT Returns/Pay Slips (Optional)"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(file) => handleDocumentUpload(file, 'itReturnsCopyOrPaySlips')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <FileUpload
              label="Affidavit (Optional)"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(file) => handleDocumentUpload(file, 'affidavit')}
            />
          </div>

          {/* Extract All Documents Button */}
          <div className="flex justify-center">
            <Button
              type="button"
              onClick={handleExtractAllDocuments}
              disabled={isExtracting || (!documents.applicationForm && !documents.rationCardEpicAadhar && !documents.photo && !documents.itReturnsCopyOrPaySlips && !documents.affidavit)}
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
              <Label htmlFor="subcaste">
                Subcaste <span className="text-destructive">*</span>
              </Label>
              <Input
                id="subcaste"
                value={formData.subCaste}
                onChange={(e) => setFormData({ ...formData, subCaste: e.target.value })}
                placeholder="Enter subcaste"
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

            <div className="space-y-2">
              <Label htmlFor="gross-annual-income">
                Gross Annual Income <span className="text-destructive">*</span>
              </Label>
              <Input
                id="gross-annual-income"
                type="number"
                value={formData.grossAnnualIncome}
                onChange={(e) => setFormData({ ...formData, grossAnnualIncome: e.target.value })}
                placeholder="Enter annual income in rupees"
              />
            </div>
          </div>

          <div className="space-y-4 border border-border rounded-lg p-4">
            <h5 className="text-sm font-medium">Property Details (Yes/No Questions) <span className="text-destructive">*</span></h5>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>5 Acres of agriculture land and above <span className="text-destructive">*</span></Label>
                <RadioGroup
                  value={formData.has5AcresAgriLand}
                  onValueChange={(value) => setFormData({ ...formData, has5AcresAgriLand: value })}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="agri-yes" />
                    <Label htmlFor="agri-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="agri-no" />
                    <Label htmlFor="agri-no">No</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label>Residential flat of 1000 sq.ft. and above <span className="text-destructive">*</span></Label>
                <RadioGroup
                  value={formData.hasResidentialFlat1000SqFt}
                  onValueChange={(value) => setFormData({ ...formData, hasResidentialFlat1000SqFt: value })}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="flat-yes" />
                    <Label htmlFor="flat-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="flat-no" />
                    <Label htmlFor="flat-no">No</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label>Residential plot of 100 sq.yards and above in notified municipalities <span className="text-destructive">*</span></Label>
                <RadioGroup
                  value={formData.hasResidentialPlot100SqYardsNotified}
                  onValueChange={(value) => setFormData({ ...formData, hasResidentialPlot100SqYardsNotified: value })}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="plot100-yes" />
                    <Label htmlFor="plot100-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="plot100-no" />
                    <Label htmlFor="plot100-no">No</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label>Residential plot of 200 sq.yards and above in areas other than notified municipalities <span className="text-destructive">*</span></Label>
                <RadioGroup
                  value={formData.hasResidentialPlot200SqYardsOther}
                  onValueChange={(value) => setFormData({ ...formData, hasResidentialPlot200SqYardsOther: value })}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="plot200-yes" />
                    <Label htmlFor="plot200-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="plot200-no" />
                    <Label htmlFor="plot200-no">No</Label>
                  </div>
                </RadioGroup>
              </div>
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
        formType="ews"
        formData={formDataForChatbot}
        formSchema={formSchemaForChatbot}
        onFieldUpdate={handleFieldUpdate}
        extractedData={extractedData}
      />
    </div>
  );
};
