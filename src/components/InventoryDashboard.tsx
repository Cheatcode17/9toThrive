import { useState, useEffect } from 'react';
import { useInventoryStatus, useInventoryAlerts } from '@/hooks/use-inventory';
import { AlertCircle, CheckCircle2, Package, AlertTriangle, TrendingDown } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export function InventoryDashboard() {
  const { status, loading: statusLoading, refetch: refetchStatus } = useInventoryStatus();
  const { alerts, loading: alertsLoading, refetch: refetchAlerts, resolveAlert } = useInventoryAlerts();
  const [resolving, setResolving] = useState<string | null>(null);

  const handleResolveAlert = async (alertId: string) => {
    setResolving(alertId);
    try {
      const success = await resolveAlert(alertId);
      if (success) {
        toast.success('Alert resolved');
      } else {
        toast.error('Failed to resolve alert');
      }
    } finally {
      setResolving(null);
    }
  };

  if (statusLoading) {
    return <div className="p-6">Loading inventory data...</div>;
  }

  if (!status) {
    return <div className="p-6 text-red-600">Unable to load inventory data</div>;
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Products</p>
              <p className="text-3xl font-bold">{status.total}</p>
            </div>
            <Package className="h-10 w-10 text-blue-500 opacity-20" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">In Stock</p>
              <p className="text-3xl font-bold text-green-600">{status.inStock}</p>
            </div>
            <CheckCircle2 className="h-10 w-10 text-green-500 opacity-20" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Low Stock</p>
              <p className="text-3xl font-bold text-orange-600">{status.lowStock}</p>
            </div>
            <AlertTriangle className="h-10 w-10 text-orange-500 opacity-20" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Out of Stock</p>
              <p className="text-3xl font-bold text-red-600">{status.outOfStock}</p>
            </div>
            <TrendingDown className="h-10 w-10 text-red-500 opacity-20" />
          </div>
        </Card>
      </div>

      {/* Active Alerts */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            Active Alerts ({status.activeAlerts.length})
          </h3>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => refetchAlerts()}
            disabled={alertsLoading}
          >
            {alertsLoading ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>

        {status.activeAlerts && status.activeAlerts.length > 0 ? (
          <div className="space-y-3">
            {status.activeAlerts.map((alert: any) => (
              <Card key={alert.id} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{alert.product?.name || 'Unknown Product'}</h4>
                      <Badge
                        variant={
                          alert.severity === 'critical' ? 'destructive' :
                          alert.severity === 'warning' ? 'default' : 'secondary'
                        }
                      >
                        {alert.type.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Current Stock: <span className="font-semibold">{alert.product?.stock || 0} units</span>
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      Created: {new Date(alert.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleResolveAlert(alert.id)}
                    disabled={resolving === alert.id}
                  >
                    {resolving === alert.id ? 'Resolving...' : 'Resolve'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-6 text-center text-gray-500 dark:text-gray-400">
            <CheckCircle2 className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No active inventory alerts</p>
          </Card>
        )}
      </div>
    </div>
  );
}
