'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Smartphone, Loader2, CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { paymentsAPI } from '@/lib/payments';

interface MpesaPaymentFormProps {
  propertyId: number;
  amount: number;
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface PaymentStatus {
  status: 'pending' | 'success' | 'failed';
  transactionId?: string;
  message?: string;
}

export function MpesaPaymentForm({
  propertyId,
  amount,
  onSuccess,
  onCancel
}: MpesaPaymentFormProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [pollCount, setPollCount] = useState(0);
  const { toast } = useToast();

  const validatePhoneNumber = (phone: string): boolean => {
    // Tanzanian phone number validation
    const phoneRegex = /^(?:\+255|0)?[67]\d{8}$/;
    return phoneRegex.test(phone);
  };

  const formatPhoneNumber = (phone: string): string => {
    // Format to Tanzanian international format
    let formatted = phone.replace(/\s/g, '');
    
    if (formatted.startsWith('0')) {
      formatted = '+255' + formatted.substring(1);
    } else if (formatted.startsWith('255')) {
      formatted = '+' + formatted;
    } else if (!formatted.startsWith('+')) {
      formatted = '+255' + formatted;
    }
    
    return formatted;
  };

  const handlePayment = async () => {
    if (!phoneNumber.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter your phone number",
        variant: "destructive",
      });
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid Tanzanian phone number",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const formattedPhone = formatPhoneNumber(phoneNumber);
      const idToUse = propertyId;
      const response = await paymentsAPI.initiateSTKPush(idToUse, {
        phone: formattedPhone,
        amount: amount,
      });

      setPaymentStatus({
        status: 'pending',
        message: 'STK Push sent to your phone'
      });
      setShowModal(true);
      
      // Start polling for payment status
      startPolling(response.data.payment_id || response.data.id);
      
      toast({
        title: "Payment Initiated",
        description: "Please check your phone for the M-Pesa prompt",
      });
    } catch (error: any) {
      toast({
        title: "Payment Failed",
        description: error.response?.data?.message || "Failed to initiate payment",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const startPolling = (paymentId: string) => {
    setIsPolling(true);
    setPollCount(0);
    
    const pollInterval = setInterval(async () => {
      try {
        setPollCount(prev => prev + 1);
        
        // Stop polling after 30 attempts (5 minutes)
        if (pollCount >= 30) {
          clearInterval(pollInterval);
          setIsPolling(false);
          setPaymentStatus({
            status: 'failed',
            message: 'Payment timed out. Please try again.'
          });
          return;
        }

        const response = await paymentsAPI.getPaymentStatus(paymentId);
        const status = response.data.status;

        if (status === 'success') {
          clearInterval(pollInterval);
          setIsPolling(false);
          setPaymentStatus({
            status: 'success',
            transactionId: response.data.transaction_id,
            message: 'Payment completed successfully'
          });
          onSuccess?.();
        } else if (status === 'failed') {
          clearInterval(pollInterval);
          setIsPolling(false);
          setPaymentStatus({
            status: 'failed',
            message: response.data.message || 'Payment failed'
          });
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 10000); // Poll every 10 seconds
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setPaymentStatus(null);
    setIsPolling(false);
    setPollCount(0);
    onCancel?.();
  };

  const handleRetry = () => {
    setPaymentStatus(null);
    setIsPolling(false);
    setPollCount(0);
    setShowModal(false);
  };

  return (
    <>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            M-Pesa Payment
          </CardTitle>
          <CardDescription>
            Pay securely with M-Pesa for this property listing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted/50 p-4 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-muted-foreground">Amount</span>
              <span className="font-semibold">TSh {amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Service</span>
              <span className="text-sm">Property Listing Fee</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">M-Pesa Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="e.g., 0712 345 678 or +255 712 345 678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={isLoading}
            />
            <p className="text-xs text-muted-foreground">
              Enter your M-Pesa registered phone number
            </p>
          </div>

          <Alert>
            <Smartphone className="h-4 w-4" />
            <AlertDescription>
              You will receive an M-Pesa prompt on your phone to confirm the payment.
            </AlertDescription>
          </Alert>

          <Button
            onClick={handlePayment}
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Initiating Payment...
              </>
            ) : (
              <>
                <Smartphone className="mr-2 h-4 w-4" />
                Pay with M-Pesa
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Payment Status Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              M-Pesa Payment
            </DialogTitle>
            <DialogDescription>
              {paymentStatus?.message}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Status Icon */}
            <div className="flex justify-center">
              {paymentStatus?.status === 'pending' && (
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                    <Clock className="h-8 w-8 text-blue-600 animate-pulse" />
                  </div>
                  <Badge variant="secondary" className="mb-2">
                    Pending
                  </Badge>
                </div>
              )}

              {paymentStatus?.status === 'success' && (
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <Badge className="mb-2 bg-green-100 text-green-800">
                    Success
                  </Badge>
                </div>
              )}

              {paymentStatus?.status === 'failed' && (
                <div className="text-center">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                    <XCircle className="h-8 w-8 text-red-600" />
                  </div>
                  <Badge variant="destructive" className="mb-2">
                    Failed
                  </Badge>
                </div>
              )}
            </div>

            {/* Progress for pending status */}
            {paymentStatus?.status === 'pending' && isPolling && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Waiting for confirmation...</span>
                  <span>{Math.min(pollCount * 10, 100)}%</span>
                </div>
                <Progress value={Math.min(pollCount * 3.33, 100)} className="h-2" />
                <p className="text-xs text-muted-foreground text-center">
                  Please check your phone and approve the M-Pesa prompt
                </p>
              </div>
            )}

            {/* Transaction Details */}
            {paymentStatus?.status === 'success' && paymentStatus.transactionId && (
              <div className="bg-muted/50 p-4 rounded-lg">
                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transaction ID:</span>
                    <span className="font-mono">{paymentStatus.transactionId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount:</span>
                    <span>TSh {amount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Phone:</span>
                    <span>{formatPhoneNumber(phoneNumber)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2">
              {paymentStatus?.status === 'pending' && (
                <>
                  <Button variant="outline" onClick={handleCloseModal} className="flex-1">
                    Cancel
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleRetry}
                    className="flex-1"
                    disabled={isPolling}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Retry
                  </Button>
                </>
              )}

              {paymentStatus?.status === 'success' && (
                <Button onClick={handleCloseModal} className="w-full">
                  Done
                </Button>
              )}

              {paymentStatus?.status === 'failed' && (
                <>
                  <Button variant="outline" onClick={handleCloseModal} className="flex-1">
                    Close
                  </Button>
                  <Button onClick={handleRetry} className="flex-1">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Try Again
                  </Button>
                </>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}