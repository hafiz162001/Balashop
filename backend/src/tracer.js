import tracer from 'dd-trace';

// Initialize Datadog tracer if configured
if (process.env.DD_API_KEY || process.env.DD_TRACE_ENABLED === 'true') {
  tracer.init({
    service: process.env.DD_SERVICE || 'ecommerce-backend',
    env: process.env.DD_ENV || 'development',
    version: process.env.DD_VERSION || '1.0.0',
    logInjection: true,
  });
  console.log('[Datadog] APM Tracer initialized successfully.');
} else {
  console.log('[Datadog] Tracer ready (Set DD_API_KEY to send traces to Datadog cloud).');
}

export default tracer;
