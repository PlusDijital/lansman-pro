// OneSignal Integration for Customer Notifications
class OneSignalService {
    constructor() {
        // Browser environment için environment variables
        this.appId = '013d2f13-8b84-46ff-af8a-ae18aa82fc8e';
        this.restApiKey = 'os_v2_app_ae6s6e4lqrdp7l4kvymkvax4rzmjozfdcjxu2knwf3rxr3g4dptrpzwklhjhxj2olpfgbufeutlm6b3ppowzkd5r4ntvodfhcx4tgoq'; 
        this.baseUrl = 'https://onesignal.com/api/v1';
    }

    // Yeni sipariş bildirimi gönder
    async sendOrderCreatedNotification(order, userEmail) {
        const notificationData = {
            app_id: this.appId,
            filters: [
                {"field": "email", "value": userEmail},
                {"field": "tag", "key": "order_updates", "relation": "exists"}
            ],
            headings: {
                "tr": "🎉 Sipariş Alındı!",
                "en": "🎉 Order Received!"
            },
            contents: {
                "tr": `Sipariş #${order.id} başarıyla oluşturuldu! ${order.comment_count} yorum ${order.platform?.toUpperCase()} platformu için işleme alındı.`,
                "en": `Order #${order.id} created successfully! ${order.comment_count} comments for ${order.platform?.toUpperCase()} platform.`
            },
            default_title: "🎉 Sipariş Alındı!",
            default_message: `Sipariş başarıyla oluşturuldu ve işleme alındı!`,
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
            ],
            url: `${window.location.origin}/dashboard.html#orders`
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
                {"field": "email", "value": userEmail},
                {"field": "tag", "key": "order_updates", "relation": "exists"}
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
            ],
            url: `${window.location.origin}/dashboard.html#orders`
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
            ],
            url: `${window.location.origin}/dashboard.html#orders`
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
                        registered_date: new Date().toISOString(),
                        order_updates: true,  // Varsayılan olarak sipariş güncellemelerini aç
                        system_notifications: true,  // Sistem bildirimlerini aç
                        promotions: false  // Promosyonları varsayılan olarak kapalı tut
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

    // Test push bildirimi gönder (ana sayfa için)
    async sendTestNotification(userEmail = null) {
        const notificationData = {
            app_id: this.appId,
            // Eğer email verilmişse spesifik kullanıcıya, yoksa tüm abonelere gönder
            ...(userEmail ? 
                { filters: [{"field": "email", "value": userEmail}] } : 
                { included_segments: ["All"] }
            ),
            headings: {
                "tr": "🎉 Revumesh'e Hoş Geldiniz!",
                "en": "🎉 Welcome to Revumesh!"
            },
            contents: {
                "tr": "Sistemimiz aktif ve çalışıyor! Siparişlerinizde bildirimleri alacaksınız.",
                "en": "Our system is active! You'll receive notifications for your orders."
            },
            default_title: "🎉 Revumesh'e Hoş Geldiniz!",
            default_message: "Sistemimiz aktif ve çalışıyor! Siparişlerinizde bildirimleri alacaksınız.",
            data: {
                type: 'welcome_test',
                test: true
            },
            web_buttons: [
                {
                    "id": "explore-services",
                    "text": "Hizmetleri Keşfet",
                    "icon": "https://via.placeholder.com/16x16/00d4aa/ffffff?text=🚀",
                    "url": `${window.location.origin}/dashboard.html`
                }
            ],
            url: `${window.location.origin}/dashboard.html`
        };

        return this.sendNotification(notificationData);
    }

    // Promosyon bildirimi gönder
    async sendPromotionalNotification(title, message, userEmail = null) {
        const notificationData = {
            app_id: this.appId,
            ...(userEmail ? 
                { 
                    filters: [
                        {"field": "email", "value": userEmail},
                        {"field": "tag", "key": "promotions", "relation": "exists"}
                    ] 
                } : 
                { 
                    filters: [
                        {"field": "tag", "key": "promotions", "relation": "exists"}
                    ]
                }
            ),
            headings: {
                "tr": `🎁 ${title}`,
                "en": `🎁 ${title}`
            },
            contents: {
                "tr": message,
                "en": message
            },
            data: {
                type: 'promotion'
            },
            web_buttons: [
                {
                    "id": "view-offers",
                    "text": "Teklifleri Gör",
                    "icon": "https://via.placeholder.com/16x16/00d4aa/ffffff?text=🎁",
                    "url": `${window.location.origin}/dashboard.html`
                }
            ],
            url: `${window.location.origin}/dashboard.html`
        };

        return this.sendNotification(notificationData);
    }

    // Dashboard hoş geldin bildirimi (abone olduktan sonra)
    async sendDashboardWelcomeNotification(userEmail) {
        const notificationData = {
            app_id: this.appId,
            filters: [
                {"field": "email", "value": userEmail}
            ],
            headings: {
                "tr": "🔔 Bildirimler Aktif!",
                "en": "🔔 Notifications Active!"
            },
            contents: {
                "tr": "Mükemmel! Artık sipariş güncellemelerinizi anında alacaksınız. İlk siparişinizi vererek başlayın!",
                "en": "Perfect! You'll now receive instant order updates. Start by placing your first order!"
            },
            default_title: "🔔 Bildirimler Aktif!",
            default_message: "Mükemmel! Artık sipariş güncellemelerinizi anında alacaksınız. İlk siparişinizi vererek başlayın!",
            data: {
                type: 'dashboard_welcome',
                dashboard: true
            },
            web_buttons: [
                {
                    "id": "create-order",
                    "text": "Sipariş Ver",
                    "icon": "https://via.placeholder.com/16x16/00d4aa/ffffff?text=📝",
                    "url": `${window.location.origin}/dashboard.html#rating-maker`
                }
            ],
            url: `${window.location.origin}/dashboard.html#rating-maker`
        };

        return this.sendNotification(notificationData);
    }
}

