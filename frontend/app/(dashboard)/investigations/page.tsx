'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Play, Pause, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function InvestigationsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [investigations, setInvestigations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvestigations();
  }, []);

  const fetchInvestigations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/investigations/user/my-investigations');
      setInvestigations(response.data || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch investigations',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await api.put(`/investigations/${id}/complete`);
      toast({ title: 'Success', description: 'Investigation completed' });
      fetchInvestigations();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to complete investigation',
        variant: 'destructive',
      });
    }
  };

  const handleOnHold = async (id: string) => {
    try {
      await api.put(`/investigations/${id}/on-hold`, { reason: 'On hold' });
      toast({ title: 'Success', description: 'Investigation put on hold' });
      fetchInvestigations();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to put investigation on hold',
        variant: 'destructive',
      });
    }
  };

  const handleResume = async (id: string) => {
    try {
      await api.put(`/investigations/${id}/resume`);
      toast({ title: 'Success', description: 'Investigation resumed' });
      fetchInvestigations();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to resume investigation',
        variant: 'destructive',
      });
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      NOT_STARTED: 'bg-gray-100 text-gray-800',
      IN_PROGRESS: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-green-100 text-green-800',
      ON_HOLD: 'bg-yellow-100 text-yellow-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'IN_PROGRESS':
        return <Play className="h-4 w-4" />;
      case 'COMPLETED':
        return <CheckCircle className="h-4 w-4" />;
      case 'ON_HOLD':
        return <Pause className="h-4 w-4" />;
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
        <h1 className="text-3xl font-bold">My Investigations</h1>
        <p className="text-muted-foreground">Manage your investigation tasks</p>
      </div>

      <div className="grid gap-4">
        {investigations.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No investigations found
            </CardContent>
          </Card>
        ) : (
          investigations.map((investigation) => (
            <Card key={investigation.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{investigation.issue?.title}</CardTitle>
                    <CardDescription>
                      {investigation.issue?.trackingNumber} • {investigation.issue?.institution?.name}
                    </CardDescription>
                  </div>
                  <Badge className={getStatusColor(investigation.status)}>
                    {getStatusIcon(investigation.status)}
                    <span className="ml-1">{investigation.status}</span>
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Priority:</span> {investigation.issue?.priority}
                    </div>
                    <div>
                      <span className="font-medium">Status:</span> {investigation.issue?.status}
                    </div>
                    <div>
                      <span className="font-medium">Started:</span> {investigation.startedAt ? new Date(investigation.startedAt).toLocaleDateString() : 'Not started'}
                    </div>
                    <div>
                      <span className="font-medium">Completed:</span> {investigation.completedAt ? new Date(investigation.completedAt).toLocaleDateString() : 'Not completed'}
                    </div>
                  </div>

                  {investigation.rootCause && (
                    <div>
                      <span className="font-medium text-sm">Root Cause:</span>
                      <p className="text-sm text-muted-foreground mt-1">{investigation.rootCause}</p>
                    </div>
                  )}

                  {investigation.findings && (
                    <div>
                      <span className="font-medium text-sm">Findings:</span>
                      <p className="text-sm text-muted-foreground mt-1">{investigation.findings}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {investigation.status === 'IN_PROGRESS' && (
                      <>
                        <Button onClick={() => handleComplete(investigation.id)} size="sm">
                          Complete
                        </Button>
                        <Button onClick={() => handleOnHold(investigation.id)} variant="outline" size="sm">
                          On Hold
                        </Button>
                      </>
                    )}
                    {investigation.status === 'ON_HOLD' && (
                      <Button onClick={() => handleResume(investigation.id)} size="sm">
                        Resume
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
