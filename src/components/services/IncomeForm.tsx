import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Chatbot } from '@/components/Chatbot';
import { extractDocumentData } from '@/services/api';

export const IncomeForm = () => {
  const [formData, setFormData] = useState({
    // Mandatory fields
    purpose: '',
    applyingFor: '',
    revenueVillageWard: '',
    // Optional fields
    rationCardNo: '',
    remarks: '',
    incomeOnLands: '',
    incomeOnBusiness: '',
    incomeOnBuildings: '',
    incomeOnLabour: '',
    salaryOfBothWifeAndHusband: '',
    incomeOnOtherSources: '',
    totalIncome: '',
  });

  const [documents, setDocuments] = useState({
    // Mandatory documents
    applicationForm: null,
    // Optional documents
    rationCardEpicAadhar: null,
    itReturnsCopyOrPaySlips: null,
  });

  const [declaration, setDeclaration] = useState(false);
  const [extractedData, setExtractedData] = useState<Record<string, any>>({});
  const [isExtracting, setIsExtracting] = useState(false);

  // Prepare form data for chatbot
  const formDataForChatbot = {
    purpose: formData.purpose || '',
    applyingFor: formData.applyingFor || '',
    revenueVillageWard: formData.revenueVillageWard || '',
    rationCardNo: formData.rationCardNo || '',
    remarks: formData.remarks || '',
    incomeOnLands: formData.incomeOnLands || '',
    incomeOnBusiness: formData.incomeOnBusiness || '',
    incomeOnBuildings: formData.incomeOnBuildings || '',
    incomeOnLabour: formData.incomeOnLabour || '',
    salaryOfBothWifeAndHusband: formData.salaryOfBothWifeAndHusband || '',
    incomeOnOtherSources: formData.incomeOnOtherSources || '',
    totalIncome: formData.totalIncome || '',
  };

  // Define form schema for chatbot
  const formSchemaForChatbot = [
    { name: 'purpose', label: 'Purpose', type: 'text', required: true },
    { name: 'applyingFor', label: 'Applying For', type: 'text', required: true },
    { name: 'revenueVillageWard', label: 'Revenue Village/Ward', type: 'text', required: true },
    { name: 'rationCardNo', label: 'Ration Card No/Rice Card No', type: 'text', required: false },
    { name: 'remarks', label: 'Remarks', type: 'text', required: false },
    { name: 'incomeOnLands', label: 'Income on Lands (in rupees)', type: 'number', required: false },
    { name: 'incomeOnBusiness', label: 'Income on Business (in rupees)', type: 'number', required: false },
    { name: 'incomeOnBuildings', label: 'Income on Buildings (in rupees)', type: 'number', required: false },
    { name: 'incomeOnLabour', label: 'Income on Labour (in rupees)', type: 'number', required: false },
    { name: 'salaryOfBothWifeAndHusband', label: 'Salary of both Wife and Husband (Employed) (in rupees)', type: 'number', required: false },
    { name: 'incomeOnOtherSources', label: 'Income on Other Sources (in rupees)', type: 'number', required: false },
    { name: 'totalIncome', label: 'Total Income (in rupees)', type: 'number', required: false },
  ];

  const handleSubmit = () => {
    // Validate mandatory fields
    if (!formData.purpose || !formData.applyingFor || !formData.revenueVillageWard) {
      toast.error('Please fill all mandatory fields');
      return;
    }

    // Validate mandatory documents
    if (!documents.applicationForm) {
      toast.error('Please upload all mandatory documents');
      return;
    }

    if (!declaration) {
      toast.error('Please accept the declaration');
      return;
    }

    toast.success('Application Submitted Successfully', {
      description: 'Your Income Certificate application has been received.',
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
      { file: documents.itReturnsCopyOrPaySlips, type: 'IT Returns/Pay Slips' },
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
        <h3 className="text-lg font-semibold text-foreground">Income Certificate Application</h3>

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
              label="Ration/EPIC/Aadhaar (Optional)"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(file) => handleDocumentUpload(file, 'rationCardEpicAadhar')}
            />

            <FileUpload
              label="IT Returns/Pay Slips (Optional)"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(file) => handleDocumentUpload(file, 'itReturnsCopyOrPaySlips')}
            />
          </div>

          {/* Extract All Documents Button */}
          <div className="flex justify-center">
            <Button
              type="button"
              onClick={handleExtractAllDocuments}
              disabled={isExtracting || (!documents.applicationForm && !documents.rationCardEpicAadhar && !documents.itReturnsCopyOrPaySlips)}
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
              <Label htmlFor="purpose">
                Purpose <span className="text-destructive">*</span>
              </Label>
              <Input
                id="purpose"
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                placeholder="Enter purpose"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="applying-for">
                Applying For <span className="text-destructive">*</span>
              </Label>
              <Input
                id="applying-for"
                value={formData.applyingFor}
                onChange={(e) => setFormData({ ...formData, applyingFor: e.target.value })}
                placeholder="Enter what you are applying for"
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

          <div className="border border-border rounded-lg p-4 space-y-4">
            <h5 className="text-sm font-medium">Income Details (Optional)</h5>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="income-lands">
                  Income on Lands
                </Label>
                <Input
                  id="income-lands"
                  type="number"
                  value={formData.incomeOnLands}
                  onChange={(e) => setFormData({ ...formData, incomeOnLands: e.target.value })}
                  placeholder="Enter income in rupees"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="income-business">
                  Income on Business
                </Label>
                <Input
                  id="income-business"
                  type="number"
                  value={formData.incomeOnBusiness}
                  onChange={(e) => setFormData({ ...formData, incomeOnBusiness: e.target.value })}
                  placeholder="Enter income in rupees"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="income-buildings">
                  Income on Buildings
                </Label>
                <Input
                  id="income-buildings"
                  type="number"
                  value={formData.incomeOnBuildings}
                  onChange={(e) => setFormData({ ...formData, incomeOnBuildings: e.target.value })}
                  placeholder="Enter income in rupees"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="income-labour">
                  Income on Labour
                </Label>
                <Input
                  id="income-labour"
                  type="number"
                  value={formData.incomeOnLabour}
                  onChange={(e) => setFormData({ ...formData, incomeOnLabour: e.target.value })}
                  placeholder="Enter income in rupees"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="salary-both">
                  Salary of both Wife and Husband (Employed)
                </Label>
                <Input
                  id="salary-both"
                  type="number"
                  value={formData.salaryOfBothWifeAndHusband}
                  onChange={(e) => setFormData({ ...formData, salaryOfBothWifeAndHusband: e.target.value })}
                  placeholder="Enter combined salary in rupees"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="income-other">
                  Income on Other Sources
                </Label>
                <Input
                  id="income-other"
                  type="number"
                  value={formData.incomeOnOtherSources}
                  onChange={(e) => setFormData({ ...formData, incomeOnOtherSources: e.target.value })}
                  placeholder="Enter income in rupees"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="total-income">
                  Total Income
                </Label>
                <Input
                  id="total-income"
                  type="number"
                  value={formData.totalIncome}
                  onChange={(e) => setFormData({ ...formData, totalIncome: e.target.value })}
                  placeholder="Enter total income in rupees"
                />
              </div>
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
        formType="income"
        formData={formDataForChatbot}
        formSchema={formSchemaForChatbot}
        onFieldUpdate={handleFieldUpdate}
        extractedData={extractedData}
      />
    </div>
  );
};
