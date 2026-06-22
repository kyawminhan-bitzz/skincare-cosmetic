import { useEffect, useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';

const useSSE = () => {
    const { user, token, isAuthenticated } = useSelector(state => state.auth);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isConnected, setIsConnected] = useState(false);
    const eventSourceRef = useRef(null);
    const isConnectingRef = useRef(false);
    const reconnectTimeoutRef = useRef(null);
    const reconnectAttemptsRef = useRef(0);
    const hasConnectedRef = useRef(false);  // 🔥 Track if already connected
    
    // Store processed notification keys
    const processedKeysRef = useRef(new Set());

    // Only connect once when admin is authenticated
    useEffect(() => {
        // Only connect if admin and not already connected and not connecting
        if (isAuthenticated && user?.role === 'ADMIN' && token && !hasConnectedRef.current && !isConnectingRef.current) {
            console.log('🟢 Admin authenticated, connecting SSE once...');
            hasConnectedRef.current = true;
            connectSSE();
        }
        
        return () => {
            // Don't disconnect on every re-render - only on unmount
        };
    }, [isAuthenticated, user, token]); // Only depend on auth, not on other state

    const disconnectSSE = () => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
        }
        if (eventSourceRef.current) {
            console.log('🔌 Closing SSE connection...');
            eventSourceRef.current.close();
            eventSourceRef.current = null;
        }
        isConnectingRef.current = false;
        setIsConnected(false);
        hasConnectedRef.current = false;
        reconnectAttemptsRef.current = 0;
    };

    const connectSSE = () => {
        // Prevent multiple connection attempts
        if (isConnectingRef.current) {
            console.log('⚠️ SSE connection already in progress...');
            return;
        }
        
        if (eventSourceRef.current && eventSourceRef.current.readyState === EventSource.OPEN) {
            console.log('⚠️ SSE already connected');
            setIsConnected(true);
            return;
        }
        
        isConnectingRef.current = true;
        
        const adminId = user?.id || 'admin1';
        const url = `http://localhost:8080/sse/subscribe?adminId=${adminId}&token=${encodeURIComponent(token)}`;
        
        console.log(`🔌 Connecting to SSE (attempt ${reconnectAttemptsRef.current + 1}):`, url);
        
        if (eventSourceRef.current) {
            eventSourceRef.current.close();
        }
        
        const eventSource = new EventSource(url);
        eventSourceRef.current = eventSource;
        
        eventSource.onopen = () => {
            console.log('✅ SSE Connection opened!');
            isConnectingRef.current = false;
            setIsConnected(true);
            reconnectAttemptsRef.current = 0;
        };
        
        // Listen for heartbeat to keep connection alive
        eventSource.addEventListener('heartbeat', (event) => {
            console.log('❤️ Heartbeat received');
        });
        
        eventSource.addEventListener('connected', (event) => {
            console.log('🔌 Connected event received');
        });
        
        eventSource.addEventListener('notification', (event) => {
            try {
                const notification = JSON.parse(event.data);
                const key = getNotificationKey(notification);
                
                console.log('🔔 Received notification:', notification.type, key);
                
                if (processedKeysRef.current.has(key)) {
                    console.log('⚠️ DUPLICATE REJECTED:', key);
                    return;
                }
                
                processedKeysRef.current.add(key);
                
                if (processedKeysRef.current.size > 50) {
                    const toDelete = Array.from(processedKeysRef.current).slice(0, 30);
                    toDelete.forEach(k => processedKeysRef.current.delete(k));
                }
                
                setNotifications(prev => {
                    const exists = prev.some(n => {
                        if (n.orderId && notification.orderId) {
                            return n.orderId === notification.orderId && n.type === notification.type;
                        }
                        if (n.paymentId && notification.paymentId) {
                            return n.paymentId === notification.paymentId && n.type === notification.type;
                        }
                        return false;
                    });
                    
                    if (exists) {
                        return prev;
                    }
                    
                    return [{ ...notification, read: false, id: Date.now() }, ...prev];
                });
                
                setUnreadCount(prev => prev + 1);
                showToast(notification);
                
            } catch (err) {
                console.error('Parse error:', err);
            }
        });
        
        eventSource.onerror = (error) => {
            console.error('❌ SSE Error:', error);
            eventSource.close();
            eventSourceRef.current = null;
            isConnectingRef.current = false;
            setIsConnected(false);
            
            // Don't auto-reconnect - let user manually reconnect
            toast.error('Notification connection lost. Click the bell to reconnect.', {
                duration: 5000,
                id: 'sse-error'
            });
        };
    };

    const getNotificationKey = (notification) => {
        if (notification.orderId) {
            return `${notification.type}_${notification.orderId}`;
        }
        if (notification.paymentId) {
            return `${notification.type}_${notification.paymentId}`;
        }
        return `${notification.type}_${notification.timestamp}`;
    };

    const showToast = (notification) => {
        toast.custom((t) => (
            <div 
                onClick={() => {
                    toast.dismiss(t.id);
                    window.location.href = notification.type === 'NEW_ORDER' ? '/admin/orders' : '/admin/payments';
                }}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    background: '#2D2A24',
                    color: 'white',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    borderLeft: `4px solid ${notification.type === 'NEW_ORDER' ? '#27ae60' : '#3498db'}`
                }}
            >
                <div style={{ fontSize: '1.5rem' }}>{notification.type === 'NEW_ORDER' ? '📦' : '💰'}</div>
                <div>
                    <strong style={{ color: '#D4A574' }}>{notification.title}</strong>
                    <p style={{ margin: '4px 0', fontSize: '0.8rem' }}>{notification.message}</p>
                </div>
            </div>
        ), { duration: 8000 });
    };

    const markAsRead = () => {
        setUnreadCount(0);
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const clearAll = () => {
        setNotifications([]);
        setUnreadCount(0);
        processedKeysRef.current.clear();
    };

    const removeNotification = (index) => {
        const removed = notifications[index];
        setNotifications(prev => prev.filter((_, i) => i !== index));
        if (removed && !removed.read) {
            setUnreadCount(prev => Math.max(0, prev - 1));
        }
    };

    const reconnect = () => {
        console.log('🔄 Manual reconnect requested');
        hasConnectedRef.current = false;
        isConnectingRef.current = false;
        disconnectSSE();
        reconnectAttemptsRef.current = 0;
        connectSSE();
    };

    return { 
        notifications, 
        unreadCount, 
        isConnected,
        markAsRead, 
        clearAll, 
        removeNotification, 
        reconnect 
    };
};

export default useSSE;