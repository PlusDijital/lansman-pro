// OneSignal Push Notification Integration
console.log('OneSignal integration has been removed from the system');

// Original OneSignal integration code disabled for development
// Uncomment and configure when deploying to production with HTTPS

/*
// OneSignal Configuration
window.OneSignalDeferred = window.OneSignalDeferred || [];

OneSignalDeferred.push(function(OneSignal) {
    OneSignal.init({
        appId: "YOUR_ONESIGNAL_APP_ID", // Replace with your OneSignal App ID
        safari_web_id: "web.onesignal.auto.YOUR_SAFARI_WEB_ID", // Replace if using Safari
        
        // Notification settings
        notifyButton: {
            enable: true,
            size: 'medium',
            theme: 'default',
            position: 'bottom-right',
            prenotify: true,
            showCredit: false,
            text: {
                'tip.state.unsubscribed': 'Bildirimleri aç',
                'tip.state.subscribed': "Bildirimler açık",
                'tip.state.blocked': "Bildirimler engellenmiş",
                'message.prenotify': 'Yeni siparişler ve güncellemeler için bildirimleri açın',
                'message.action.subscribed': "Bildirimler başarıyla açıldı!",
                'message.action.resubscribed': "Bildirimler yeniden açıldı!",
                'message.action.unsubscribed': "Bildirimler kapandı",
                'dialog.main.title': 'Revumesh Bildirimleri',
                'dialog.main.button.subscribe': 'Bildirimleri Aç',
                'dialog.main.button.unsubscribe': 'Bildirimleri Kapat',
                'dialog.blocked.title': 'Bildirimler Engellendi',
                'dialog.blocked.message': "Bildirimleri açmak için tarayıcı ayarlarından izin verin."
            }
        },
        
        // Welcome notification
        welcomeNotification: {
            "title": "Revumesh'e Hoş Geldiniz!",
            "message": "Sipariş güncellemeleri ve önemli bildirimler için bildirimler açık.",
            "url": window.location.origin + "/dashboard.html"
        },
        
        // Prompt settings
        promptOptions: {
            slidedown: {
                prompts: [
                    {
                        type: "push",
                        autoPrompt: false,
                        text: {
                            actionMessage: "Yeni siparişler ve güncellemeler için bildirimleri açmak ister misiniz?",
                            acceptButton: "İzin Ver",
                            cancelButton: "Hayır"
                        },
                        delay: {
                            pageViews: 1,
                            timeDelay: 10
                        }
                    }
                ]
            }
        }
    });
    
    // Event listeners
    OneSignal.on('subscriptionChange', function (isSubscribed) {
        console.log("OneSignal subscription changed:", isSubscribed);
        if (isSubscribed) {
            // User subscribed
            localStorage.setItem('notifications_enabled', 'true');
            showNotificationSuccess();
        } else {
            // User unsubscribed
            localStorage.setItem('notifications_enabled', 'false');
        }
    });
    
    OneSignal.on('notificationPermissionChange', function(permission) {
        console.log("OneSignal permission changed:", permission);
    });
    
    // Get user ID for backend integration
    OneSignal.getUserId().then(function(userId) {
        if (userId) {
            localStorage.setItem('onesignal_user_id', userId);
            console.log("OneSignal User ID:", userId);
            
            // Send to backend if user is logged in
            if (localStorage.getItem('trustreviewz_token')) {
                updateNotificationSettings(userId);
            }
        }
    });
});

// Helper functions
function showNotificationSuccess() {
    if (typeof showAlert === 'function') {
        showAlert('Bildirimler başarıyla açıldı! 🔔', 'success');
    }
}

function updateNotificationSettings(userId) {
    const token = localStorage.getItem('trustreviewz_token');
    if (!token) return;
    
    fetch('/api/users/notification-settings', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            onesignal_user_id: userId,
            notifications_enabled: true
        })
    }).catch(error => {
        console.log('Notification settings update failed:', error);
    });
}

// Manual prompt function
function promptForNotifications() {
    if (window.OneSignal) {
        OneSignal.showSlidedownPrompt();
    }
}

// Make function globally available
window.promptForNotifications = promptForNotifications;
*/