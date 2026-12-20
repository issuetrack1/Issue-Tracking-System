'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Play, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function TestingPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [testing, setTesting] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTesting();
  }, []);

  const fetchTesting = async () => {
    try {
      setLoading(true);
      const response = await api.get('/testing/user/my-testing');
      setTesting(response.data || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch testing records',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await api.put(`/testing/${id}/complete`);
      toast({ title: 'Success', description: 'Testing completed' });
      fetchTesting();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to complete testing',
        variant: 'destructive',
      });
    }
  };

  const handleFail = async (id: string) => {
    try {
      await api.put(`/testing/${id}/fail`, { failureDescription: 'Testing failed' });
      toast({ title: 'Success', description: 'Testing marked as failed' });
      fetchTesting();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to mark testing as failed',
        variant: 'destructive',
      });
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      NOT_STARTED: 'bg-gray-100 text-gray-800',
      IN_PROGRESS: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-green-100 text-green-800',
      FAILED: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'IN_PROGRESS':
        return <Play className="h-4 w-4" />;
      case 'COMPLETED':
        return <CheckCircle className="h-4 w-4" />;
      case 'FAILED':
        return <XCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Testing</h1>
        <p className="text-muted-foreground">Manage your testing tasks</p>
      </div>

      <div className="grid gap-4">
        {testing.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No testing records found
            </CardContent>
          </Card>
        ) : (
          testing.map((test) => (
            <Card key={test.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{test.issue?.title}</CardTitle>
                    <CardDescription>
                      {test.issue?.trackingNumber} • {test.issue?.institution?.name}
                    </CardDescription>
                  </div>
                  <Badge className={getStatusColor(test.status)}>
                    {getStatusIcon(test.status)}
                    <span className="ml-1">{test.status}</span>
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Priority:</span> {test.issue?.priority}
                    </div>
                    <div>
                      <span className="font-medium">Status:</span> {test.issue?.status}
                    </div>
                    <div>
                      <span className="font-medium">Test Date:</span> {test.testDate ? new Date(test.testDate).toLocaleDateString() : 'Not set'}
                    </div>
                    <div>
                      <span className="font-medium">Outcome:</span> {test.outcome || 'Not set'}
                    </div>
                  </div>

                  {test.testCases && (
                    <div>
                      <span className="font-medium text-sm">Test Cases:</span>
                      <p className="text-sm text-muted-foreground mt-1">{test.testCases}</p>
                    </div>
                  )}

                  {test.expectedResult && (
                    <div>
                      <span className="font-medium text-sm">Expected Result:</span>
                      <p className="text-sm text-muted-foreground mt-1">{test.expectedResult}</p>
                    </div>
                  )}

                  {test.actualResult && (
                    <div>
                      <span className="font-medium text-sm">Actual Result:</span>
                      <p className="text-sm text-muted-foreground mt-1">{test.actualResult}</p>
                    </div>
                  )}

                  {test.failureDescription && (
                    <div>
                      <span className="font-medium text-sm">Failure Description:</span>
                      <p className="text-sm text-muted-foreground mt-1">{test.failureDescription}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {test.status === 'IN_PROGRESS' && (
                      <>
                        <Button onClick={() => handleComplete(test.id)} size="sm">
                          Complete
                        </Button>
                        <Button onClick={() => handleFail(test.id)} variant="outline" size="sm">
                          Fail
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
