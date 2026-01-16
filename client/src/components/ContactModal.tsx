import { useState } from 'react';
import { useTheme } from '../hooks/useTheme';
import { Button } from './Button';
import styles from './ContactModal.module.css';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const { colors } = useTheme();
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!message.trim()) return;
    
    setStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, email: email || undefined }),
      });
      
      if (response.ok) {
        setStatus('success');
        setTimeout(() => {
          setMessage('');
          setEmail('');
          setStatus('idle');
          onClose();
        }, 2000);
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div 
        className={styles.modal} 
        style={{ backgroundColor: colors.backgroundDefault }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <h3 style={{ color: colors.text }}>Contact</h3>
          <button className={styles.closeButton} onClick={onClose} style={{ color: colors.textSecondary }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        {status === 'success' ? (
          <div className={styles.successMessage} style={{ color: colors.success }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <span>Message sent! Thank you.</span>
          </div>
        ) : (
          <>
            <div className={styles.field}>
              <label style={{ color: colors.textSecondary }}>Your Email (optional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className={styles.input}
                style={{ backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }}
              />
            </div>
            
            <div className={styles.field}>
              <label style={{ color: colors.textSecondary }}>Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe the bug or your feedback..."
                rows={4}
                className={styles.textarea}
                style={{ backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }}
              />
            </div>
            
            {status === 'error' && (
              <p className={styles.errorText} style={{ color: colors.error }}>
                Failed to send. Please try again.
              </p>
            )}
            
            <Button 
              onClick={handleSubmit} 
              disabled={!message.trim() || status === 'sending'}
              fullWidth
            >
              {status === 'sending' ? 'Sending...' : 'Send Message'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
