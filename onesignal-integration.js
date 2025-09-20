
// OneSignal Integration for Customer Notifications
class OneSignalService {
    constructor() {
        // Browser environment için environment variables
        this.appId = window.ONESIGNAL_APP_ID || 'GERÇEK_ONESIGNAL_APP_ID'; // OneSignal Dashboard'dan alın
        this.restApiKey = window.ONESIGNAL_REST_API_KEY || 'GERÇEK_ONESIGNAL_REST_API_KEY'; // OneSignal Dashboard'dan alın
        this.baseUrl = 'https://onesignal.com/api/v1';
    }

    // Yeni sipariş bildirimi gönder
    async sendOrderCreatedNotification(order, userEmail) {
        const notificationData = {
            app_id: this.appId,
            filters: [
                {"field": "email", "value": userEmail}
            ],
            headings: {
                "tr": "🎉 Sipariş Alındı!",
                "en": "🎉 Order Received!"
            },
            contents: {
                "tr": `Sipariş #${order.id} başarıyla oluşturuldu! ${order.comment_count} yorum ${order.platform?.toUpperCase()} platformu için işleme alındı.`,
                "en": `Order #${order.id} created successfully! ${order.comment_count} comments for ${order.platform?.toUpperCase()} platform.`
            },
            data: {
                orderId: order.id,
                platform: order.platform,
                type: 'order_created'
            },
            web_buttons: [
                {
                    "id": "view-order",
                    "text": "Siparişi Görüntüle",
                    "icon": "https://via.placeholder.com/16x16/00d4aa/ffffff?text=👁",
                    "url": `${window.location.origin}/dashboard.html#orders`
                }
            ]
        };

        return this.sendNotification(notificationData);
    }

    // Sipariş progress bildirimi gönder
    async sendProgressUpdateNotification(order, progress, userEmail) {
        let message = '';
        let emoji = '';

        if (progress >= 100) {
            emoji = '🎉';
            message = `Sipariş #${order.id} tamamlandı! Tüm yorumlarınız başarıyla gönderildi.`;
        } else if (progress >= 75) {
            emoji = '⚡';
            message = `Sipariş #${order.id} neredeyse tamamlandı! %${progress} tamamlandı.`;
        } else if (progress >= 50) {
            emoji = '🔄';
            message = `Sipariş #${order.id} işleme devam ediyor. %${progress} tamamlandı.`;
        } else if (progress >= 25) {
            emoji = '📝';
            message = `Sipariş #${order.id} işleme başladı! %${progress} tamamlandı.`;
        } else {
            emoji = '🚀';
            message = `Sipariş #${order.id} başlatıldı ve işleme alındı!`;
        }

        const notificationData = {
            app_id: this.appId,
            filters: [
                {"field": "email", "value": userEmail}
            ],
            headings: {
                "tr": `${emoji} Sipariş Güncellendi`,
                "en": `${emoji} Order Updated`
            },
            contents: {
                "tr": message,
                "en": message
            },
            data: {
                orderId: order.id,
                progress: progress,
                type: 'progress_update'
            },
            web_buttons: [
                {
                    "id": "view-progress",
                    "text": "İlerlemeyi Görüntüle",
                    "icon": "https://via.placeholder.com/16x16/00d4aa/ffffff?text=📊",
                    "url": `${window.location.origin}/dashboard.html#orders`
                }
            ]
        };

        return this.sendNotification(notificationData);
    }

    // Yorum detayları güncellendiğinde bildirim gönder
    async sendCommentDetailsUpdateNotification(order, filledCount, totalCount, userEmail) {
        const notificationData = {
            app_id: this.appId,
            filters: [
                {"field": "email", "value": userEmail}
            ],
            headings: {
                "tr": "📝 Yorum Detayları Güncellendi",
                "en": "📝 Comment Details Updated"
            },
            contents: {
                "tr": `Sipariş #${order.id} için ${filledCount}/${totalCount} yorum detayı işlendi. Siparişiniz ilerliyor!`,
                "en": `${filledCount}/${totalCount} comment details processed for order #${order.id}. Your order is progressing!`
            },
            data: {
                orderId: order.id,
                filledCount: filledCount,
                totalCount: totalCount,
                type: 'comment_details_update'
            },
            web_buttons: [
                {
                    "id": "view-details",
                    "text": "Detayları Görüntüle",
                    "icon": "https://via.placeholder.com/16x16/00d4aa/ffffff?text=📋",
                    "url": `${window.location.origin}/dashboard.html#orders`
                }
            ]
        };

        return this.sendNotification(notificationData);
    }

