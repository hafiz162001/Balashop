<?php

namespace App\Http\Middleware;

use App\Services\DatadogApmService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class DatadogTracingMiddleware
{
    protected float $startTime;
    protected int $traceId;
    protected int $spanId;

    public function __construct(protected DatadogApmService $datadog)
    {
        $this->startTime = microtime(true);
        // Generate random 63-bit integer for Datadog Trace & Span IDs
        $this->traceId = random_int(1_000_000, 9_223_372_036_854_775_807);
        $this->spanId = random_int(1_000_000, 9_223_372_036_854_775_807);
    }

    public function handle(Request $request, Closure $next): Response
    {
        // Attach trace ID to request for correlation
        $request->attributes->set('datadog_trace_id', $this->traceId);
        $request->attributes->set('datadog_span_id', $this->spanId);

        /** @var Response $response */
        $response = $next($request);

        // Include trace header for frontend correlation
        $response->headers->set('X-Datadog-Trace-Id', (string) $this->traceId);
        $response->headers->set('X-Datadog-Span-Id', (string) $this->spanId);

        return $response;
    }

    /**
     * Handle tasks after the response has been sent to the browser.
     */
    public function terminate(Request $request, Response $response): void
    {
        $this->datadog->recordHttpTrace(
            $request,
            $response,
            $this->startTime,
            $this->traceId,
            $this->spanId
        );
    }
}
