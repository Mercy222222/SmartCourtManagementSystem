<?php
class Jwt
{
    private static function getSecret(): string
    {
        $envSecret = getenv('JWT_SECRET');
        if ($envSecret && strlen($envSecret) >= 16) {
            return $envSecret;
        }
        // Development-only fallback; always set JWT_SECRET in production .env
        return 'dev_only_change_me_smartcourt_secret_key';
    }

    public static function encode(array $payload, int $ttlSeconds = 604800): string
    {
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        $headerEncoded = self::base64UrlEncode($header);

        $now = time();
        $payload['iat'] = $now;
        $payload['exp'] = $now + $ttlSeconds;
        $payloadEncoded = self::base64UrlEncode(json_encode($payload));

        $signature = hash_hmac('sha256', $headerEncoded . '.' . $payloadEncoded, self::getSecret(), true);
        $signatureEncoded = self::base64UrlEncode($signature);

        return $headerEncoded . '.' . $payloadEncoded . '.' . $signatureEncoded;
    }

    public static function decode(string $token)
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return false;
        }

        [$header, $payload, $signature] = $parts;

        $headerDecoded = json_decode(self::base64UrlDecode($header), true);
        if (!is_array($headerDecoded) || ($headerDecoded['alg'] ?? '') !== 'HS256') {
            return false;
        }

        $validSignature = self::base64UrlEncode(
            hash_hmac('sha256', $header . '.' . $payload, self::getSecret(), true)
        );

        if (!hash_equals($validSignature, $signature)) {
            return false;
        }

        $payloadDecoded = json_decode(self::base64UrlDecode($payload), true);
        if (!is_array($payloadDecoded)) {
            return false;
        }

        // Require exp claim to exist and be in the future
        if (!isset($payloadDecoded['exp']) || !is_numeric($payloadDecoded['exp']) || (int)$payloadDecoded['exp'] < time()) {
            return false;
        }

        return $payloadDecoded;
    }

    private static function base64UrlEncode(string $data): string
    {
        return str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($data));
    }

    private static function base64UrlDecode(string $data): string
    {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $data .= str_repeat('=', 4 - $remainder);
        }
        return base64_decode(str_replace(['-', '_'], ['+', '/'], $data));
    }
}
?>
