import React, { useState } from 'react';
import { 
  IIRRequestItem, 
  IIRFile, 
  IIRComment, 
  IIRAuditTrail, 
  IIRResponseStatus, 
  IIRReviewerStatus 
} from '../types';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Upload, 
  File, 
  Trash2, 
  Eye, 
  Download, 
  RefreshCw, 
  MessageSquare, 
  Save, 
  Send, 
  Lock, 
  Unlock, 
  ChevronDown, 
  ChevronUp, 
  Search, 
  Filter, 
  History, 
  ShieldCheck, 
  Building2, 
  Calendar, 
  HelpCircle, 
  X, 
  Sparkles, 
  AlertTriangle,
  UserCheck,
  CheckSquare,
  Paperclip,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { CLIENT_TENANTS, getDistributorsForClient } from '../data/clientsAndDistributors';

import { UserSession } from './AuthModal';

interface InitialInformationRequestViewProps {
  initialRequests: IIRRequestItem[];
  initialAuditTrail: IIRAuditTrail[];
  auditName?: string;
  distributorName?: string;
  auditPeriod?: string;
  dueDate?: string;
  selectedClientProp?: string;
  selectedDistributorProp?: string;
  onDistributorChangeGlobal?: (distributor: string) => void;
  currentUser?: UserSession | null;
}

