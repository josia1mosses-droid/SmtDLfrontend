'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { extendedBadgeVariants } from '@/components/ui/badge-variants';
import {
  CreditCard,
  Search,
  DollarSign,
  CheckCircle,
  XCircle,
  Eye,
  Download,
  Repeat
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Payment {
  id: number;
  transactionId: string;
  amount: number;
  status: 'completed' | 'pending' | 'failed';
  type: string;
  user: string;
  date: string;
}

export function PaymentManagement() {
  const { toast } = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/payments');
      const data = await response.json();
      setPayments(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load payments",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const retryPayment = async (paymentId: number) => {
    try {
      await fetch(`/api/admin/payments/${paymentId}/retry`, {
        method: 'POST',
      });
      
      await fetchPayments(); // Refresh the list
      
      toast({
        title: "Success",
        description: "Payment retry initiated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to retry payment",
        variant: "destructive",
      });
    }
  };

  const downloadReceipt = async (paymentId: number) => {
    try {
      const response = await fetch(`/api/admin/payments/${paymentId}/receipt`);
      const blob = await response.blob();
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${paymentId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download receipt",
        variant: "destructive",
      });
    }
  };

  const filteredPayments = payments.filter(payment =>
    payment.transactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.user.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Management
            </CardTitle>
            <Button className="gap-2">
              <DollarSign className="h-4 w-4" />
              Export Report
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{payment.transactionId}</TableCell>
                    <TableCell>${payment.amount.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className={extendedBadgeVariants({
                        variant: payment.status === 'completed' ? 'success' :
                                payment.status === 'pending' ? 'warning' :
                                'destructive'
                      })}>
                        <span className="flex items-center gap-1">
                          {payment.status === 'completed' && <CheckCircle className="h-3 w-3" />}
                          {payment.status === 'failed' && <XCircle className="h-3 w-3" />}
                          {payment.status}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {payment.type}
                      </Badge>
                    </TableCell>
                    <TableCell>{payment.user}</TableCell>
                    <TableCell>{payment.date}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {payment.status === 'completed' && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => downloadReceipt(payment.id)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                        {payment.status === 'failed' && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => retryPayment(payment.id)}
                          >
                            <Repeat className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}