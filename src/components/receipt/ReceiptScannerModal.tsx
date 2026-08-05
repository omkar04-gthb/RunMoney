import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';
import { useExpenses } from '../../context/ExpenseContext';
import { ReceiptScannerService, ParsedReceiptData } from '../../services/ReceiptScannerService';
import { Upload, Camera, FileText, Check, Loader2, Sparkles, Image as ImageIcon } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const ReceiptScannerModal: React.FC = () => {
  const { receiptModalOpen, setReceiptModalOpen, addExpense, settings } = useExpenses();
  const { showToast } = useToast();

  const [isScanning, setIsScanning] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<ParsedReceiptData | null>(null);

  // Editable confirmation form state
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('Shopping');
  const [description, setDescription] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cash' | 'bank'>('card');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsScanning(true);
      const dataUrl = await ReceiptScannerService.fileToDataURL(file);
      setImagePreview(dataUrl);

      const result = await ReceiptScannerService.scanReceipt(file);
      setParsedData(result);
      setAmount(result.totalAmount ? result.totalAmount.toString() : '');
      setCategory(result.category);
      setDescription(result.storeName);
      setDate(result.date);
      showToast('Receipt parsed successfully!', 'success');
    } catch (err) {
      showToast('Error scanning receipt file', 'error');
    } finally {
      setIsScanning(false);
    }
  };

  const handleDemoReceipt = async (sampleName: string) => {
    setIsScanning(true);
    // Dummy sample image data
    setImagePreview('https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500&q=80');

    const fakeFile = new File([''], sampleName, { type: 'image/png' });
    const result = await ReceiptScannerService.scanReceipt(fakeFile);
    setParsedData(result);
    setAmount(result.totalAmount ? result.totalAmount.toString() : '');
    setCategory(result.category);
    setDescription(result.storeName);
    setDate(result.date);
    setIsScanning(false);
  };

  const [isSaving, setIsSaving] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSave = async () => {
    if (isSaving) return;

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      showToast('Please enter a valid receipt amount', 'error');
      return;
    }

    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 400));

      addExpense({
        amount: numericAmount,
        type: 'expense',
        category,
        description: description || 'Receipt Expense',
        date: date || new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().slice(0, 5),
        paymentMethod,
        source: 'receipt',
        receiptImage: imagePreview || undefined,
      });

      setIsSuccess(true);
      await new Promise(resolve => setTimeout(resolve, 300));
      handleClose();
    } catch (err) {
      showToast('Failed to save receipt expense', 'error');
    } finally {
      setIsSaving(false);
      setIsSuccess(false);
    }
  };

  const handleClose = () => {
    setReceiptModalOpen(false);
    setImagePreview(null);
    setParsedData(null);
    setAmount('');
  };

  return (
    <Modal isOpen={receiptModalOpen} onClose={handleClose} title="Receipt Scanner OCR">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Upload Zone */}
        {!parsedData && !isScanning && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem 1.5rem',
              backgroundColor: 'var(--bg-primary)',
              border: '2px dashed var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              textAlign: 'center',
              gap: '0.85rem',
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--bg-card)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-secondary)',
              }}
            >
              <Upload size={22} />
            </div>
            <div>
              <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '1rem', fontWeight: 600 }}>Upload Receipt Image</h4>
              <p style={{ margin: 0, fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                PNG, JPG, or WebP up to 10MB
              </p>
            </div>

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.6rem 1.2rem',
                backgroundColor: 'var(--btn-primary-bg)',
                color: 'var(--btn-primary-text)',
                borderRadius: 'var(--radius-md)',
                fontWeight: 500,
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              <Camera size={16} />
              <span>Select / Capture Image</span>
              <input type="file" accept="image/*" capture="environment" onChange={handleFileChange} style={{ display: 'none' }} />
            </label>

            {/* Quick Demo Receipt Samples */}
            <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '100%' }}>Try sample receipt:</span>
              <button
                onClick={() => handleDemoReceipt('dmart_grocery.png')}
                style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-primary)', cursor: 'pointer' }}
              >
                Grocery Receipt
              </button>
              <button
                onClick={() => handleDemoReceipt('hp_fuel_station.png')}
                style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-primary)', cursor: 'pointer' }}
              >
                Fuel Receipt
              </button>
            </div>
          </div>
        )}

        {/* Scanning Loader */}
        {isScanning && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem 1rem', gap: '1rem' }}>
            <Loader2 size={36} className="animate-spin" color="var(--color-income)" />
            <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>Scanning & extracting optical text...</span>
          </div>
        )}

        {/* Parsed Result Confirmation */}
        {parsedData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-income)' }}>
              <Sparkles size={16} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>OCR Extracted Data Confirmation</span>
            </div>

            {imagePreview && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <ImageIcon size={20} color="var(--text-secondary)" />
                <span style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>Receipt image attached</span>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Input
                label={`Total Amount (${settings.currency})`}
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
              />
              <Select
                label="Category"
                value={category}
                onChange={e => setCategory(e.target.value)}
                options={[
                  { value: 'Food & Dining', label: 'Food & Dining' },
                  { value: 'Transport', label: 'Transport' },
                  { value: 'Shopping', label: 'Shopping' },
                  { value: 'Bills & Utilities', label: 'Bills & Utilities' },
                  { value: 'Entertainment', label: 'Entertainment' },
                  { value: 'Health & Fitness', label: 'Health & Fitness' },
                  { value: 'Miscellaneous', label: 'Miscellaneous' },
                ]}
              />
            </div>

            <Input
              label="Store / Merchant Name"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Input
                label="Receipt Date"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
              <Select
                label="Payment Method"
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                options={[
                  { value: 'card', label: 'Credit/Debit Card' },
                  { value: 'upi', label: 'UPI' },
                  { value: 'cash', label: 'Cash' },
                  { value: 'bank', label: 'Bank Transfer' },
                ]}
              />
            </div>

            {/* Extracted Raw OCR Snippet */}
            <div style={{ padding: '0.65rem 0.85rem', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
                Extracted Receipt Text:
              </span>
              <pre style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'monospace', margin: 0, whiteSpace: 'pre-wrap' }}>
                {parsedData.rawText}
              </pre>
            </div>
          </div>
        )}

        {/* Modal Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            isLoading={isSaving}
            disabled={isSaving || !parsedData || !amount}
            leftIcon={<Check size={16} />}
            onClick={handleSave}
          >
            {isSaving ? 'Saving...' : isSuccess ? 'Saved!' : 'Confirm & Save'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
