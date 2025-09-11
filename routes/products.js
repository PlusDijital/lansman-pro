
const express = require('express');
const router = express.Router();

// DISABLED: Generic product fetch endpoint - Removed per user request
// router.post('/fetch', async (req, res) => {
//   try {
//     const { url, platform } = req.body;
//     if (!url || !platform) {
//       return res.status(400).json({ 
//         success: false,
//         message: 'URL ve platform bilgisi gerekli' 
//       });
//     }
//     console.log(`🔍 ${platform.toUpperCase()} ürün bilgileri çekiliyor:`, url);
//     let productData;
//     switch (platform) {
//       case 'etsy':
//         productData = await fetchEtsyProduct(url);
//         break;
//       case 'ebay':
//         productData = await fetchEbayProduct(url);
//         break;
//       case 'fiverr':
//         productData = await fetchFiverrProduct(url);
//         break;
//       default:
//         return res.status(400).json({ 
//           success: false,
//           message: 'Desteklenmeyen platform' 
//         });
//     }
//     res.json({
//       success: true,
//       ...productData
//     });
//   } catch (error) {
//     console.error('Ürün bilgisi alma hatası:', error);
//     res.status(500).json({ 
//       success: false,
//       message: error.message || 'Ürün bilgileri alınamadı' 
//     });
//   }
// });

// Etsy ürün bilgilerini çek
async function fetchEtsyProduct(url) {
  console.log('🔍 Etsy ürün verisi çekiliyor:', url);
  
  if (!url.includes('etsy.com')) {
    throw new Error('Geçerli bir Etsy URL\'si girin');
  }

  // Listing ID'sini çıkar
  const listingIdMatch = url.match(/\/listing\/(\d+)/);
  if (!listingIdMatch) {
    throw new Error('Etsy listing ID\'si bulunamadı');
  }

  const listingId = listingIdMatch[1];
  console.log('📋 Listing ID bulundu:', listingId);

  // Mock data - gerçek projede web scraping veya API kullanılacak
  console.log('⏱️ Simülasyon başlıyor...');
  await new Promise(resolve => setTimeout(resolve, 800)); // Daha kısa timeout
  console.log('✅ Simülasyon tamamlandı');

  const mockProducts = [
    {
      name: 'Handmade Silver Ring',
      price: 29.99,
      imageUrl: 'https://i.etsystatic.com/example1.jpg',
      shopName: 'SilverCraft Studio',
      rating: 4.8,
      reviewCount: 234
    },
    {
      name: 'Vintage Leather Journal',
      price: 45.50,
      imageUrl: 'https://i.etsystatic.com/example2.jpg',
      shopName: 'Vintage Treasures',
      rating: 4.9,
      reviewCount: 189
    },
    {
      name: 'Custom Photo Frame',
      price: 18.99,
      imageUrl: 'https://i.etsystatic.com/example3.jpg',
      shopName: 'Creative Frames',
      rating: 4.7,
      reviewCount: 156
    }
  ];

  const randomProduct = mockProducts[Math.floor(Math.random() * mockProducts.length)];

  return {
    platform: 'etsy',
    id: listingId,
    name: randomProduct.name,
    price: randomProduct.price,
    currency: 'USD',
    imageUrl: randomProduct.imageUrl,
    shopName: randomProduct.shopName,
    rating: randomProduct.rating,
    reviewCount: randomProduct.reviewCount
  };
}

// eBay ürün bilgilerini çek
async function fetchEbayProduct(url) {
  if (!url.includes('ebay.com')) {
    throw new Error('Geçerli bir eBay URL\'si girin');
  }

  // Item ID'sini çıkar
  const itemIdMatch = url.match(/\/itm\/(\d+)/);
  if (!itemIdMatch) {
    throw new Error('eBay item ID\'si bulunamadı');
  }

  const itemId = itemIdMatch[1];

  console.log('⏱️ eBay simülasyon başlıyor...');
  await new Promise(resolve => setTimeout(resolve, 600));
  console.log('✅ eBay simülasyon tamamlandı');

  const mockProducts = [
    {
      name: 'iPhone 14 Pro Max Case',
      price: 15.99,
      imageUrl: 'https://i.ebayimg.com/example1.jpg',
      sellerName: 'TechAccessories Plus',
      condition: 'New'
    },
    {
      name: 'Wireless Bluetooth Headphones',
      price: 89.99,
      imageUrl: 'https://i.ebayimg.com/example2.jpg',
      sellerName: 'AudioWorld',
      condition: 'New'
    }
  ];

  const randomProduct = mockProducts[Math.floor(Math.random() * mockProducts.length)];

  return {
    platform: 'ebay',
    id: itemId,
    name: randomProduct.name,
    price: randomProduct.price,
    currency: 'USD',
    imageUrl: randomProduct.imageUrl,
    sellerName: randomProduct.sellerName,
    condition: randomProduct.condition
  };
}

// Fiverr servis bilgilerini çek
async function fetchFiverrProduct(url) {
  if (!url.includes('fiverr.com')) {
    throw new Error('Geçerli bir Fiverr URL\'si girin');
  }

  console.log('⏱️ Fiverr simülasyon başlıyor...');
  await new Promise(resolve => setTimeout(resolve, 500));
  console.log('✅ Fiverr simülasyon tamamlandı');

  const mockServices = [
    {
      name: 'I will create a professional logo design',
      price: 25.00,
      imageUrl: 'https://fiverr-res.cloudinary.com/example1.jpg',
      sellerName: 'design_master',
      rating: 4.9,
      reviewCount: 1247
    },
    {
      name: 'I will write engaging blog content',
      price: 15.00,
      imageUrl: 'https://fiverr-res.cloudinary.com/example2.jpg',
      sellerName: 'content_writer_pro',
      rating: 4.8,
      reviewCount: 892
    }
  ];

  const randomService = mockServices[Math.floor(Math.random() * mockServices.length)];

  return {
    platform: 'fiverr',
    name: randomService.name,
    price: randomService.price,
    currency: 'USD',
    imageUrl: randomService.imageUrl,
    sellerName: randomService.sellerName,
    rating: randomService.rating,
    reviewCount: randomService.reviewCount
  };
}

module.exports = router;
