import { Router } from 'express';
import authRouter from './auth.js';
import productsRouter from './products.js';
import categoriesRouter from './categories.js';
import checkoutRouter from './checkout.js';
import ordersRouter from './orders.js';
import paymentsRouter from './payments.js';
import adminRouter from './admin.js';

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/products', productsRouter);
apiRouter.use('/categories', categoriesRouter);
apiRouter.use('/checkout', checkoutRouter);
apiRouter.use('/orders', ordersRouter);
apiRouter.use('/payments', paymentsRouter);
apiRouter.use('/admin', adminRouter);

export default apiRouter;
