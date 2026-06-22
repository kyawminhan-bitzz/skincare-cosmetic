import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import useSSE from '../../hook/UseSSE';
import { fetchNotificationHistory, markNotificationsAsRead } from '../../app/slice/notificationSlice';
import toast from 'react-hot-toast';

function AdminSSENotification() {
    const { user } = useSelector(state => state.auth);
    const { history: notificationHistory, unreadCount: historyUnreadCount } = useSelector(state => state.notifications);
    const { 
        notifications, 
        unreadCount: sseUnreadCount, 
        isConnected, 
        markAsRead, 
        clearAll, 
        removeNotification, 
        reconnect 
    } = useSSE();
    const [showDropdown, setShowDropdown] = useState(false);
    const [showAllModal, setShowAllModal] = useState(false);
    const [isReconnecting, setIsReconnecting] = useState(false);
    const dispatch = useDispatch();
    const reconnectAttemptRef = useRef(false);

    // Combine unread count from both sources
    const totalUnreadCount = (sseUnreadCount || 0) + (historyUnreadCount || 0);

    // Fetch history when dropdown or modal opens
    useEffect(() => {
        if (showDropdown || showAllModal) {
            dispatch(fetchNotificationHistory());
        }
    }, [showDropdown, showAllModal, dispatch]);

    // Auto-reconnect when dropdown opens if disconnected
    useEffect(() => {
        if (showDropdown && !isConnected && !reconnectAttemptRef.current) {
            reconnectAttemptRef.current = true;
            setIsReconnecting(true);
            
            toast.loading('Reconnecting to notification server...', { id: 'sse-reconnect' });
            
            reconnect();
            
            // Reset reconnect attempt after 3 seconds
            setTimeout(() => {
                reconnectAttemptRef.current = false;
                setIsReconnecting(false);
                toast.dismiss('sse-reconnect');
                
                if (!isConnected) {
                    toast.error('Failed to reconnect. Please refresh the page.', { duration: 3000 });
                } else {
                    toast.success('Reconnected successfully!', { duration: 2000 });
                }
            }, 3000);
        }
    }, [showDropdown, isConnected, reconnect]);

    // Show connection status in console (for debugging)
    useEffect(() => {
        if (isConnected) {
            console.log('🔔 SSE: Connected');
        } else {
            console.log('🔔 SSE: Disconnected');
        }
    }, [isConnected]);

    if (user?.role !== 'ADMIN') return null;

    const getIcon = (type) => type === 'NEW_ORDER' ? '📦' : '💰';
    const getColor = (type) => type === 'NEW_ORDER' ? '#27ae60' : '#3498db';

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} min ago`;
        if (diffHours < 24) return `${diffHours} hour ago`;
        return `${diffDays} day ago`;
    };

    const handleMarkAllRead = () => {
        markAsRead();
        dispatch(markNotificationsAsRead());
        toast.success('All notifications marked as read', { duration: 1500 });
    };

    const handleClearAll = () => {
        if (window.confirm('Are you sure you want to clear all notifications?')) {
            clearAll();
            toast.success('All notifications cleared', { duration: 1500 });
        }
    };

    const handleManualReconnect = () => {
        setIsReconnecting(true);
        toast.loading('Reconnecting...', { id: 'manual-reconnect' });
        reconnect();
        setTimeout(() => {
            setIsReconnecting(false);
            toast.dismiss('manual-reconnect');
            if (isConnected) {
                toast.success('Connected!', { duration: 1500 });
            } else {
                toast.error('Connection failed. Please refresh the page.', { duration: 3000 });
            }
        }, 2000);
    };

    // Show ONLY SSE notifications in dropdown (not history)
    const sseNotifications = notifications.slice(0, 8);

    return (
        <div className="admin-sse-notification">
            {/* Connection Status Indicator */}
            <div 
                className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}
                title={isConnected ? 'Live notifications active' : 'Connecting...'}
            >
                <span className="status-dot"></span>
                <span className="status-text">{isConnected ? 'LIVE' : 'OFFLINE'}</span>
            </div>

            <button 
                className="sse-bell" 
                onClick={() => setShowDropdown(!showDropdown)}
                disabled={isReconnecting}
            >
                <i className="fas fa-bell"></i>
                {totalUnreadCount > 0 && <span className="sse-badge">{totalUnreadCount > 9 ? '9+' : totalUnreadCount}</span>}
                <span className={`live-dot ${isConnected ? 'connected' : 'disconnected'}`}></span>
            </button>

            {showDropdown && (
                <div className="sse-dropdown">
                    <div className="dropdown-header">
                        <h4>
                            Notifications 
                            <span className="live-text">LIVE</span>
                            {!isConnected && (
                                <button 
                                    className="reconnect-btn"
                                    onClick={handleManualReconnect}
                                    disabled={isReconnecting}
                                >
                                    <i className="fas fa-sync-alt"></i>
                                    {isReconnecting ? 'Connecting...' : 'Reconnect'}
                                </button>
                            )}
                        </h4>
                        <div className="dropdown-actions">
                            {sseNotifications.length > 0 && (
                                <button onClick={handleMarkAllRead}>Mark all read</button>
                            )}
                            {sseNotifications.length > 0 && (
                                <button onClick={handleClearAll}>Clear all</button>
                            )}
                        </div>
                    </div>
                    <div className="dropdown-body">
                        {sseNotifications.length === 0 ? (
                            <>
                                <div className="empty-state">
                                    <i className="far fa-bell-slash"></i>
                                    <p>No live notifications yet</p>
                                    <small style={{ fontSize: '0.6rem', color: '#A89F94' }}>Check history for past notifications</small>
                                </div>
                                {/* View All Button - shows even when no live notifications */}
                                <div className="view-all-btn" onClick={() => {
                                    setShowDropdown(false);
                                    setShowAllModal(true);
                                }}>
                                    <i className="fas fa-history"></i> View Notification History
                                </div>
                            </>
                        ) : (
                            <>
                                {sseNotifications.map((notif, index) => (
                                    <div
                                        key={notif.id || index}
                                        className={`sse-item ${!notif.read ? 'unread' : ''}`}
                                        style={{ borderLeftColor: getColor(notif.type) }}
                                        onClick={() => {
                                            window.location.href = notif.type === 'NEW_ORDER' ? '/admin/orders' : '/admin/payments';
                                        }}
                                    >
                                        <div className="item-icon">{getIcon(notif.type)}</div>
                                        <div className="item-content">
                                            <strong>{notif.title}</strong>
                                            <p>{notif.message}</p>
                                            <small>Just now</small>
                                        </div>
                                        {notif.source !== 'history' && (
                                            <button
                                                className="item-close"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    removeNotification(index);
                                                }}
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>
                                ))}

                                {/* View All Button */}
                                <div className="view-all-btn" onClick={() => {
                                    setShowDropdown(false);
                                    setShowAllModal(true);
                                }}>
                                    <i className="fas fa-history"></i> View All Notifications ({notificationHistory.length} total)
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Notification History Modal */}
            {showAllModal && (
                <div className="modal-overlay" onClick={() => setShowAllModal(false)}>
                    <div className="modal-container" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3><i className="fas fa-history"></i> Notification History</h3>
                            <button className="modal-close" onClick={() => setShowAllModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            {notificationHistory.length === 0 ? (
                                <div className="empty-state">
                                    <i className="far fa-bell-slash"></i>
                                    <p>No notification history</p>
                                </div>
                            ) : (
                                notificationHistory.map((notif) => (
                                    <div
                                        key={notif.id}
                                        className={`history-item ${!notif.isRead ? 'unread' : ''}`}
                                        onClick={() => {
                                            window.location.href = notif.type === 'NEW_ORDER' ? '/admin/orders' : '/admin/payments';
                                        }}
                                    >
                                        <div className="history-icon">{getIcon(notif.type)}</div>
                                        <div className="history-content">
                                            <strong>{notif.title}</strong>
                                            <p>{notif.message}</p>
                                            <small>{formatDate(notif.createdAt)}</small>
                                        </div>
                                        {!notif.isRead && <span className="unread-dot"></span>}
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="modal-footer">
                            <button className="btn-mark-read" onClick={() => dispatch(markNotificationsAsRead())}>
                                <i className="fas fa-check-double"></i> Mark All Read
                            </button>
                            <button className="btn-close" onClick={() => setShowAllModal(false)}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .admin-sse-notification { 
                    position: relative; 
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }
                
                /* Connection Status Indicator */
                .connection-status {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    padding: 4px 10px;
                    border-radius: 20px;
                    font-size: 0.65rem;
                    font-weight: 500;
                }
                .connection-status.connected {
                    background: rgba(39, 174, 96, 0.1);
                    color: #27ae60;
                }
                .connection-status.disconnected {
                    background: rgba(231, 76, 60, 0.1);
                    color: #e74c3c;
                }
                .status-dot {
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                    background: currentColor;
                    animation: pulse 1.5s infinite;
                }
                .connection-status.disconnected .status-dot {
                    animation: none;
                }
                
                .sse-bell {
                    background: none;
                    border: none;
                    font-size: 1.2rem;
                    color: #2D2A24;
                    cursor: pointer;
                    position: relative;
                    padding: 8px;
                    border-radius: 50%;
                    transition: all 0.3s;
                }
                .sse-bell:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
                .sse-bell:hover:not(:disabled) { 
                    background: rgba(212,165,116,0.1); 
                    color: #D4A574; 
                }
                
                .sse-badge {
                    position: absolute;
                    top: -5px;
                    right: -5px;
                    background: #e74c3c;
                    color: white;
                    font-size: 0.6rem;
                    min-width: 18px;
                    height: 18px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 500;
                }
                
                .live-dot {
                    position: absolute;
                    bottom: 2px;
                    right: 2px;
                    width: 10px;
                    height: 10px;
                    border-radius: 50%;
                    animation: pulse 1.5s infinite;
                }
                .live-dot.connected {
                    background: #27ae60;
                }
                .live-dot.disconnected {
                    background: #e74c3c;
                    animation: none;
                }
                
                .reconnect-btn {
                    background: none;
                    border: none;
                    font-size: 0.65rem;
                    color: #D4A574;
                    cursor: pointer;
                    margin-left: 8px;
                    padding: 2px 8px;
                    border-radius: 12px;
                    transition: all 0.3s;
                }
                .reconnect-btn:hover:not(:disabled) {
                    background: rgba(212,165,116,0.1);
                }
                .reconnect-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
                .reconnect-btn i {
                    margin-right: 4px;
                    font-size: 0.6rem;
                }
                
                @keyframes pulse {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.5; transform: scale(0.8); }
                }
                
                .sse-dropdown {
                    position: absolute;
                    top: 45px;
                    right: 0;
                    width: 380px;
                    background: white;
                    border-radius: 16px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.15);
                    z-index: 1000;
                    overflow: hidden;
                    border: 1px solid rgba(212,165,116,0.2);
                }
                
                .dropdown-header {
                    padding: 15px;
                    background: #FFFDF9;
                    border-bottom: 1px solid rgba(212,165,116,0.15);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 10px;
                }
                .dropdown-header h4 { 
                    margin: 0; 
                    font-family: 'Cormorant Garamond', serif;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    flex-wrap: wrap;
                }
                .live-text { 
                    font-size: 0.6rem; 
                    background: #27ae60; 
                    color: white; 
                    padding: 2px 8px; 
                    border-radius: 20px; 
                }
                .dropdown-actions { 
                    display: flex;
                    gap: 8px;
                }
                .dropdown-actions button { 
                    background: none; 
                    border: none; 
                    font-size: 0.7rem; 
                    cursor: pointer; 
                    color: #D4A574; 
                }
                .dropdown-actions button:hover { 
                    text-decoration: underline; 
                }
                
                .dropdown-body { 
                    max-height: 450px; 
                    overflow-y: auto; 
                }
                
                .sse-item {
                    display: flex;
                    gap: 12px;
                    padding: 12px 15px;
                    border-bottom: 1px solid rgba(212,165,116,0.1);
                    border-left: 3px solid;
                    cursor: pointer;
                    transition: background 0.3s;
                    position: relative;
                }
                .sse-item:hover { background: #F9F5F0; }
                .sse-item.unread { background: rgba(212,165,116,0.05); }
                .item-icon { font-size: 1.2rem; }
                .item-content { flex: 1; }
                .item-content p { margin: 5px 0; font-size: 0.85rem; color: #2D2A24; }
                .item-content strong { color: #D4A574; }
                .item-content small { font-size: 0.65rem; color: #A89F94; }
                .item-close { 
                    background: none; 
                    border: none; 
                    font-size: 1.2rem; 
                    cursor: pointer; 
                    color: #A89F94; 
                    opacity: 0; 
                    transition: opacity 0.3s; 
                }
                .sse-item:hover .item-close { opacity: 1; }
                .item-close:hover { color: #e74c3c; }
                
                .view-all-btn {
                    padding: 12px;
                    text-align: center;
                    border-top: 1px solid rgba(212,165,116,0.15);
                    cursor: pointer;
                    font-size: 0.7rem;
                    color: #D4A574;
                    background: #FFFDF9;
                }
                .view-all-btn:hover { background: #F9F5F0; }
                
                .empty-state { 
                    text-align: center; 
                    padding: 40px 20px; 
                    color: #A89F94; 
                }
                .empty-state i { 
                    font-size: 2rem; 
                    margin-bottom: 10px; 
                    opacity: 0.5; 
                }
                .empty-state small { 
                    display: block; 
                    margin-top: 8px; 
                }
                
                /* Modal Styles */
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.5);
                    z-index: 2000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .modal-container {
                    background: white;
                    border-radius: 20px;
                    width: 90%;
                    max-width: 550px;
                    max-height: 80vh;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.2);
                }
                .modal-header {
                    padding: 15px 20px;
                    border-bottom: 1px solid rgba(212,165,116,0.15);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: #FFFDF9;
                }
                .modal-header h3 { 
                    margin: 0; 
                    font-size: 1.1rem; 
                    font-family: 'Cormorant Garamond', serif; 
                }
                .modal-close { 
                    background: none; 
                    border: none; 
                    font-size: 1.5rem; 
                    cursor: pointer; 
                    color: #A89F94; 
                }
                .modal-close:hover { color: #e74c3c; }
                .modal-body { 
                    flex: 1; 
                    overflow-y: auto; 
                    padding: 10px 0; 
                }
                .modal-footer {
                    padding: 12px 20px;
                    border-top: 1px solid rgba(212,165,116,0.15);
                    display: flex;
                    justify-content: space-between;
                    gap: 10px;
                }
                .history-item {
                    display: flex;
                    gap: 12px;
                    padding: 12px 20px;
                    border-bottom: 1px solid rgba(212,165,116,0.08);
                    cursor: pointer;
                    position: relative;
                    transition: background 0.3s;
                }
                .history-item:hover { background: #F9F5F0; }
                .history-item.unread { background: rgba(212,165,116,0.03); }
                .history-icon { font-size: 1.2rem; }
                .history-content { flex: 1; }
                .history-content p { margin: 5px 0; font-size: 0.8rem; color: #2D2A24; }
                .history-content strong { color: #D4A574; }
                .history-content small { font-size: 0.6rem; color: #A89F94; }
                .unread-dot {
                    width: 8px;
                    height: 8px;
                    background: #D4A574;
                    border-radius: 50%;
                    position: absolute;
                    right: 20px;
                    top: 50%;
                    transform: translateY(-50%);
                }
                .btn-mark-read {
                    background: #2D2A24;
                    color: white;
                    border: none;
                    padding: 8px 16px;
                    border-radius: 30px;
                    font-size: 0.7rem;
                    cursor: pointer;
                }
                .btn-close {
                    background: transparent;
                    border: 1px solid #D4A574;
                    padding: 8px 20px;
                    border-radius: 30px;
                    font-size: 0.7rem;
                    cursor: pointer;
                    display: inline-flex;           
                    align-items: center;            
                    justify-content: center;        
                    line-height: 1;                 
                    text-align: center;             
                }
                
                @media (max-width: 576px) {
                    .sse-dropdown { width: 320px; right: -80px; }
                    .modal-container { width: 95%; margin: 10px; }
                    .connection-status .status-text {
                        display: none;
                    }
                }
            `}</style>
        </div>
    );
}

export default AdminSSENotification;