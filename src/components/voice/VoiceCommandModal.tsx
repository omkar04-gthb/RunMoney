import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';
import { useExpenses } from '../../context/ExpenseContext';
import { VoiceParserEngine } from '../../services/VoiceParserEngine';
import { VoiceParseResult } from '../../types/expense';
import { Mic, MicOff, Check, AlertCircle, Sparkles, AlertTriangle } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const VoiceCommandModal: React.FC = () => {
  const { voiceModalOpen, setVoiceModalOpen, addExpense, settings } = useExpenses();
  const { showToast } = useToast();

  const [isListening, setIsListening] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [parseResult, setParseResult] = useState<VoiceParseResult | null>(null);
  const [language, setLanguage] = useState<'en-US' | 'hi-IN' | 'mr-IN'>(settings.voiceLanguage || 'en-US');

  // Editable confirmation form state
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('Food & Dining');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cash' | 'bank'>('upi');

  // SpeechRecognition Web API instance
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = true;
        setRecognition(rec);
      }
    }
  }, []);

  const requestMicrophoneAccess = async (): Promise<boolean> => {
    setPermissionError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return true; // Fallback to SpeechRecognition built-in handling
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop tracks immediately after granting permission test
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (err: any) {
      console.error('Microphone permission error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setPermissionError('Microphone access was denied. Please allow microphone access in browser settings.');
        showToast('Microphone access denied. You can still test with sample voice phrases or type manually.', 'error');
      } else {
        setPermissionError('Unable to access microphone: ' + (err.message || 'Unknown error'));
      }
      return false;
    }
  };

  const handleStartListening = async () => {
    const hasPermission = await requestMicrophoneAccess();
    if (!hasPermission) return;

    if (!recognition) {
      showToast('Web Speech API is not natively supported in this browser. Click quick sample phrases below to test voice parsing!', 'info');
      simulateVoiceInput('Spent 500 on petrol');
      return;
    }

    try {
      recognition.lang = language;
      setTranscript('');
      setParseResult(null);
      setIsListening(true);
      setPermissionError(null);

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setPermissionError('Microphone permission denied.');
          showToast('Microphone permission denied by browser.', 'error');
        } else if (event.error === 'no-speech') {
          showToast('No speech detected. Please try speaking again.', 'info');
        } else {
          showToast(`Speech recognition error: ${event.error}`, 'error');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e: any) {
      console.error('Start recognition failed:', e);
      setIsListening(false);
    }
  };

  const handleStopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
      setIsListening(false);
    }
  };

  // Automatically process transcript when user finishes speaking or transcript updates
  useEffect(() => {
    if (transcript.trim().length > 2 && !isListening) {
      const result = VoiceParserEngine.parseTranscript(transcript);
      setParseResult(result);
      setAmount(result.amount ? result.amount.toString() : '');
      setCategory(result.category);
      setDescription(result.description);
      setDate(result.date);
    }
  }, [transcript, isListening]);

  const simulateVoiceInput = (sampleText: string) => {
    setPermissionError(null);
    setTranscript(sampleText);
    const result = VoiceParserEngine.parseTranscript(sampleText);
    setParseResult(result);
    setAmount(result.amount ? result.amount.toString() : '');
    setCategory(result.category);
    setDescription(result.description);
    setDate(result.date);
  };

  const [isSaving, setIsSaving] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSave = async () => {
    if (isSaving) return;

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      showToast('Please enter a valid expense amount', 'error');
      return;
    }

    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 400));

      addExpense({
        amount: numericAmount,
        type: parseResult?.type || 'expense',
        category: category,
        description: description || 'Voice Expense',
        date: date || new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().slice(0, 5),
        paymentMethod,
        source: 'voice',
      });

      setIsSuccess(true);
      await new Promise(resolve => setTimeout(resolve, 300));
      handleClose();
    } catch (err) {
      showToast('Failed to save voice expense', 'error');
    } finally {
      setIsSaving(false);
      setIsSuccess(false);
    }
  };

  const handleClose = () => {
    handleStopListening();
    setVoiceModalOpen(false);
    setTranscript('');
    setParseResult(null);
    setAmount('');
    setPermissionError(null);
  };

  const categories = [
    { value: 'Food & Dining', label: 'Food & Dining' },
    { value: 'Transport', label: 'Transport' },
    { value: 'Shopping', label: 'Shopping' },
    { value: 'Bills & Utilities', label: 'Bills & Utilities' },
    { value: 'Entertainment', label: 'Entertainment' },
    { value: 'Health & Fitness', label: 'Health & Fitness' },
    { value: 'Salary & Income', label: 'Salary & Income' },
    { value: 'Investments', label: 'Investments' },
    { value: 'Miscellaneous', label: 'Miscellaneous' },
  ];

  return (
    <Modal isOpen={voiceModalOpen} onClose={handleClose} title="Voice Expense Entry">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Language Selection */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Spoken Language:</span>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            <Button
              variant={language === 'en-US' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setLanguage('en-US')}
            >
              English
            </Button>
            <Button
              variant={language === 'hi-IN' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setLanguage('hi-IN')}
            >
              Hindi (हिन्दी)
            </Button>
            <Button
              variant={language === 'mr-IN' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setLanguage('mr-IN')}
            >
              Marathi (मराठी)
            </Button>
          </div>
        </div>

        {/* Permission Warning if applicable */}
        {permissionError && (
          <div
            style={{
              padding: '0.75rem 1rem',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid var(--color-expense)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-expense)',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>{permissionError}</span>
          </div>
        )}

        {/* Voice Recording Button Visualizer */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.75rem 1.5rem',
            backgroundColor: 'var(--bg-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            gap: '1rem',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {isListening && <div className="pulse-ring" />}

          <button
            onClick={isListening ? handleStopListening : handleStartListening}
            style={{
              width: '76px',
              height: '76px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: isListening ? 'var(--color-expense)' : 'var(--color-income)',
              color: '#FFFFFF',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: isListening ? '0 0 20px rgba(239, 68, 68, 0.5)' : '0 4px 14px rgba(16, 185, 129, 0.3)',
              transition: 'all 0.25s ease',
              zIndex: 2,
            }}
          >
            {isListening ? <MicOff size={34} /> : <Mic size={34} />}
          </button>

          <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-primary)', zIndex: 2 }}>
            {isListening ? 'Listening... Speak clearly into your mic' : 'Tap mic to start speaking'}
          </span>

          {/* Quick Demo Voice Triggers */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', justifyContent: 'center', marginTop: '0.5rem', zIndex: 2 }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '100%', textAlign: 'center' }}>
              Tap to test sample voice phrases:
            </span>
            <button
              onClick={() => simulateVoiceInput('Spent 500 on petrol')}
              style={{
                fontSize: '0.78rem',
                padding: '0.3rem 0.65rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              "Spent 500 on petrol"
            </button>
            <button
              onClick={() => simulateVoiceInput('five hundred rupees for shopping')}
              style={{
                fontSize: '0.78rem',
                padding: '0.3rem 0.65rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              "five hundred rupees for shopping"
            </button>
            <button
              onClick={() => simulateVoiceInput('आज 200 रुपये चहा वर खर्च झाले')}
              style={{
                fontSize: '0.78rem',
                padding: '0.3rem 0.65rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              "आज 200 रुपये चहा वर खर्च झाले"
            </button>
            <button
              onClick={() => simulateVoiceInput('पाचशे रुपये कपड्यांसाठी खर्च')}
              style={{
                fontSize: '0.78rem',
                padding: '0.3rem 0.65rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              "पाचशे रुपये कपड्यांसाठी खर्च"
            </button>
            <button
              onClick={() => simulateVoiceInput('आज auto साठी 80 रुपये खर्च झाले')}
              style={{
                fontSize: '0.78rem',
                padding: '0.3rem 0.65rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              "आज auto साठी 80 रुपये खर्च झाले"
            </button>
          </div>
        </div>

        {/* Live Transcript Display */}
        {transcript && (
          <div
            style={{
              padding: '0.75rem 1rem',
              backgroundColor: 'var(--bg-card)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              fontSize: '0.9rem',
              color: 'var(--text-primary)',
            }}
          >
            <strong style={{ color: 'var(--text-secondary)' }}>Spoken Text:</strong> "{transcript}"
          </div>
        )}

        {/* Structured Confirmation Form */}
        {parseResult && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              padding: '1.25rem',
              backgroundColor: 'var(--bg-primary)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-income)' }}>
                <Sparkles size={18} />
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Parsed Expense Confirmation</span>
              </div>
              <span
                style={{
                  fontSize: '0.75rem',
                  padding: '0.15rem 0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: parseResult.type === 'income' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                  color: parseResult.type === 'income' ? 'var(--color-income)' : 'var(--color-expense)',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                }}
              >
                {parseResult.type}
              </span>
            </div>

            {!parseResult.amount && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: 'var(--color-expense)',
                  fontSize: '0.82rem',
                  backgroundColor: 'rgba(239, 68, 68, 0.08)',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                <span>Amount missing or unclear. Please enter amount manually.</span>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Input
                label={`Amount (${settings.currency})`}
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                required
                style={{
                  borderColor: !amount ? 'var(--color-expense)' : undefined,
                }}
              />
              <Select
                label="Category"
                value={category}
                onChange={e => setCategory(e.target.value)}
                options={categories}
              />
            </div>

            <Input
              label="Description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="e.g. Petrol, Tea, Auto"
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Input
                label="Date"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
              <Select
                label="Payment Method"
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                options={[
                  { value: 'upi', label: 'UPI' },
                  { value: 'card', label: 'Card' },
                  { value: 'cash', label: 'Cash' },
                  { value: 'bank', label: 'Bank Transfer' },
                ]}
              />
            </div>
          </div>
        )}

        {/* Modal Footer Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            isLoading={isSaving}
            disabled={isSaving || !parseResult || !amount}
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
