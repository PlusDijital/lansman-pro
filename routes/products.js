
const express = require('express');
const router = express.Router();

// Etsy ürün bilgilerini çek
router.post('/fetch-etsy-product', async (req, res) => {
  try {
    const { productUrl } = req.body;

    if (!productUrl || !productUrl.includes('etsy.com')) {
      return res.status(400).json({ error: 'Geçerli bir Etsy URL\'si girin' });
    }

    // Etsy URL'sinden listing ID'sini çıkar
    const listingIdMatch = productUrl.match(/\/listing\/(\d+)/);
    if (!listingIdMatch) {
      return res.status(400).json({ error: 'Etsy listing ID\'si bulunamadı' });
    }

    const listingId = listingIdMatch[1];

    try {
      // Etsy API anahtarı yoksa web scraping ile çek
      const productInfo = await scrapeEtsyProduct(productUrl);
      
      res.json({
        success: true,
        product: {
          id: listingId,
          title: productInfo.title,
          price: productInfo.price,
          currency: productInfo.currency || 'USD',
          shopName: productInfo.shopName,
          rating: productInfo.rating,
          reviewCount: productInfo.reviewCount,
          imageUrl: productInfo.imageUrl
        }
      });

    } catch (scrapeError) {
      console.error('Scraping hatası:', scrapeError);
      
      // Fallback: Temel bilgiler ile devam et
      res.json({
        success: true,
        product: {
          id: listingId,
          title: 'Etsy Ürünü',
          price: null,
          currency: 'USD',
          shopName: 'Etsy Shop',
          rating: null,
          reviewCount: null,
          imageUrl: null
        },
        warning: 'Ürün bilgileri tam olarak alınamadı'
      });
    }

  } catch (error) {
    console.error('Ürün bilgisi alma hatası:', error);
    res.status(500).json({ error: 'Ürün bilgileri alınamadı' });
  }
});

// Basit web scraping fonksiyonu
async function scrapeEtsyProduct(url) {
  // Node.js için cheerio kullanarak scraping yapılabilir
  // Şimdilik mock data döndürelim
  
  // Bu kısım gerçek projede cheerio ve axios ile implement edilecek
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        title: 'Handmade Jewelry',
        price: 25.99,
        currency: 'USD',
        shopName: 'CreativeShop',
        rating: 4.8,
        reviewCount: 156,
        imageUrl: 'https://example.com/product-image.jpg'
      });
    }, 1000);
  });
}

module.exports = router;
