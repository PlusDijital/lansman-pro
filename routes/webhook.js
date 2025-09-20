
const express = require('express');
const router = express.Router();

// OneSignal webhook endpoints
router.post('/notification-displayed', (req, res) => {
    console.log('📱 OneSignal: Notification displayed', req.body);
    
    // Burada notification gösterildiğinde yapılacak işlemler
    // Örnek: analitik tracking, database güncelleme vs.
    
    res.status(200).json({ success: true, message: 'Notification displayed webhook received' });
});

router.post('/notification-clicked', (req, res) => {
    console.log('👆 OneSignal: Notification clicked', req.body);
    
    // Burada notification tıklandığında yapılacak işlemler
    // Örnek: kullanıcı engagement tracking, conversion tracking vs.
    
    res.status(200).json({ success: true, message: 'Notification clicked webhook received' });
});

router.post('/notification-dismissed', (req, res) => {
    console.log('❌ OneSignal: Notification dismissed', req.body);
    
    // Burada notification kapatıldığında yapılacak işlemler
    // Örnek: dismiss rate tracking vs.
    
    res.status(200).json({ success: true, message: 'Notification dismissed webhook received' });
});

module.exports = router;
