import React, { useRef, useState } from 'react';
import { ReceiptItem } from '../types';
import { Upload, Eye, Trash2, CheckCircle, AlertCircle, X, FileText } from 'lucide-react';

interface ReceiptsPageProps {
  receipts: ReceiptItem[];
  showToast: (msg: string) => void;
  onUpload: (file: File) => void;
  onDeleteReceipt?: (id: string) => void;
  onUpdateReceipt?: (id: string, data: Partial<ReceiptItem>) => void;
}

export const ReceiptsPage: React.FC<ReceiptsPageProps> = ({ 
  receipts, 
  showToast, 
  onUpload,
  onDeleteReceipt,
  onUpdateReceipt
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptItem | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [filter, setFilter] = useState<'all' | 'Needs review' | 'Matched'>('all');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files[0]);
    }
  };

  const handleClickUpload = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUpload(e.dataTransfer.files[0]);
    }
  };

  const filteredReceipts = receipts.filter(r => {
    if (filter === 'all') return true;
    return r.status === filter;
  });

  const needsReviewCount = receipts.filter(r => r.status === 'Needs review').length;

  return (
    <div className="page active" id="page-receipts">
      <div className="section-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div className="section-sub" style={{ marginBottom: 0 }}>
            {receipts.length} receipts · {needsReviewCount} need review
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <button 
              className={`chip ${filter === 'all' ? 'selected' : ''}`}
              onClick={() => setFilter('all')}
              style={{ fontSize: '11px', padding: '3px 10px' }}
            >
              All ({receipts.length})
            </button>
            <button 
              className={`chip ${filter === 'Needs review' ? 'selected' : ''}`}
              onClick={() => setFilter('Needs review')}
              style={{ fontSize: '11px', padding: '3px 10px' }}
            >
              Needs Review ({needsReviewCount})
            </button>
            <button 
              className={`chip ${filter === 'Matched' ? 'selected' : ''}`}
              onClick={() => setFilter('Matched')}
              style={{ fontSize: '11px', padding: '3px 10px' }}
            >
              Matched ({receipts.length - needsReviewCount})
            </button>
          </div>
        </div>

        <button className="btn btn-primary btn-sm" onClick={handleClickUpload}>
          + Upload receipt
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          accept="image/*,.pdf" 
          onChange={handleFileChange} 
        />
      </div>

      <div className="grid grid-4" style={{ marginTop: '16px' }}>
        {filteredReceipts.map(rec => (
          <div 
            key={rec.id} 
            className="card torn hoverable cursor-pointer relative group" 
            style={{ padding: '14px' }}
            onClick={() => setSelectedReceipt(rec)}
          >
            <div style={{ height: '110px', background: 'var(--bg)', borderRadius: '4px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-faint)', fontSize: '11px', marginBottom: '10px', overflow: 'hidden' }}>
              {rec.fileUrl && !rec.fileUrl.startsWith('data:application/pdf') && !rec.fileName.endsWith('.pdf') ? (
                <img src={rec.fileUrl} alt="receipt" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <>
                  <FileText className="w-8 h-8 text-[var(--amber-deep)] mb-1" />
                  <div style={{ fontSize: '10px', wordBreak: 'break-all', padding: '0 8px', textAlign: 'center' }}>{rec.fileName}</div>
                </>
              )}
            </div>
            <div style={{ fontSize: '12.5px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {rec.merchant || 'Uploaded Receipt'}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
              {rec.date} · ₹{rec.amount.toLocaleString('en-IN')}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
              <span className={`badge ${rec.status === 'Matched' ? 'badge-ok' : 'badge-warn'}`}>
                {rec.status}
              </span>
              <span className="text-[11px] text-[var(--amber-deep)] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                View details →
              </span>
            </div>
          </div>
        ))}

        <div 
          className="card" 
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{ 
            padding: '14px', 
            minHeight: '180px',
            border: isDragging ? '1.5px dashed var(--amber-deep)' : '1.5px dashed var(--border-strong)', 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            color: 'var(--text-muted)', 
            fontSize: '12px', 
            cursor: 'pointer',
            backgroundColor: isDragging ? 'rgba(212, 162, 76, 0.05)' : 'transparent',
            transition: 'all 0.15s ease'
          }}
          onClick={handleClickUpload}
        >
          <Upload className="w-6 h-6 mb-2 text-[var(--amber-deep)] opacity-70" />
          <div className="font-medium text-center">Drop receipt here</div>
          <div className="text-[10.5px] text-[var(--text-muted)] mt-1">or click to browse</div>
        </div>
      </div>

      {/* Receipt Detail & Preview Modal */}
      {selectedReceipt && (
        <div 
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
          onClick={() => setSelectedReceipt(null)}
        >
          <div 
            className="card" 
            style={{ 
              padding: '24px', 
              width: '100%', 
              maxWidth: '460px', 
              backgroundColor: 'var(--bg)',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>Receipt Details</h3>
              <button 
                onClick={() => setSelectedReceipt(null)}
                className="p-1 rounded hover:bg-black/10 cursor-pointer border-0 bg-transparent"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Receipt Preview Area */}
            <div style={{ background: 'var(--bg-2)', borderRadius: '6px', overflow: 'hidden', marginBottom: '16px', border: '1px solid var(--border)' }}>
              {selectedReceipt.fileUrl && !selectedReceipt.fileUrl.startsWith('data:application/pdf') && !selectedReceipt.fileName.endsWith('.pdf') ? (
                <img 
                  src={selectedReceipt.fileUrl} 
                  alt={selectedReceipt.fileName} 
                  style={{ width: '100%', maxHeight: '240px', objectFit: 'contain', display: 'block', margin: '0 auto' }} 
                />
              ) : (
                <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <FileText className="w-12 h-12 mx-auto mb-2 text-[var(--amber-deep)]" />
                  <div style={{ fontWeight: 600, fontSize: '13px' }}>{selectedReceipt.fileName}</div>
                  <div style={{ fontSize: '11px', marginTop: '4px' }}>Document / PDF Attachment</div>
                </div>
              )}
            </div>

            {/* Receipt Meta */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Merchant</span>
                <span style={{ fontWeight: 600 }}>{selectedReceipt.merchant}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Amount</span>
                <span className="mono" style={{ fontWeight: 600, color: 'var(--rust)' }}>₹{selectedReceipt.amount.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Date</span>
                <span>{selectedReceipt.date}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Status</span>
                <span className={`badge ${selectedReceipt.status === 'Matched' ? 'badge-ok' : 'badge-warn'}`}>
                  {selectedReceipt.status}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <button 
                type="button"
                className="btn btn-outline"
                style={{ color: 'var(--rust)', borderColor: 'rgba(193,80,46,0.3)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}
                onClick={() => {
                  const id = selectedReceipt.id;
                  setSelectedReceipt(null);
                  if (onDeleteReceipt) onDeleteReceipt(id);
                }}
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    const newStatus = selectedReceipt.status === 'Matched' ? 'Needs review' : 'Matched';
                    if (onUpdateReceipt) onUpdateReceipt(selectedReceipt.id, { status: newStatus });
                    setSelectedReceipt(prev => prev ? { ...prev, status: newStatus } : null);
                  }}
                >
                  {selectedReceipt.status === 'Matched' ? 'Mark as Needs Review' : 'Mark as Matched'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-primary btn-sm"
                  onClick={() => setSelectedReceipt(null)}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
