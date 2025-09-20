
// OneSignal Service Worker - Enhanced version
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

// Message event handler'ı ilk yüklemede tanımla
self.addEventListener('message', function(event) {
    console.log('📩 Service Worker message received:', event.data);
    
    // OneSignal mesajları için
    if (event.data && event.data.type) {
        switch(event.data.type) {
            case 'SKIP_WAITING':
                self.skipWaiting();
                break;
            case 'CLIENTS_CLAIM':
                self.clients.claim();
                break;
            default:
                console.log('🔄 Unknown message type:', event.data.type);
        }
    }
});

// Push event handler'ı da ekle
self.addEventListener('push', function(event) {
    console.log('📬 Push notification received:', event);
    
    // OneSignal push notification'ları otomatik handle eder
    // Ama custom handling gerekirse buraya ekleyebiliriz
});

// Notification click handler
self.addEventListener('notificationclick', function(event) {
    console.log('👆 Notification clicked:', event);
    
    event.notification.close();
    
    // URL varsa aç
    if (event.notification.data && event.notification.data.url) {
        event.waitUntil(
            clients.openWindow(event.notification.data.url)
        );
    }
});

console.log('✅ OneSignal Service Worker loaded with message handlers');
