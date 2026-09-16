<?php

namespace App\Services;

use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class DatadogApmService
{
    protected string $agentUrl;
    protected string $serviceName;
    protected string $env;
    protected bool $enabled;

    public function __construct()
    {
        $this->agentUrl = env('DATADOG_TRACE_AGENT_URL', 'http://127.0.0.1:8126/v0.4/traces');
        $this->serviceName = env('DATADOG_SERVICE_NAME', 'ecommerce-backend');
        $this->env = env('APP_ENV', 'local');
        $this->enabled = (bool) env('DATADOG_APM_ENABLED', true);
    }

    /**
     * Send an APM trace span to the Datadog Agent.
     */
    public function recordHttpTrace(
        Request $request,
        Response $response,
        float $startTime,
        int $traceId,
        int $spanId
    ): void {
        if (!$this->enabled) {
            return;
        }

        $durationNs = (int) ((microtime(true) - $startTime) * 1_000_000_000);
        $startNs = (int) ($startTime * 1_000_000_000);
        $statusCode = (string) $response->getStatusCode();
        $route = $request->route() ? $request->route()->uri() : $request->path();

        $span = [
            'trace_id' => $traceId,
            'span_id' => $spanId,
            'name' => 'laravel.request',
            'resource' => "{$request->method()} /{$route}",
            'service' => $this->serviceName,
            'type' => 'web',
            'start' => $startNs,
            'duration' => max(1000, $durationNs),
            'meta' => [
                'env' => $this->env,
                'version' => '1.0.0',
                'http.method' => $request->method(),
                'http.url' => $request->fullUrl(),
                'http.status_code' => $statusCode,
                'http.route' => $route,
                'client.ip' => $request->ip(),
            ],
            'metrics' => [
                '_sampling_priority_v1' => 1,
            ],
        ];

        if ($request->user()) {
            $span['meta']['usr.id'] = (string) $request->user()->id;
            $span['meta']['usr.role'] = (string) ($request->user()->role ?? 'customer');
        }

        if ($response->getStatusCode() >= 500) {
            $span['error'] = 1;
        }

        $this->sendTraceAsync([[$span]]);
    }

    /**
     * Sends the trace with low timeout so it never blocks or slows down user requests.
     */
    protected function sendTraceAsync(array $payload): void
    {
        try {
            $ch = curl_init($this->agentUrl);
            curl_setopt_array($ch, [
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => json_encode($payload),
                CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_TIMEOUT_MS => 200, // 200ms max timeout
                CURLOPT_CONNECTTIMEOUT_MS => 100,
            ]);
            curl_exec($ch);
            curl_close($ch);
        } catch (\Throwable $e) {
            // Silently fail to protect application runtime
        }
    }
}