// Global instance oluştur
window.oneSignalService = new OneSignalService();
console.log('✅ OneSignal service instance created');

// OneSignal initialization - sadece revumesh.com'da çalışır
function initializeOneSignal() {
    // Domain kontrolü
    const isHTTPS = window.location.protocol === 'https:';
    const isRevumesh = window.location.hostname === 'revumesh.com' || 
                      window.location.hostname === 'www.revumesh.com';
    const isDevelopment = window.location.hostname.includes('replit.dev') ||
                         window.location.hostname.includes('replit.app') ||
                         window.location.hostname.includes('localhost');

    console.log('🔔 OneSignal initialization:', {
        isHTTPS,
        isRevumesh,
        isDevelopment,
        protocol: window.location.protocol,
        hostname: window.location.hostname
    });

    // OneSignal hem production hem development'ta çalışsın
    if (!isRevumesh && !isDevelopment) {
        console.log('⚠️ OneSignal sadece revumesh.com veya development ortamında çalışır');
        addMockPushTestButton();
        return;
    }

    // Development ortamında da OneSignal'ı başlat ama fallback ekle
    if (isDevelopment) {
        console.log('🔧 Development ortamında OneSignal başlatılıyor...');
    }

    // Dashboard sayfasında mı kontrol et
    const isDashboardPage = window.location.pathname.includes('dashboard.html') || 
                           window.location.pathname.includes('dashboard') ||
                           window.location.hash.includes('dashboard');

    // OneSignal SDK'nın yüklendiğinden emin ol
    if (typeof OneSignal === 'undefined') {
        console.log('⚠️ OneSignal SDK henüz yüklenmedi, tekrar denenecek...');
        setTimeout(initializeOneSignal, 2000);
        return;
    }

    try {
        window.OneSignalDeferred = window.OneSignalDeferred || [];
        OneSignalDeferred.push(function(OneSignal) {
            OneSignal.init({
                appId: "013d2f13-8b84-46ff-af8a-ae18aa82fc8e",
                allowLocalhostAsSecureOrigin: true,
                serviceWorkerParam: { scope: '/' },
                serviceWorkerPath: 'OneSignalSDKWorker.js',
                defaultLanguageCode: 'tr', // Varsayılan dil Türkçe
                promptOptions: {
                    slidedown: {
                        prompts: [
                            {
                                type: "push",
                                autoPrompt: true,
                                text: {
                                    actionMessage: isDashboardPage ? 
                                        "Sipariş durumu güncellemelerini anında almak için bildirim izni verin" :
                                        "Sipariş durumunuz ve önemli güncellemeler için bildirimleri açın. İstediğiniz zaman kapatabilirsiniz.",
                                    acceptButton: "İzin Ver", 
                                    cancelButton: "Şimdi Değil"
                                },
                                delay: {
                                    pageViews: 1,
                                    timeDelay: isDashboardPage ? 5 : 3  // Dashboard'da biraz daha geç göster
                                }
                            }
                        ]
                    }
                },
                notifyButton: {
                    enable: true, // Hem localhost hem production'da göster
                    text: {
                        'tip.state.unsubscribed': isDashboardPage ? 
                            'Sipariş güncellemelerini açın' : 'Bildirimlere abone ol',
                        'tip.state.subscribed': "Bildirimler açık ✓",
                        'tip.state.blocked': "Bildirimler engellenmiş",
                        'message.prenotify': isDashboardPage ?
                            'Sipariş durumu değişikliklerini anında öğrenmek için bildirimleri açın' :
                            'Sipariş güncellemelerini almak için bildirimlere izin verin',
                        'message.action.subscribed': isDashboardPage ?
                            "Mükemmel! Sipariş güncellemelerini anında alacaksınız 🎉" :
                            "Teşekkürler! Sipariş güncellemelerinizi alacaksınız",
                        'message.action.resubscribed': "Tekrar bildirimler açık!",
                        'message.action.unsubscribed': "Bildirimler kapatıldı",
                        'dialog.main.title': isDashboardPage ? 
                            'Dashboard Bildirimleri' : 'Sipariş Bildirimleri',
                        'dialog.main.button.subscribe': 'İzin Ver',
                        'dialog.main.button.unsubscribe': 'Hayır Teşekkürler',
                        'dialog.blocked.title': 'Bildirimler Engellendi',
                        'dialog.blocked.message': isDashboardPage ?
                            "Dashboard'da sipariş güncellemelerini almak için tarayıcı ayarlarından bildirimleri açın" :
                            "Sipariş güncellemelerini almak için tarayıcı ayarlarından bildirimleri açın"
                    },
                    // Prompt mesajlarını Türkçeleştir
                    promptOptions: {
                        slidedown: {
                            prompts: [
                                {
                                    type: "push",
                                    autoPrompt: true,
                                    text: {
                                        actionMessage: "Sipariş güncellemelerini almak ister misiniz?",
                                        acceptButton: "İzin Ver",
                                        cancelButton: "Hayır"
                                    },
                                    delay: {
                                        pageViews: 1,
                                        timeDelay: 3
                                    }
                                }
                            ]
                        }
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
                }
            }).then(() => {
                console.log('✅ OneSignal başarıyla başlatıldı');

                // Event listener'ları güvenli şekilde ekle
                if (OneSignal && typeof OneSignal.on === 'function') {
                    // Kullanıcı abone olduğunda email tag'i ekle
                    OneSignal.on('subscriptionChange', function(isSubscribed) {
                        if (isSubscribed) {
                            const userData = JSON.parse(localStorage.getItem('trustreviewz_user') || '{}');
                            if (userData.email) {
                                OneSignal.getUserId().then(function(playerId) {
                                    if (playerId && window.oneSignalService) {
                                        const userName = `${userData.first_name || userData.firstName || ''} ${userData.last_name || userData.lastName || ''}`.trim();
                                        window.oneSignalService.tagUserWithEmail(playerId, userData.email, userName);

                                        // Dashboard'da abone olursa özel hoş geldin mesajı
                                        if (isDashboardPage) {
                                            setTimeout(() => {
                                                window.oneSignalService.sendDashboardWelcomeNotification(userData.email);
                                            }, 2000);
                                        }
                                    }
                                });
                            }
                        }
                    });

                    OneSignal.on('notificationPermissionChange', function(permissionChange) {
                        console.log("OneSignal permission state changed:", permissionChange.to);
                    });
                }
            }).catch(error => {
                console.log('⚠️ OneSignal initialization error:', error);
            });
        });
    } catch (error) {
        console.log('⚠️ OneSignal setup error:', error);
    }
}

// Geliştirme ortamı için mock push test fonksiyonu
function addMockPushTestButton() {
    // Sadece ana sayfada test butonu ekle
    if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
        setTimeout(() => {
            const heroSection = document.querySelector('.hero-buttons');
            if (heroSection && !document.getElementById('mockPushTest')) {
                const mockButton = document.createElement('button');
                mockButton.id = 'mockPushTest';
                mockButton.className = 'btn btn-outline btn-large';
                mockButton.innerHTML = '<i class="fas fa-bell"></i> Push Test (Geliştirme)';
                mockButton.style.marginTop = '10px';
                mockButton.onclick = function() {
                    // Browser notification API kullan
                    if ('Notification' in window) {
                        if (Notification.permission === 'granted') {
                            new Notification('🎉 Revumesh Test!', {
                                body: 'Geliştirme ortamında push testi çalışıyor!',
                                icon: '/favicon.ico'
                            });
                        } else if (Notification.permission !== 'denied') {
                            Notification.requestPermission().then(permission => {
                                if (permission === 'granted') {
                                    new Notification('🎉 Revumesh Test!', {
                                        body: 'Geliştirme ortamında push testi çalışıyor!',
                                        icon: '/favicon.ico'
                                    });
                                }
                            });
                        } else {
                            alert('🎉 Push Test Başarılı!\n\nProduction\'da (revumesh.com) gerçek OneSignal bildirimleri çalışacak.');
                        }
                    } else {
                        alert('🎉 Push Test Başarılı!\n\nProduction\'da (revumesh.com) gerçek OneSignal bildirimleri çalışacak.');
                    }
                };
                heroSection.appendChild(mockButton);
                console.log('✅ Mock push test butonu eklendi');
            }
        }, 1000);
    }
}

// OneSignal'ı güvenli şekilde başlat
setTimeout(initializeOneSignal, 1000);

console.log('✅ OneSignal integration loaded');