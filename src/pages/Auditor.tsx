import { useState } from 'react';
import { FileText, Download, Eye, CheckCircle, XCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

// Mock application data
const mockApplication = {
  id: 'APP-2024-001234',
  type: 'EWS Certificate',
  status: 'pending',
  submittedDate: '2024-01-15',
  applicantDetails: {
    aadhaarNumber: '1234 5678 9012',
    citizenName: 'Rajesh Kumar',
    fatherHusbandName: 'Suresh Kumar',
    gender: 'Male',
    dateOfBirth: '1985-06-15',
    caste: 'OC',
    religion: 'Hindu',
    qualification: 'Graduate',
    maritalStatus: 'Married',
    mobileNumber: '9876543210',
    email: 'rajesh.kumar@email.com',
    permanentAddress: {
      doorNoStreet: '12-34, MG Road',
      district: 'Krishna',
      mandal: 'Vijayawada',
      villageWard: 'Ward 23',
      pinCode: '520001',
      postalOffice: 'Vijayawada',
      postalVillage: 'Vijayawada',
    },
  },
  applicationData: {
    annualFamilyIncome: '₹2,40,000',
    occupation: 'Private Employee',
    dependents: '3',
    residentialStatus: 'Own',
  },
  documents: [
    { 
      id: 1, 
      name: 'Aadhaar Card.pdf', 
      size: '2.3 MB', 
      type: 'Identity Proof',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'pdf'
    },
    { 
      id: 2, 
      name: 'Income Certificate.pdf', 
      size: '1.8 MB', 
      type: 'Income Proof',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'pdf'
    },
    { 
      id: 3, 
      name: 'Residence Proof.jpg', 
      size: '3.1 MB', 
      type: 'Address Proof',
      url: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800',
      fileType: 'image'
    },
    { 
      id: 4, 
      name: 'Salary Slip.pdf', 
      size: '1.2 MB', 
      type: 'Supporting Document',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'pdf'
    },
  ],
};

const Auditor = () => {
  const [selectedDoc, setSelectedDoc] = useState<number | null>(null);
  const [previewDoc, setPreviewDoc] = useState<typeof mockApplication.documents[0] | null>(null);

  const handleApprove = () => {
    toast.success('Application Approved', {
      description: `Application ${mockApplication.id} has been approved successfully.`,
    });
  };

  const handleReject = () => {
    toast.error('Application Rejected', {
      description: `Application ${mockApplication.id} has been rejected.`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{mockApplication.type}</h1>
            <p className="text-sm opacity-90 mt-1">
              Application ID: {mockApplication.id} • Submitted: {mockApplication.submittedDate}
            </p>
          </div>
          <Badge variant="secondary" className="text-sm px-3 py-1">
            {mockApplication.status.toUpperCase()}
          </Badge>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-120px)]">
        {/* Left Side - Form Details */}
        <div className="w-1/2 border-r">
          <ScrollArea className="h-full">
            <div className="p-6 space-y-6">
              {/* Applicant Details */}
              <Card className="p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4">
                  Applicant Details
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <DetailItem label="Aadhaar Number" value={mockApplication.applicantDetails.aadhaarNumber} />
                  <DetailItem label="Name" value={mockApplication.applicantDetails.citizenName} />
                  <DetailItem label="Father/Husband" value={mockApplication.applicantDetails.fatherHusbandName} />
                  <DetailItem label="Gender" value={mockApplication.applicantDetails.gender} />
                  <DetailItem label="Date of Birth" value={mockApplication.applicantDetails.dateOfBirth} />
                  <DetailItem label="Caste" value={mockApplication.applicantDetails.caste} />
                  <DetailItem label="Religion" value={mockApplication.applicantDetails.religion} />
                  <DetailItem label="Qualification" value={mockApplication.applicantDetails.qualification} />
                  <DetailItem label="Marital Status" value={mockApplication.applicantDetails.maritalStatus} />
                  <DetailItem label="Mobile" value={mockApplication.applicantDetails.mobileNumber} />
                  <DetailItem label="Email" value={mockApplication.applicantDetails.email} className="col-span-2" />
                </div>
              </Card>

              {/* Address */}
              <Card className="p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4">
                  Permanent Address
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <DetailItem label="Door No & Street" value={mockApplication.applicantDetails.permanentAddress.doorNoStreet} className="col-span-2" />
                  <DetailItem label="District" value={mockApplication.applicantDetails.permanentAddress.district} />
                  <DetailItem label="Mandal" value={mockApplication.applicantDetails.permanentAddress.mandal} />
                  <DetailItem label="Village/Ward" value={mockApplication.applicantDetails.permanentAddress.villageWard} />
                  <DetailItem label="Pin Code" value={mockApplication.applicantDetails.permanentAddress.pinCode} />
                  <DetailItem label="Postal Office" value={mockApplication.applicantDetails.permanentAddress.postalOffice} />
                  <DetailItem label="Postal Village" value={mockApplication.applicantDetails.permanentAddress.postalVillage} />
                </div>
              </Card>

              {/* Application Specific Data */}
              <Card className="p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4">
                  Application Details
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <DetailItem label="Annual Family Income" value={mockApplication.applicationData.annualFamilyIncome} />
                  <DetailItem label="Occupation" value={mockApplication.applicationData.occupation} />
                  <DetailItem label="No. of Dependents" value={mockApplication.applicationData.dependents} />
                  <DetailItem label="Residential Status" value={mockApplication.applicationData.residentialStatus} />
                </div>
              </Card>
            </div>
          </ScrollArea>
        </div>

        {/* Right Side - Documents */}
        <div className="w-1/2 flex flex-col">
          <ScrollArea className="flex-1">
            <div className="p-6 space-y-4">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Supporting Documents ({mockApplication.documents.length})
              </h2>
              {mockApplication.documents.map((doc) => (
                <Card
                  key={doc.id}
                  className={`p-4 cursor-pointer transition-colors hover:bg-muted/50 ${
                    selectedDoc === doc.id ? 'border-primary bg-muted/30' : ''
                  }`}
                  onClick={() => setSelectedDoc(doc.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <FileText className="h-8 w-8 text-primary mt-1" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground">{doc.name}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {doc.type} • {doc.size}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewDoc(doc);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          toast.success('Download started', {
                            description: `Downloading ${doc.name}`,
                          });
                        }}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </ScrollArea>

          {/* Action Buttons */}
          <div className="p-6 border-t bg-muted/30">
            <div className="flex gap-4">
              <Button
                onClick={handleReject}
                variant="destructive"
                size="lg"
                className="flex-1"
              >
                <XCircle className="mr-2 h-5 w-5" />
                Reject Application
              </Button>
              <Button
                onClick={handleApprove}
                variant="default"
                size="lg"
                className="flex-1"
              >
                <CheckCircle className="mr-2 h-5 w-5" />
                Approve Application
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Document Preview Dialog */}
      <Dialog open={!!previewDoc} onOpenChange={() => setPreviewDoc(null)}>
        <DialogContent className="max-w-4xl h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{previewDoc?.name}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPreviewDoc(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">
            {previewDoc?.fileType === 'pdf' ? (
              <iframe
                src={previewDoc.url}
                className="w-full h-full border-0"
                title={previewDoc.name}
              />
            ) : (
              <img
                src={previewDoc?.url}
                alt={previewDoc?.name}
                className="w-full h-full object-contain"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const DetailItem = ({
  label,
  value,
  className = '',
}: {
  label: string;
  value: string;
  className?: string;
}) => (
  <div className={className}>
    <p className="text-xs text-muted-foreground mb-1">{label}</p>
    <p className="text-sm font-medium text-foreground">{value}</p>
  </div>
);

export default Auditor;
