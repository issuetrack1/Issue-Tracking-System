'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, AlertTriangle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function EscalationsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [escalations, setEscalations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEscalations();
  }, []);

  const fetchEscalations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/escalations/user/my-escalations');
      setEscalations(response.data || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch escalations',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id: string) => {
    try {
      await api.put(`/escalations/${id}/resolve`, { actionTaken: 'Resolved' });
      toast({ title: 'Success', description: 'Escalation resolved' });
      fetchEscalations();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to resolve escalation',
        variant: 'destructive',
      });
    }
  };

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      LEVEL_1: 'bg-yellow-100 text-yellow-800',
      LEVEL_2: 'bg-orange-100 text-orange-800',
      LEVEL_3: 'bg-red-100 text-red-800',
    };
    return colors[level] || 'bg-gray-100 text-gray-800';
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'LEVEL_1':
        return <AlertTriangle className="h-4 w-4" />;
      case 'LEVEL_2':
        return <AlertTriangle className="h-4 w-4" />;
      case 'LEVEL_3':
        return <AlertTriangle className="h-4 w-4" />;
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
        <h1 className="text-3xl font-bold">My Escalations</h1>
        <p className="text-muted-foreground">Manage escalated issues</p>
      </div>

      <div className="grid gap-4">
        {escalations.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No escalations found
            </CardContent>
          </Card>
        ) : (
          escalations.map((escalation) => (
            <Card key={escalation.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{escalation.issue?.title}</CardTitle>
                    <CardDescription>
                      {escalation.issue?.trackingNumber} • {escalation.issue?.institution?.name}
                    </CardDescription>
                  </div>
                  <Badge className={getLevelColor(escalation.level)}>
                    {getLevelIcon(escalation.level)}
                    <span className="ml-1">{escalation.level}</span>
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Priority:</span> {escalation.issue?.priority}
                    </div>
                    <div>
                      <span className="font-medium">Status:</span> {escalation.issue?.status}
                    </div>
                    <div>
                      <span className="font-medium">Escalated By:</span> {escalation.escalatedBy?.firstName} {escalation.escalatedBy?.lastName}
                    </div>
                    <div>
                      <span className="font-medium">Created:</span> {new Date(escalation.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <div>
                    <span className="font-medium text-sm">Reason:</span>
                    <p className="text-sm text-muted-foreground mt-1">{escalation.reason}</p>
                  </div>

                  {escalation.actionTaken && (
                    <div>
                      <span className="font-medium text-sm">Action Taken:</span>
                      <p className="text-sm text-muted-foreground mt-1">{escalation.actionTaken}</p>
                    </div>
                  )}

                  {!escalation.resolvedAt && (
                    <Button onClick={() => handleResolve(escalation.id)} size="sm">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Resolve
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
