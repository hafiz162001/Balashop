import { Router } from 'express';
import authRouter from './auth.js';
import productsRouter from './products.js';
import categoriesRouter from './categories.js';
import checkoutRouter from './checkout.js';
import ordersRouter from './orders.js';
import paymentsRouter from './payments.js';
import adminRouter from './admin.js';
import sellerRouter from './seller.js';
import vouchersRouter from './vouchers.js';
import addressesRouter from './addresses.js';
import notificationsRouter from './notifications.js';
import cartRouter from './cart.js';
import walletRouter from './wallet.js';

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/products', productsRouter);
apiRouter.use('/categories', categoriesRouter);
apiRouter.use('/checkout', checkoutRouter);
apiRouter.use('/orders', ordersRouter);
apiRouter.use('/payments', paymentsRouter);
apiRouter.use('/vouchers', vouchersRouter);
apiRouter.use('/addresses', addressesRouter);
apiRouter.use('/notifications', notificationsRouter);
apiRouter.use('/cart', cartRouter);
apiRouter.use('/wallet', walletRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/seller', sellerRouter);

apiRouter.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'E-Commerce Combo REST API v1 is online and ready.',
    version: '1.0.0',
    interactive_demo: '/demo.html',
    seller_center: '/seller.html',
    postman_collection: '/ecommerce_api_collection.json',
    endpoints: {
      auth: '/api/v1/auth',
      products: '/api/v1/products',
      categories: '/api/v1/categories',
      checkout: '/api/v1/checkout',
      orders: '/api/v1/orders',
      payments: '/api/v1/payments',
      vouchers: '/api/v1/vouchers',
      addresses: '/api/v1/addresses',
      notifications: '/api/v1/notifications',
      cart: '/api/v1/cart',
      wallet: '/api/v1/wallet',
      admin: '/api/v1/admin',
      seller: '/api/v1/seller',
    },
  });
});

export default apiRouter;
