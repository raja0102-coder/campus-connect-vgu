import { Bell, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { AppShell } from '../components/layout/AppShell';
import { useNotifications } from '../context/NotificationContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatRelativeTime } from '../utils/formatters';

export function NotificationsPage() {
  useDocumentTitle('Notifications');
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotifications();
  const { toast } = useToast();

  const handleMarkAll = async () => {
    try {
      await markAllAsRead();
      toast.success('All Read', 'Every notification has been marked as read.');
    } catch (err) {
      toast.error('Failed to update', err.message);
    }
  };

  return (
    <AppShell
      title="Notifications"
      subtitle="Real-time alerts for deliveries, marketplace inquiries, and account verification"
      actions={
        unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={handleMarkAll}>
            <CheckCheck className="w-4 h-4 text-[#2563EB]" />
            Mark All Read ({unreadCount})
          </Button>
        )
      }
    >
      {loading ? (
        <LoadingState message="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="You will receive real-time alerts here for delivery requests, pickups, inquiries, and verification updates."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100">
          {notifications.map((item) => (
            <div
              key={item.id}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                item.is_read ? 'bg-white' : 'bg-blue-50/40'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-sm text-[#0B1F3A]">{item.title}</p>
                  {!item.is_read && <Badge variant="coral">Unread</Badge>}
                  <span className="text-[11px] text-slate-400">
                    {formatRelativeTime(item.created_at)}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600">{item.message}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {item.link && (
                  <Link
                    to={item.link}
                    onClick={() => {
                      if (!item.is_read) markAsRead(item.id);
                    }}
                  >
                    <Button variant="secondary" size="sm">
                      View
                    </Button>
                  </Link>
                )}
                {!item.is_read && (
                  <Button variant="ghost" size="sm" onClick={() => markAsRead(item.id)}>
                    Mark read
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
