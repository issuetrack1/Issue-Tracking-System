'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Play, CheckCircle, Rocket } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ImplementationsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [implementations, setImplementations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchImplementations();
  }, []);

  const fetchImplementations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/implementations/user/my-implementations');
      setImplementations(response.data || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch implementations',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await api.put(`/implementations/${id}/complete`);
      toast({ title: 'Success', description: 'Implementation completed' });
      fetchImplementations();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to complete implementation',
        variant: 'destructive',
      });
    }
  };

  const handleDeploy = async (id: string) => {
    try {
      await api.put(`/implementations/${id}/deploy`, { deploymentNotes: 'Deployed' });
      toast({ title: 'Success', description: 'Implementation deployed' });
      fetchImplementations();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to deploy implementation',
        variant: 'destructive',
      });
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      NOT_STARTED: 'bg-gray-100 text-gray-800',
      IN_PROGRESS: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-green-100 text-green-800',
      DEPLOYED: 'bg-purple-100 text-purple-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'IN_PROGRESS':
        return <Play className="h-4 w-4" />;
      case 'COMPLETED':
        return <CheckCircle className="h-4 w-4" />;
      case 'DEPLOYED':
        return <Rocket className="h-4 w-4" />;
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
        <h1 className="text-3xl font-bold">My Implementations</h1>
        <p className="text-muted-foreground">Manage your implementation tasks</p>
      </div>

      <div className="grid gap-4">
        {implementations.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No implementations found
            </CardContent>
          </Card>
        ) : (
          implementations.map((implementation) => (
            <Card key={implementation.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{implementation.issue?.title}</CardTitle>
                    <CardDescription>
                      {implementation.issue?.trackingNumber} • {implementation.issue?.institution?.name}
                    </CardDescription>
                  </div>
                  <Badge className={getStatusColor(implementation.status)}>
                    {getStatusIcon(implementation.status)}
                    <span className="ml-1">{implementation.status}</span>
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Priority:</span> {implementation.issue?.priority}
                    </div>
                    <div>
                      <span className="font-medium">Status:</span> {implementation.issue?.status}
                    </div>
                    <div>
                      <span className="font-medium">Implementation Date:</span> {implementation.implementationDate ? new Date(implementation.implementationDate).toLocaleDateString() : 'Not set'}
                    </div>
                    <div>
                      <span className="font-medium">Release Reference:</span> {implementation.releaseReference || 'Not set'}
                    </div>
                  </div>

                  {implementation.solutionDescription && (
                    <div>
                      <span className="font-medium text-sm">Solution Description:</span>
                      <p className="text-sm text-muted-foreground mt-1">{implementation.solutionDescription}</p>
                    </div>
                  )}

                  {implementation.implementationNotes && (
                    <div>
                      <span className="font-medium text-sm">Implementation Notes:</span>
                      <p className="text-sm text-muted-foreground mt-1">{implementation.implementationNotes}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {implementation.status === 'IN_PROGRESS' && (
                      <Button onClick={() => handleComplete(implementation.id)} size="sm">
                        Complete
                      </Button>
                    )}
                    {implementation.status === 'COMPLETED' && (
                      <Button onClick={() => handleDeploy(implementation.id)} size="sm">
                        Deploy
                      </Button>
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
