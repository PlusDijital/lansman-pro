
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
    
    // Default olarak dashboard'a yönlendir
    let targetUrl = `${self.location.origin}/dashboard.html`;
    
    // Eğer notification data'da URL varsa onu kullan
    if (event.notification.data && event.notification.data.url) {
        targetUrl = event.notification.data.url;
    }
    
    // Sipariş ID'si varsa dashboard'ın orders sekmesine yönlendir
    if (event.notification.data && event.notification.data.orderId) {
        targetUrl = `${self.location.origin}/dashboard.html#orders`;
    }
    
    event.waitUntil(
        clients.matchAll({type: 'window'}).then(function(clientList) {
            // Eğer zaten bir dashboard penceresi açıksa onu kullan
            for (var i = 0; i < clientList.length; i++) {
                var client = clientList[i];
                if (client.url.includes('dashboard.html') && 'focus' in client) {
                    return client.focus();
                }
            }
            
            // Yoksa yeni pencere aç
            if (clients.openWindow) {
                return clients.openWindow(targetUrl);
            }
        })
    );
});

console.log('✅ OneSignal Service Worker loaded with message handlers');