    // Genel bildirim gönderme fonksiyonu
    async sendNotification(notificationData) {
        try {
            const response = await fetch(`${this.baseUrl}/notifications`, {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${this.restApiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(notificationData)
            });

            const result = await response.json();

            if (response.ok) {
                console.log('✅ OneSignal bildirim başarıyla gönderildi:', result);
                return { success: true, data: result };
            } else {
                console.error('❌ OneSignal bildirim hatası:', result);
                return { success: false, error: result };
            }

        } catch (error) {
            console.error('❌ OneSignal API hatası:', error);
            return { success: false, error: error.message };
        }
    }

    // Kullanıcıyı email ile tagla (ilk kayıt sırasında)
    async tagUserWithEmail(playerId, email, userName) {
        try {
            const response = await fetch(`${this.baseUrl}/players/${playerId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Basic ${this.restApiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    tags: {
                        email: email,
                        name: userName,
                        registered_date: new Date().toISOString()
                    }
                })
            });

            const result = await response.json();
            console.log('✅ Kullanıcı OneSignal\'de taglandı:', result);
            return result;

        } catch (error) {
            console.error('❌ OneSignal tag hatası:', error);
            return null;
        }
    }
}

// Global instance oluştur
window.oneSignalService = new OneSignalService();

// OneSignal initialization
window.OneSignalDeferred = window.OneSignalDeferred || [];
OneSignalDeferred.push(function(OneSignal) {
    OneSignal.init({
        appId: "GERÇEK_ONESIGNAL_APP_ID", // OneSignal Dashboard'dan gerçek App ID'nizi buraya ekleyin
        safari_web_id: "web.onesignal.auto.GERÇEK_SAFARI_WEB_ID", // Safari Web ID (opsiyonel)
        notifyButton: {
            enable: true,
            text: {
                'tip.state.unsubscribed': 'Bildirimlere abone ol',
                'tip.state.subscribed': "Bildirimler açık",
                'tip.state.blocked': "Bildirimler engellenmiş",
                'message.prenotify': 'Sipariş güncellemelerini almak için bildirimlere izin verin',
                'message.action.subscribed': "Teşekkürler! Sipariş güncellemelerinizi alacaksınız",
                'message.action.resubscribed': "Tekrar bildirimler açık!",
                'message.action.unsubscribed': "Bildirimler kapatıldı",
                'dialog.main.title': 'Sipariş Bildirimleri',
                'dialog.main.button.subscribe': 'İzin Ver',
                'dialog.main.button.unsubscribe': 'Hayır Teşekkürler',
                'dialog.blocked.title': 'Bildirimler Engellendi',
                'dialog.blocked.message': "Sipariş güncellemelerini almak için tarayıcı ayarlarından bildirimleri açın"
            },
            size: 'medium',
            theme: 'default',
            position: 'bottom-right',
            colors: {
                'circle.background': '#00d4aa',
                'circle.foreground': 'white',
                'badge.background': '#00d4aa',
                'badge.foreground': 'white',
                'badge.bordercolor': 'white',
                'pulse.color': '#00d4aa',
                'dialog.button.background.hovering': '#00b894',
                'dialog.button.background': '#00d4aa',
                'dialog.button.foreground': 'white'
            }
        },
        allowLocalhostAsSecureOrigin: true
    });

    // Kullanıcı abone olduğunda email tag'i ekle
    OneSignal.on('subscriptionChange', function(isSubscribed) {
        if (isSubscribed) {
            // Kullanıcı bilgilerini al ve tag'le
            const userData = JSON.parse(localStorage.getItem('trustreviewz_user') || '{}');
            if (userData.email) {
                OneSignal.getUserId().then(function(playerId) {
                    if (playerId) {
                        const userName = `${userData.first_name || userData.firstName || ''} ${userData.last_name || userData.lastName || ''}`.trim();
                        window.oneSignalService.tagUserWithEmail(playerId, userData.email, userName);
                    }
                });
            }
        }
    });

    // Test bildirim gönder (development için)
    OneSignal.on('notificationPermissionChange', function(permissionChange) {
        console.log("OneSignal permission state changed:", permissionChange.to);
    });
});

console.log('✅ OneSignal integration loaded');