export const InitialInformationRequestView: React.FC<InitialInformationRequestViewProps> = ({
  initialRequests,
  initialAuditTrail,
  auditName = 'FY26 Distributor Channel & Compliance Audit',
  distributorName: propDistributorName = 'Midwest Trading Co.',
  auditPeriod = 'FY 2025 - Q1 to Q4 (Apr 1, 2025 – Mar 31, 2026)',
  dueDate = 'Aug 25, 2026',
  selectedClientProp = 'Apex Electronics Corp',
  selectedDistributorProp = 'Midwest Trading Co.',
  onDistributorChangeGlobal,
  currentUser
}) => {
  // Get active list of distributors based on selected client
  const activeDistributors = getDistributorsForClient(selectedClientProp);

  // Master Distributor Selection
  const [selectedDistributorName, setSelectedDistributorName] = useState<string>(
    selectedDistributorProp !== 'All Distributors' ? selectedDistributorProp : (activeDistributors[0]?.name || 'Midwest Trading Co.')
  );

  // Sync state if prop changes
  React.useEffect(() => {
    if (selectedDistributorProp && selectedDistributorProp !== 'All Distributors') {
      setSelectedDistributorName(selectedDistributorProp);
    } else if (activeDistributors.length > 0) {
      setSelectedDistributorName(activeDistributors[0].name);
    }
  }, [selectedDistributorProp, selectedClientProp]);

  const [pushedDistributorNames, setPushedDistributorNames] = useState<string[]>([
    'Midwest Trading Co.', 'Global Health Supplies', 'FoodServ Direct', 'AutoParts Global'
  ]);

  const currentDistributor = activeDistributors.find(d => d.name === selectedDistributorName) || {
    id: 'dist-def',
    name: selectedDistributorName || propDistributorName,
    code: 'DIST-8092',
    region: 'Primary Region',
    status: 'Active Audit' as const
  };

  const activeDistributorName = currentDistributor.name;
  const isQuestionnairePushed = pushedDistributorNames.includes(selectedDistributorName);

  // State Management
  const [requests, setRequests] = useState<IIRRequestItem[]>(initialRequests);
  const [auditTrail, setAuditTrail] = useState<IIRAuditTrail[]>(initialAuditTrail);
  
  // View Role Mode: Distributor Isolated Portal vs Auditor Reviewer Mode
  const [viewRole, setViewRole] = useState<'Distributor' | 'Auditor'>(() => {
    if (currentUser?.role === 'Distributor') return 'Distributor';
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const hash = window.location.hash.toLowerCase();
      if (params.get('role') === 'auditor' || hash.includes('auditor')) {
        return 'Auditor';
      }
    }
    return 'Distributor';
  });

  // Sync role and distributor name when currentUser changes
  React.useEffect(() => {
    if (currentUser?.role === 'Distributor') {
      setViewRole('Distributor');
      if (currentUser.organization) {
        setSelectedDistributorName(currentUser.organization);
      }
    }
  }, [currentUser]);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Form Submission Lock State
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [submissionDate, setSubmissionDate] = useState<string | null>(null);

  // Accordion Expand/Collapse State (Category 1 to 6)
  const [expandedCategories, setExpandedCategories] = useState<number[]>([1, 2, 3, 4, 5, 6]);

  // Active Modals / Drawers
  const [selectedFileForPreview, setSelectedFileForPreview] = useState<IIRFile | null>(null);
  const [selectedItemForComments, setSelectedItemForComments] = useState<IIRRequestItem | null>(null);
  const [isAuditTrailOpen, setIsAuditTrailOpen] = useState<boolean>(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);
  const [isRequestEditModalOpen, setIsRequestEditModalOpen] = useState<boolean>(false);
  
  // Questionnaire Customization Modal States
  const [isQuestionnaireModalOpen, setIsQuestionnaireModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<IIRRequestItem | null>(null);
  const [qFormRef, setQFormRef] = useState<string>('');
  const [qFormCategory, setQFormCategory] = useState<string>('Distributor General Information');
  const [qFormTitle, setQFormTitle] = useState<string>('');
  const [qFormDescription, setQFormDescription] = useState<string>('');
  const [qFormMandatory, setQFormMandatory] = useState<boolean>(true);

  // Form Inputs in Modals
  const [newCommentText, setNewCommentText] = useState<string>('');
  const [editRequestReason, setEditRequestReason] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Open Edit Questionnaire Modal
  const handleOpenQuestionnaireModal = (itemToEdit?: IIRRequestItem) => {
    if (itemToEdit) {
      setEditingItem(itemToEdit);
      setQFormRef(itemToEdit.refNumber);
      setQFormCategory(itemToEdit.category);
      setQFormTitle(itemToEdit.title);
      setQFormDescription(itemToEdit.description);
      setQFormMandatory(itemToEdit.isMandatory);
    } else {
      setEditingItem(null);
      const nextRefNum = `1.${requests.length + 1}`;
      setQFormRef(nextRefNum);
      setQFormCategory('Distributor General Information');
      setQFormTitle('');
      setQFormDescription('');
      setQFormMandatory(true);
    }
    setIsQuestionnaireModalOpen(true);
  };

  // Save / Add Questionnaire Item
  const handleSaveQuestionnaireItem = () => {
    if (!qFormTitle.trim() || !qFormDescription.trim()) {
      showToast('Please provide a title and description for the request item.', 'error');
      return;
    }

    const categoryMap: Record<string, number> = {
      'Distributor General Information': 1,
      'Financial Information': 2,
      'Customer Information': 3,
      'Accounts Payable': 4,
      'Healthcare Professional Interactions': 5,
      'Other Information': 6
    };

    const catNum = categoryMap[qFormCategory] || 1;

    if (editingItem) {
      setRequests(prev => prev.map(item => {
        if (item.id === editingItem.id) {
          return {
            ...item,
            refNumber: qFormRef,
            category: qFormCategory,
            categoryNumber: catNum,
            title: qFormTitle,
            description: qFormDescription,
            isMandatory: qFormMandatory,
            lastUpdated: new Date().toISOString().substring(0, 19).replace('T', ' ')
          };
        }
        return item;
      }));
      addAuditLog('Response Edited', `Auditor modified request item ${qFormRef}: ${qFormTitle}`);
      showToast(`Request item ${qFormRef} updated successfully.`, 'success');
    } else {
      const newItem: IIRRequestItem = {
        id: `req-${Date.now()}`,
        refNumber: qFormRef || `${catNum}.${requests.length + 1}`,
        category: qFormCategory,
        categoryNumber: catNum,
        title: qFormTitle,
        description: qFormDescription,
        isMandatory: qFormMandatory,
        allowedFileTypes: ['PDF', 'XLSX', 'DOCX'],
        maxSizeMB: 25,
        status: 'Pending',
        reviewerStatus: 'Pending Review',
        textResponse: '',
        noUploadExplanation: '',
        uploadedFiles: [],
        comments: [],
        lastUpdated: new Date().toISOString().substring(0, 19).replace('T', ' ')
      };
      setRequests(prev => [...prev, newItem]);
      addAuditLog('Response Edited', `Auditor added new request item ${newItem.refNumber}: ${newItem.title}`);
      showToast(`New request item ${newItem.refNumber} added to questionnaire.`, 'success');
    }

    setIsQuestionnaireModalOpen(false);
  };

  // Delete Questionnaire Item
  const handleDeleteQuestionnaireItem = (itemId: string) => {
    const itemToDelete = requests.find(r => r.id === itemId);
    setRequests(prev => prev.filter(r => r.id !== itemId));
    if (itemToDelete) {
      addAuditLog('Response Edited', `Auditor removed request item ${itemToDelete.refNumber}`);
      showToast(`Item ${itemToDelete.refNumber} deleted from questionnaire.`, 'info');
    }
  };

  // Push Questionnaire to Selected Distributor
  const handlePushQuestionnaireToDistributor = () => {
    if (!pushedDistributorNames.includes(selectedDistributorName)) {
      setPushedDistributorNames(prev => [...prev, selectedDistributorName]);
    }
    setIsLocked(false);
    addAuditLog('Submitted', `Auditor pushed customized questionnaire (${requests.length} items) to distributor ${activeDistributorName}`);
    showToast(`Questionnaire pushed to ${activeDistributorName}! Distributor portal is now active for this client.`, 'success');
  };

  // Push Returned / Clarification Items Back to Distributor
  const handleSendClarificationsBackToDistributor = () => {
    const returnedCount = requests.filter(r => r.reviewerStatus === 'Clarification Required' || r.reviewerStatus === 'Rejected').length;
    if (returnedCount === 0) {
      showToast('No items are currently marked for Clarification or Rejection.', 'info');
      return;
    }

    // Unlock form so distributor can re-edit or re-upload for returned items
    setIsLocked(false);
    
    addAuditLog('Review Status Updated', `Auditor returned ${returnedCount} item(s) back to distributor ${activeDistributorName} requiring clarification or re-upload.`);
    showToast(`${returnedCount} item(s) sent back to ${activeDistributorName} with reviewer notes. Distributor portal unlocked for re-submission.`, 'success');
  };

  // Show Toast helper
  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Add Log Entry to Audit Trail
  const addAuditLog = (action: IIRAuditTrail['action'], details: string) => {
    const newLog: IIRAuditTrail = {
      id: `trl-${Date.now()}`,
      action,
      user: viewRole === 'Distributor' ? 'John Miller (Distributor Admin)' : 'Sarah Jenkins (Audit Lead)',
      role: viewRole,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ipAddress: viewRole === 'Distributor' ? '192.168.1.104' : '10.0.4.18',
      details
    };
    setAuditTrail(prev => [newLog, ...prev]);
  };

  // Categories Hierarchy Definition
  const categoryNames = [
    { num: 1, name: 'Distributor General Information' },
    { num: 2, name: 'Financial Information' },
    { num: 3, name: 'Customer Information' },
    { num: 4, name: 'Accounts Payable' },
    { num: 5, name: 'Healthcare Professional Interactions' },
    { num: 6, name: 'Other Information' }
  ];

  // Calculations & Validation Metrics
  const totalItemsCount = requests.length;
  
  // Item completion criteria:
  // (Uploaded file exists) OR (If mandatory with no file, noUploadExplanation >= 50 chars) OR (isMandatory is false with text response)
  const isItemComplete = (item: IIRRequestItem): boolean => {
    if (item.uploadedFiles.length > 0) return true;
    if (item.isMandatory) {
      return item.noUploadExplanation.trim().length >= 50;
    }
    return item.textResponse.trim().length > 0 || item.noUploadExplanation.trim().length > 0;
  };

  const completedItemsCount = requests.filter(isItemComplete).length;
  const overallProgressPercent = Math.round((completedItemsCount / (totalItemsCount || 1)) * 100);

  // Validation Checks
  const invalidMandatoryItems = requests.filter(item => {
    if (!item.isMandatory) return false;
    if (item.uploadedFiles.length > 0) return false;
    return item.noUploadExplanation.trim().length < 50;
  });

  const missingMandatoryCount = invalidMandatoryItems.length;
  const submittedItemsCount = requests.filter(item => item.status === 'Submitted' || item.status === 'Completed' || item.status === 'Accepted').length;
  const clarificationRequiredCount = requests.filter(item => item.reviewerStatus === 'Clarification Required').length;
  const rejectedItemsCount = requests.filter(item => item.reviewerStatus === 'Rejected').length;

  // Toggle Category Accordion
  const toggleCategory = (num: number) => {
    setExpandedCategories(prev => 
      prev.includes(num) ? prev.filter(n => n !== num) : [...prev, num]
    );
  };

  // Handler: Update Text Response
  const handleTextResponseChange = (itemId: string, text: string) => {
    if (isLocked && viewRole === 'Distributor') return;
    setRequests(prev => prev.map(item => {
      if (item.id === itemId) {
        const updated = { ...item, textResponse: text, lastUpdated: new Date().toISOString().substring(0, 19).replace('T', ' ') };
        updated.status = isItemComplete(updated) ? 'Completed' : 'Partially Completed';
        return updated;
      }
      return item;
    }));
  };

  // Handler: Update No Upload Explanation
  const handleExplanationChange = (itemId: string, explanation: string) => {
    if (isLocked && viewRole === 'Distributor') return;
    setRequests(prev => prev.map(item => {
      if (item.id === itemId) {
        const updated = { ...item, noUploadExplanation: explanation, lastUpdated: new Date().toISOString().substring(0, 19).replace('T', ' ') };
        updated.status = isItemComplete(updated) ? 'Completed' : 'Partially Completed';
        return updated;
      }
      return item;
    }));
  };

  // Handler: File Upload Simulation
  const handleFileUpload = (itemId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (isLocked && viewRole === 'Distributor') return;

    const file = files[0];
    const fileExt = file.name.split('.').pop()?.toUpperCase() || 'PDF';
    const fileSizeMB = Math.round((file.size / (1024 * 1024)) * 10) / 10 || 1.2;

    const newFile: IIRFile = {
      id: `file-${Date.now()}`,
      evidenceId: `EVD-${Math.floor(100 + Math.random() * 900)}-UP`,
      fileName: file.name,
      fileSizeMB: fileSizeMB,
      fileType: fileExt,
      uploadedBy: viewRole === 'Distributor' ? 'John Miller (Distributor Admin)' : 'Sarah Jenkins (Auditor)',
      uploadDate: new Date().toISOString().substring(0, 19).replace('T', ' '),
      version: 1,
      hash: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      status: 'Uploaded'
    };

    setRequests(prev => prev.map(item => {
      if (item.id === itemId) {
        const updatedFiles = [...item.uploadedFiles, newFile];
        const updated = { 
          ...item, 
          uploadedFiles: updatedFiles, 
          lastUpdated: new Date().toISOString().substring(0, 19).replace('T', ' ') 
        };
        updated.status = isItemComplete(updated) ? 'Completed' : 'Partially Completed';
        return updated;
      }
      return item;
    }));

    addAuditLog('File Uploaded', `Uploaded ${file.name} (${fileSizeMB} MB) for Item ${requests.find(r => r.id === itemId)?.refNumber}`);
    showToast(`File "${file.name}" uploaded successfully. File hash generated.`, 'success');
  };

  // Handler: Delete File
  const handleDeleteFile = (itemId: string, fileId: string) => {
    if (isLocked && viewRole === 'Distributor') return;

    let deletedFileName = '';
    setRequests(prev => prev.map(item => {
      if (item.id === itemId) {
        const fileToDelete = item.uploadedFiles.find(f => f.id === fileId);
        if (fileToDelete) deletedFileName = fileToDelete.fileName;
        const remainingFiles = item.uploadedFiles.filter(f => f.id !== fileId);
        const updated = { 
          ...item, 
          uploadedFiles: remainingFiles, 
          lastUpdated: new Date().toISOString().substring(0, 19).replace('T', ' ') 
        };
        updated.status = isItemComplete(updated) ? 'Completed' : 'Pending';
        return updated;
      }
      return item;
    }));

    addAuditLog('File Deleted', `Deleted file ${deletedFileName} from Item ${requests.find(r => r.id === itemId)?.refNumber}`);
    showToast(`File "${deletedFileName}" removed from request list.`, 'info');
  };

  // Handler: Auditor Reviewer Status Change
  const handleReviewerStatusChange = (itemId: string, newReviewerStatus: IIRReviewerStatus, comment?: string) => {
    setRequests(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          reviewerStatus: newReviewerStatus,
          status: newReviewerStatus === 'Accepted' ? 'Accepted' : newReviewerStatus === 'Rejected' ? 'Rejected' : 'Clarification Required',
          reviewerComment: comment || item.reviewerComment,
          lastUpdated: new Date().toISOString().substring(0, 19).replace('T', ' ')
        };
      }
      return item;
    }));

    addAuditLog('Review Status Updated', `Auditor set Item ${requests.find(r => r.id === itemId)?.refNumber} status to "${newReviewerStatus}"`);
    showToast(`Reviewer status updated to "${newReviewerStatus}"`, 'success');
  };

  // Handler: Save Draft
  const handleSaveDraft = () => {
    addAuditLog('Draft Saved', `Saved draft version with ${completedItemsCount} of ${totalItemsCount} requests completed`);
    showToast(`Draft saved successfully at ${new Date().toLocaleTimeString()}. Audit trail updated.`, 'success');
  };

  // Handler: Final Submission
  const handleFinalSubmit = () => {
    if (missingMandatoryCount > 0) {
      showToast(`Cannot submit! ${missingMandatoryCount} mandatory requests are missing required files or >=50 character explanations.`, 'error');
      return;
    }

    const now = new Date().toISOString().substring(0, 19).replace('T', ' ');
    setRequests(prev => prev.map(item => ({
      ...item,
      status: item.reviewerStatus === 'Accepted' ? 'Accepted' : 'Submitted'
    })));

    setIsLocked(true);
    setSubmissionDate(now);
    setIsSubmitModalOpen(false);

    addAuditLog('Submitted', `Final submission completed. Lock engaged. ${completedItemsCount} items submitted.`);
    showToast('Initial Information Request successfully submitted to Audit Team! Submission locked.', 'success');
  };

  // Handler: Request Edit
  const handleRequestEdit = () => {
    if (!editRequestReason.trim()) return;
    
    addAuditLog('Edit Requested', `Distributor requested edit access. Reason: "${editRequestReason}"`);
    showToast('Edit request submitted to Auditor for approval.', 'info');
    setEditRequestReason('');
    setIsRequestEditModalOpen(false);
  };

  // Handler: Unlock Form (Auditor Action)
  const handleApproveUnlock = () => {
    setIsLocked(false);
    addAuditLog('Edit Approved', 'Auditor unlocked IIR form for Distributor updates');
    showToast('Form unlocked. Distributor can now make changes.', 'success');
  };

  // Handler: Post Threaded Comment
  const handleAddComment = () => {
    if (!newCommentText.trim() || !selectedItemForComments) return;

    const newCmt: IIRComment = {
      id: `cmt-${Date.now()}`,
      author: viewRole === 'Distributor' ? 'John Miller' : 'Sarah Jenkins',
      role: viewRole === 'Distributor' ? 'Distributor' : 'Auditor',
      timestamp: new Date().toISOString().substring(0, 19).replace('T', ' '),
      message: newCommentText.trim()
    };

    setRequests(prev => prev.map(item => {
      if (item.id === selectedItemForComments.id) {
        return {
          ...item,
          comments: [...item.comments, newCmt]
        };
      }
      return item;
    }));

    setSelectedItemForComments(prev => prev ? { ...prev, comments: [...prev.comments, newCmt] } : null);
    setNewCommentText('');
    showToast('Comment posted to thread.', 'success');
  };

  // Filter Requests based on Search & Select Dropdowns
  const filteredRequests = requests.filter(item => {
    const matchesSearch = searchQuery === '' || 
      item.refNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' || 
      (statusFilter === 'Pending' && (item.status === 'Pending' || item.status === 'Partially Completed')) ||
      (statusFilter === 'Completed' && item.status === 'Completed') ||
      (statusFilter === 'Submitted' && item.status === 'Submitted') ||
      (statusFilter === 'Missing Docs' && item.isMandatory && item.uploadedFiles.length === 0 && item.noUploadExplanation.length < 50) ||
      (statusFilter === 'Clarification' && item.reviewerStatus === 'Clarification Required') ||
      (statusFilter === 'Accepted' && item.reviewerStatus === 'Accepted');

    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">

      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-2xl border flex items-center gap-3 transition-all animate-bounce-short text-xs font-semibold ${
          toastMessage.type === 'error' ? 'bg-red-950 border-red-500 text-red-200' :
          toastMessage.type === 'info' ? 'bg-blue-950 border-blue-500 text-blue-200' :
          'bg-emerald-950 border-emerald-500 text-emerald-200'
        }`}>
          {toastMessage.type === 'error' ? <AlertTriangle className="h-4 w-4 text-red-400" /> : <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* SECTION 1: Top Enterprise Header & Role Access Isolated Switch */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden space-y-5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Master Selector Bar (Auditor Dashboard Controls) */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 font-bold text-slate-300">
              <Building2 className="h-4 w-4 text-indigo-400" />
              <span>Select Distributor under {selectedClientProp}:</span>
            </div>
            <select
              value={selectedDistributorName}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedDistributorName(val);
                if (onDistributorChangeGlobal) {
                  onDistributorChangeGlobal(val);
                }
              }}
              className="bg-slate-900 border border-slate-700 text-white font-bold rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
            >
              {activeDistributors.map(d => (
                <option key={d.id} value={d.name}>
                  {d.name} ({d.region} - {d.code})
                </option>
              ))}
            </select>
            
            {isQuestionnairePushed ? (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> Questionnaire Pushed & Active
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-bold flex items-center gap-1">
                <Clock className="h-3 w-3" /> Draft / Pending Push
              </span>
            )}
          </div>

          {/* Quick Switch Role Access */}
          <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-lg border border-slate-800 shrink-0">
            <span className="text-[10px] uppercase font-bold text-slate-500 px-2 hidden sm:inline">Portal View:</span>
            <button
              onClick={() => setViewRole('Auditor')}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                viewRole === 'Auditor' 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Auditor Mode</span>
            </button>
            <button
              onClick={() => setViewRole('Distributor')}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                viewRole === 'Distributor' 
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Distributor Portal</span>
            </button>
          </div>
        </div>

        {/* Header Main Branding & Title */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white font-extrabold text-xl shadow-lg ring-1 ring-white/20 shrink-0">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {activeDistributorName}
                </h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {viewRole === 'Distributor' ? 'Document & Information Submission Portal' : 'Audit Request Manager'}
                </span>
                {isLocked ? (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                    <Lock className="h-3 w-3" /> Locked & Submitted
                  </span>
                ) : (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <Unlock className="h-3 w-3" /> Editing Active
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                <span className="text-slate-200 font-semibold">{auditName}</span>
                <span>&bull; Period: <strong className="text-slate-300">{auditPeriod}</strong></span>
                <span>&bull; Submission Due: <strong className="text-amber-300">{dueDate}</strong></span>
              </p>
            </div>
          </div>

          {/* Auditor Quick Actions (Edit Questionnaire & Push) */}
          {viewRole === 'Auditor' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleOpenQuestionnaireModal()}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                <span>+ Customize / Add Request Item</span>
              </button>

              <button
                onClick={handlePushQuestionnaireToDistributor}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Push Questionnaire to {activeDistributorName}</span>
              </button>

              {clarificationRequiredCount > 0 && (
                <button
                  onClick={handleSendClarificationsBackToDistributor}
                  className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Send {clarificationRequiredCount} Clarification(s) Back</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Distributor Friendly Non-Intimidating Banner */}
        {viewRole === 'Distributor' && (
          <div className="space-y-3">
            <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-3.5 text-xs text-indigo-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-indigo-400 shrink-0" />
                <div>
                  <p className="font-bold text-white text-sm">Welcome, {activeDistributorName}</p>
                  <p className="text-indigo-300">
                    Please upload the requested operational, financial, and compliance documentation for the review period. You can save your draft at any time and return later before final submission.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono bg-indigo-500/20 px-2.5 py-1 rounded-lg border border-indigo-500/30 shrink-0 text-indigo-300">
                Client ID: {currentDistributor.code}
              </span>
            </div>

            {/* Notice if Auditor returned items for clarification */}
            {clarificationRequiredCount > 0 && (
              <div className="bg-amber-950/50 border border-amber-500/40 rounded-xl p-3.5 text-xs text-amber-200 flex items-center justify-between gap-3 animate-pulse">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="h-5 w-5 text-amber-400 shrink-0" />
                  <div>
                    <p className="font-bold text-amber-100 text-sm">Action Required: {clarificationRequiredCount} Request(s) Returned for Clarification</p>
                    <p className="text-amber-300">
                      The reviewer requested additional information or an updated document. Please check the reviewer comments highlighted in amber below.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          
          {/* Left Progress Bar */}
          <div className="space-y-1.5 min-w-[260px] flex-1">
            <div className="flex justify-between text-xs text-slate-300 font-semibold">
              <span className="flex items-center gap-1.5">
                <CheckSquare className="h-3.5 w-3.5 text-emerald-400" />
                <span>IRL Completion Progress ({completedItemsCount} / {totalItemsCount} Requests)</span>
              </span>
              <span className="font-mono text-indigo-400 font-bold">{overallProgressPercent}%</span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-2.5 border border-slate-800 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500" 
                style={{ width: `${overallProgressPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsAuditTrailOpen(true)}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-all border border-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <History className="h-3.5 w-3.5 text-amber-400" />
              <span>Audit Trail ({auditTrail.length})</span>
            </button>

            {viewRole === 'Distributor' && (
              <>
                <button
                  onClick={handleSaveDraft}
                  disabled={isLocked}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-indigo-300 rounded-xl text-xs font-semibold transition-all border border-slate-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Save Draft</span>
                </button>

                {isLocked ? (
                  <button
                    onClick={() => setIsRequestEditModalOpen(true)}
                    className="px-4 py-2 bg-amber-600/90 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                  >
                    <Unlock className="h-3.5 w-3.5" />
                    <span>Request Edit Access</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setIsSubmitModalOpen(true)}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Submit Request List</span>
                  </button>
                )}
              </>
            )}

            {viewRole === 'Auditor' && isLocked && (
              <button
                onClick={handleApproveUnlock}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Unlock className="h-3.5 w-3.5" />
                <span>Approve Unlock Request</span>
              </button>
            )}
          </div>
        </div>

      </div>

      {/* KPI Stats Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Requests</span>
          <div className="text-xl font-bold text-white font-mono">{totalItemsCount}</div>
          <p className="text-[10px] text-slate-400">Across 6 Audit Categories</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Completed / Ready</span>
          <div className="text-xl font-bold text-emerald-400 font-mono">{completedItemsCount}</div>
          <p className="text-[10px] text-emerald-400/80 font-semibold">{overallProgressPercent}% Complete</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Missing Mandatories</span>
          <div className={`text-xl font-bold font-mono ${missingMandatoryCount > 0 ? 'text-red-400' : 'text-slate-400'}`}>
            {missingMandatoryCount}
          </div>
          <p className="text-[10px] text-slate-400">Requires File or &gt;=50 char explanation</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Accepted by Auditor</span>
          <div className="text-xl font-bold text-indigo-400 font-mono">
            {requests.filter(r => r.reviewerStatus === 'Accepted').length}
          </div>
          <p className="text-[10px] text-indigo-300">Auditor verified</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1 col-span-2 sm:col-span-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Clarifications Needed</span>
          <div className={`text-xl font-bold font-mono ${clarificationRequiredCount > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
            {clarificationRequiredCount}
          </div>
          <p className="text-[10px] text-amber-300">Action required by Distributor</p>
        </div>

      </div>

      {/* SECTION 2: Search, Filters & Category Expand Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        
        {/* Search Field */}
        <div className="relative w-full md:w-80">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ref #, category, description..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Filter className="h-3.5 w-3.5 text-indigo-400" />
            <span>Filter Status:</span>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending / Incomplete</option>
            <option value="Completed">Completed / Ready</option>
            <option value="Missing Docs">Missing Mandatory Docs</option>
            <option value="Clarification">Clarification Required</option>
            <option value="Accepted">Accepted by Auditor</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All 6 Categories</option>
            {categoryNames.map(c => (
              <option key={c.num} value={c.name}>{c.num}. {c.name}</option>
            ))}
          </select>

          {/* Expand/Collapse All Button */}
          <button
            onClick={() => {
              if (expandedCategories.length === 6) setExpandedCategories([]);
              else setExpandedCategories([1, 2, 3, 4, 5, 6]);
            }}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-all border border-slate-700 ml-auto md:ml-0"
          >
            {expandedCategories.length === 6 ? 'Collapse All' : 'Expand All'}
          </button>
        </div>

      </div>

      {/* SECTION 3: Main Expandable Information Request Grid organized by Category */}
      <div className="space-y-4">
        {categoryNames.map(cat => {
          const catRequests = filteredRequests.filter(r => r.categoryNumber === cat.num);
          if (catRequests.length === 0 && (searchQuery || statusFilter !== 'All' || categoryFilter !== 'All')) {
            return null; // Skip empty categories during search filtering
          }

          const isExpanded = expandedCategories.includes(cat.num);
          const totalCatItems = requests.filter(r => r.categoryNumber === cat.num).length;
          const completedCatItems = requests.filter(r => r.categoryNumber === cat.num && isItemComplete(r)).length;
          const catPercent = Math.round((completedCatItems / (totalCatItems || 1)) * 100);

          return (
            <div 
              key={cat.num}
              className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-lg transition-all"
            >
              {/* Category Header Bar */}
              <div 
                onClick={() => toggleCategory(cat.num)}
                className="p-4 bg-slate-900 hover:bg-slate-850 flex items-center justify-between gap-4 cursor-pointer select-none border-b border-slate-800/80"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-mono font-bold text-sm shrink-0">
                    {cat.num}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white tracking-tight">{cat.name}</h3>
                    <p className="text-xs text-slate-400">
                      {totalCatItems} Requested Items &bull; {completedCatItems} Completed
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Category Progress */}
                  <div className="hidden sm:flex items-center gap-2">
                    <div className="w-24 bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
                      <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${catPercent}%` }}></div>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-300">{catPercent}%</span>
                  </div>

                  <button className="p-1 rounded-lg text-slate-400 hover:text-white">
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Category Items List */}
              {isExpanded && (
                <div className="divide-y divide-slate-800/80">
                  {catRequests.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      No matching request items found in this category for current filter.
                    </div>
                  ) : (
                    catRequests.map(item => {
                      const itemComplete = isItemComplete(item);
                      const isMandatoryNoDoc = item.isMandatory && item.uploadedFiles.length === 0;
                      const hasValidExplanation = item.noUploadExplanation.trim().length >= 50;
                      const isValidationError = isMandatoryNoDoc && !hasValidExplanation;

                      return (
                        <div key={item.id} className="p-4 sm:p-5 hover:bg-slate-950/40 transition-all space-y-4">
                          
                          {/* Item Top Row: Ref Number, Title, Mandatory Badge, Response Status */}
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span className="font-mono text-xs font-extrabold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded border border-indigo-500/30">
                                Ref {item.refNumber}
                              </span>
                              
                              <h4 className="text-sm font-bold text-white tracking-tight">{item.title}</h4>

                              {item.isMandatory ? (
                                <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                                  Mandatory
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                                  Optional
                                </span>
                              )}
                            </div>

                            {/* Status & Review Badges */}
                            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                              
                              {/* Response Status */}
                              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                                item.status === 'Completed' || item.status === 'Accepted' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                                item.status === 'Submitted' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' :
                                item.status === 'Partially Completed' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' :
                                'bg-amber-500/20 text-amber-300 border-amber-500/30'
                              }`}>
                                Status: {item.status}
                              </span>

                              {/* Reviewer Status */}
                              {item.reviewerStatus !== 'Pending Review' && (
                                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                                  item.reviewerStatus === 'Accepted' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                                  item.reviewerStatus === 'Clarification Required' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                                  'bg-red-500/20 text-red-300 border-red-500/30'
                                }`}>
                                  Auditor: {item.reviewerStatus}
                                </span>
                              )}

                              {/* Auditor Edit Question Button */}
                              {viewRole === 'Auditor' && (
                                <button
                                  onClick={() => handleOpenQuestionnaireModal(item)}
                                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg text-xs font-semibold transition-all border border-slate-700 flex items-center gap-1.5 cursor-pointer"
                                  title="Edit or customize this question requirement"
                                >
                                  <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                                  <span>Edit Question</span>
                                </button>
                              )}

                              {/* Comments Modal Drawer Button */}
                              <button
                                onClick={() => setSelectedItemForComments(item)}
                                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-all border border-slate-700 flex items-center gap-1.5 cursor-pointer"
                              >
                                <MessageSquare className="h-3.5 w-3.5 text-indigo-400" />
                                <span>Comments</span>
                                {item.comments.length > 0 && (
                                  <span className="bg-indigo-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                                    {item.comments.length}
                                  </span>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Item Description */}
                          <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                            {item.description}
                          </p>

                          {/* Input Fields Grid: Text Response & Document Upload Zone */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            
                            {/* Text Response Box */}
                            <div className="space-y-1.5">
                              <label className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                                <span>Distributor Text Response:</span>
                                <span className="text-[10px] text-slate-500">Auto-saved to draft</span>
                              </label>
                              <textarea
                                value={item.textResponse}
                                onChange={(e) => handleTextResponseChange(item.id, e.target.value)}
                                disabled={isLocked && viewRole === 'Distributor'}
                                placeholder="Type narrative response or context here..."
                                rows={3}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 disabled:opacity-60"
                              />
                            </div>

                            {/* Document Upload & File Pills Zone */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-[11px] text-slate-300 font-semibold">
                                <span>Upload Supporting Documents:</span>
                                <span className="text-[10px] text-slate-400">
                                  Allowed: {item.allowedFileTypes.join(', ')} &bull; Max {item.maxSizeMB}MB
                                </span>
                              </div>

                              {/* Drag & Drop Upload Trigger */}
                              {(!isLocked || viewRole === 'Auditor') && (
                                <label className="border-2 border-dashed border-slate-800 hover:border-indigo-500 bg-slate-950/80 rounded-xl p-3 text-center block cursor-pointer transition-all hover:bg-slate-950">
                                  <input 
                                    type="file" 
                                    className="hidden" 
                                    onChange={(e) => handleFileUpload(item.id, e.target.files)}
                                  />
                                  <div className="flex items-center justify-center gap-2 text-xs text-indigo-400 font-semibold">
                                    <Upload className="h-4 w-4" />
                                    <span>Click or Drag & Drop File to Upload</span>
                                  </div>
                                </label>
                              )}

                              {/* Uploaded File Pills List */}
                              {item.uploadedFiles.length > 0 && (
                                <div className="space-y-1.5 pt-1">
                                  {item.uploadedFiles.map(file => (
                                    <div 
                                      key={file.id} 
                                      className="p-2 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between gap-2 text-xs text-slate-200"
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <File className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                                        <span className="font-medium truncate text-slate-100">{file.fileName}</span>
                                        <span className="text-[10px] text-slate-500 font-mono">({file.fileSizeMB} MB)</span>
                                        <span className="text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.2 rounded">v{file.version}</span>
                                      </div>

                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          onClick={() => setSelectedFileForPreview(file)}
                                          title="Preview File & Metadata"
                                          className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-indigo-300"
                                        >
                                          <Eye className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                          onClick={() => showToast(`Simulated download for ${file.fileName}`, 'info')}
                                          title="Download File"
                                          className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-emerald-300"
                                        >
                                          <Download className="h-3.5 w-3.5" />
                                        </button>
                                        {(!isLocked || viewRole === 'Auditor') && (
                                          <button
                                            onClick={() => handleDeleteFile(item.id, file.id)}
                                            title="Remove File"
                                            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-red-400"
                                          >
                                            <Trash2 className="h-3.5 w-3.5" />
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                            </div>

                          </div>

                          {/* MANDATORY VALIDATION RULE: Missing Document Explanation Requirement (>50 Chars) */}
                          {isMandatoryNoDoc && (
                            <div className={`p-3 rounded-xl border space-y-2 transition-all ${
                              isValidationError 
                                ? 'bg-red-950/40 border-red-500/50 text-red-200' 
                                : 'bg-amber-950/30 border-amber-500/40 text-amber-200'
                            }`}>
                              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                                <span className="flex items-center gap-1.5">
                                  <AlertCircle className="h-4 w-4 text-red-400" />
                                  <span>Mandatory Document Missing — Mandatory Detailed Explanation Required</span>
                                </span>
                                <span className={`font-mono text-[11px] ${
                                  hasValidExplanation ? 'text-emerald-400' : 'text-red-400 font-extrabold'
                                }`}>
                                  {item.noUploadExplanation.trim().length} / 50 characters min
                                </span>
                              </div>

                              <textarea
                                value={item.noUploadExplanation}
                                onChange={(e) => handleExplanationChange(item.id, e.target.value)}
                                disabled={isLocked && viewRole === 'Distributor'}
                                placeholder="Explain why mandatory document cannot be provided (minimum 50 characters required)..."
                                rows={2}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-red-500"
                              />

                              {isValidationError && (
                                <p className="text-[11px] text-red-400 font-semibold flex items-center gap-1">
                                  <span>&bull; Submission blocked until explanation is at least 50 characters long or document is uploaded.</span>
                                </p>
                              )}
                            </div>
                          )}

                          {/* AUDITOR REVIEW CONTROLS (Visible in Auditor Mode) */}
                          {viewRole === 'Auditor' && (
                            <div className="bg-slate-950 p-3 rounded-xl border border-indigo-500/30 space-y-2 mt-2">
                              <div className="flex items-center justify-between text-xs text-indigo-300 font-bold">
                                <span className="flex items-center gap-1.5">
                                  <ShieldCheck className="h-4 w-4 text-indigo-400" />
                                  <span>Auditor Reviewer Evaluation:</span>
                                </span>
                                <span className="text-[10px] text-slate-400">Update status for Distributor</span>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  onClick={() => handleReviewerStatusChange(item.id, 'Accepted')}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                                    item.reviewerStatus === 'Accepted'
                                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                                      : 'bg-slate-900 hover:bg-slate-800 text-emerald-400 border-slate-800'
                                  }`}
                                >
                                  Accept Request
                                </button>

                                <button
                                  onClick={() => handleReviewerStatusChange(item.id, 'Clarification Required')}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                                    item.reviewerStatus === 'Clarification Required'
                                      ? 'bg-amber-600 text-white border-amber-500 shadow-md'
                                      : 'bg-slate-900 hover:bg-slate-800 text-amber-400 border-slate-800'
                                  }`}
                                >
                                  Require Clarification
                                </button>

                                <button
                                  onClick={() => handleReviewerStatusChange(item.id, 'Rejected')}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                                    item.reviewerStatus === 'Rejected'
                                      ? 'bg-red-600 text-white border-red-500 shadow-md'
                                      : 'bg-slate-900 hover:bg-slate-800 text-red-400 border-slate-800'
                                  }`}
                                >
                                  Reject Evidence
                                </button>
                              </div>
                            </div>
                          )}

                        </div>
                      );
                    })
                  )}
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* MODAL 1: File Preview & Hash Metadata Modal */}
      {selectedFileForPreview && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative">
            <button 
              onClick={() => setSelectedFileForPreview(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                <File className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{selectedFileForPreview.fileName}</h3>
                <p className="text-xs text-slate-400">Evidence ID: {selectedFileForPreview.evidenceId}</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1 font-mono">
                <span className="text-[10px] text-slate-500 uppercase block">SHA-256 Cryptographic Hash Fingerprint</span>
                <span className="text-[11px] text-emerald-400 break-all">{selectedFileForPreview.hash}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-slate-300">
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 block">File Size</span>
                  <span className="font-bold text-white">{selectedFileForPreview.fileSizeMB} MB</span>
                </div>
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Document Format</span>
                  <span className="font-bold text-white">{selectedFileForPreview.fileType}</span>
                </div>
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Uploaded By</span>
                  <span className="font-bold text-white">{selectedFileForPreview.uploadedBy}</span>
                </div>
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Upload Timestamp</span>
                  <span className="font-bold text-white">{selectedFileForPreview.uploadDate}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setSelectedFileForPreview(null)}
                className="px-4 py-2 bg-slate-800 text-slate-200 rounded-xl text-xs font-semibold"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Threaded Comment Drawer */}
      {selectedItemForComments && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex justify-end">
          <div className="bg-slate-900 border-l border-slate-800 w-full max-w-md h-full p-6 flex flex-col justify-between space-y-4 shadow-2xl relative">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                    Ref {selectedItemForComments.refNumber}
                  </span>
                  <h3 className="text-sm font-bold text-white mt-1">{selectedItemForComments.title}</h3>
                </div>
                <button 
                  onClick={() => setSelectedItemForComments(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Threaded Messages List */}
              <div className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                {selectedItemForComments.comments.length === 0 ? (
                  <div className="text-center text-xs text-slate-500 py-8">
                    No comments yet. Start a discussion thread with the auditor.
                  </div>
                ) : (
                  selectedItemForComments.comments.map(cmt => (
                    <div 
                      key={cmt.id}
                      className={`p-3 rounded-xl space-y-1 text-xs border ${
                        cmt.role === 'Distributor' 
                          ? 'bg-slate-950 border-slate-800' 
                          : 'bg-indigo-950/40 border-indigo-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{cmt.author} ({cmt.role})</span>
                        <span className="text-[10px] text-slate-500">{cmt.timestamp}</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{cmt.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Comment Composer */}
            <div className="space-y-2 pt-3 border-t border-slate-800">
              <textarea
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                placeholder="Type reply or clarification query..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={handleAddComment}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Post Comment</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Submit Confirmation Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl relative">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                <Send className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Confirm Final IRL Submission</h3>
                <p className="text-xs text-slate-400">Data360 Initial Information Request List</p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <p>
                You are about to submit the completed Initial Information Request list for <strong>{activeDistributorName}</strong> to the Audit Practice Team.
              </p>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between">
                  <span>Total Requested Items:</span>
                  <span className="font-bold text-white">{totalItemsCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Completed & Validated:</span>
                  <span className="font-bold text-emerald-400">{completedItemsCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Missing Mandatory Validations:</span>
                  <span className={`font-bold ${missingMandatoryCount > 0 ? 'text-red-400' : 'text-slate-400'}`}>
                    {missingMandatoryCount}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-amber-950/30 border border-amber-500/30 rounded-xl text-amber-200 text-[11px] space-y-1">
                <div className="font-bold flex items-center gap-1">
                  <Lock className="h-3.5 w-3.5 text-amber-400" />
                  <span>Submission Lock Notice</span>
                </div>
                <p>
                  Upon final submission, editing will be locked. To modify responses after submission, you must click "Request Edit Access" with a formal justification for Auditor approval.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setIsSubmitModalOpen(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleFinalSubmit}
                disabled={missingMandatoryCount > 0}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/30"
              >
                Confirm & Submit Lock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Request Edit Modal */}
      {isRequestEditModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 rounded-xl bg-amber-600/20 text-amber-400 border border-amber-500/30">
                <Unlock className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Request Edit Access</h3>
                <p className="text-xs text-slate-400">Re-open locked IRL submission</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="text-slate-300 font-semibold block">Reason for Edit Request (Mandatory):</label>
              <textarea
                value={editRequestReason}
                onChange={(e) => setEditRequestReason(e.target.value)}
                placeholder="State why responses or documents need updating (e.g., updated Q2 sales register available)..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsRequestEditModalOpen(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleRequestEdit}
                disabled={!editRequestReason.trim()}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 6: Questionnaire Item Customization / Edit Modal */}
      {isQuestionnaireModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {editingItem ? `Edit Request Item ${editingItem.refNumber}` : 'Add New Request Item to Questionnaire'}
                  </h3>
                  <p className="text-xs text-slate-400">Configure questionnaire requirement for distributor submission</p>
                </div>
              </div>
              <button 
                onClick={() => setIsQuestionnaireModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Ref Number:</label>
                  <input
                    type="text"
                    value={qFormRef}
                    onChange={(e) => setQFormRef(e.target.value)}
                    placeholder="e.g. 1.4"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-slate-300 font-semibold block mb-1">Audit Category:</label>
                  <select
                    value={qFormCategory}
                    onChange={(e) => setQFormCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Distributor General Information">1. General Information</option>
                    <option value="Financial Information">2. Financial Information</option>
                    <option value="Customer Information">3. Customer Information</option>
                    <option value="Accounts Payable">4. Accounts Payable</option>
                    <option value="Healthcare Professional Interactions">5. Healthcare Professional Interactions</option>
                    <option value="Other Information">6. Other Information</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Request Title:</label>
                <input
                  type="text"
                  value={qFormTitle}
                  onChange={(e) => setQFormTitle(e.target.value)}
                  placeholder="e.g., Audited Balance Sheet & Tax Clearance Certificate"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Requirement Description / Guidance for Distributor:</label>
                <textarea
                  value={qFormDescription}
                  onChange={(e) => setQFormDescription(e.target.value)}
                  placeholder="Detail exact documents or evidence expected from distributor..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="qMandatoryCheck"
                  checked={qFormMandatory}
                  onChange={(e) => setQFormMandatory(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                />
                <label htmlFor="qMandatoryCheck" className="text-slate-300 font-semibold cursor-pointer">
                  Mandatory Requirement (Distributor must upload file or provide &ge;50 char explanation)
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              {editingItem ? (
                <button
                  onClick={() => {
                    handleDeleteQuestionnaireItem(editingItem.id);
                    setIsQuestionnaireModalOpen(false);
                  }}
                  className="px-3.5 py-2 bg-red-950/60 hover:bg-red-900 border border-red-500/30 text-red-300 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Item</span>
                </button>
              ) : (
                <div></div>
              )}

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsQuestionnaireModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveQuestionnaireItem}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-1.5"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{editingItem ? 'Save Changes' : 'Add Item'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: Audit Trail Log Drawer */}
      {isAuditTrailOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex justify-end">
          <div className="bg-slate-900 border-l border-slate-800 w-full max-w-lg h-full p-6 flex flex-col justify-between space-y-4 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <History className="h-5 w-5 text-amber-400" />
                  <h3 className="text-base font-bold text-white">System Audit Trail Log</h3>
                </div>
                <button 
                  onClick={() => setIsAuditTrailOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 max-h-[75vh] overflow-y-auto pr-1">
                {auditTrail.map(log => (
                  <div key={log.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-indigo-400">{log.action}</span>
                      <span className="text-[10px] text-slate-500 font-mono">{log.timestamp}</span>
                    </div>
                    <p className="text-slate-200">{log.details}</p>
                    <div className="flex justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-900">
                      <span>User: {log.user}</span>
                      <span>IP: {log.ipAddress}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setIsAuditTrailOpen(false)}
              className="w-full py-2 bg-slate-800 text-slate-200 rounded-xl text-xs font-semibold"
            >
              Close Trail
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
