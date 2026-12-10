<?php
// Güncel Vergiler – basit ziyaretçi sayacı (paylaşımlı hosting / PHP).
// Günlük tekil (çerez ile) ve tüm zamanların toplamını JSON dosyasında tutar.
// Üçüncü taraf servis veya veritabanı gerektirmez. Veri: counter-data.json (bu dosyanın yanında).
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$file  = __DIR__ . '/counter-data.json';
$today = gmdate('Y-m-d', time() + 3 * 3600); // Türkiye saatine göre gün
$seen  = isset($_COOKIE['gv_day']) ? $_COOKIE['gv_day'] : '';
$isNew = ($seen !== $today);

$data = ['total' => 0, 'days' => []];
$fp = @fopen($file, 'c+');
if ($fp !== false) {
    flock($fp, LOCK_EX);
    $raw = stream_get_contents($fp);
    $decoded = json_decode($raw, true);
    if (is_array($decoded)) $data = $decoded;
    if (!isset($data['total'])) $data['total'] = 0;
    if (!isset($data['days']) || !is_array($data['days'])) $data['days'] = [];

    if ($isNew) {
        $data['total'] += 1;
        $data['days'][$today] = (isset($data['days'][$today]) ? $data['days'][$today] : 0) + 1;
        if (count($data['days']) > 120) {       // son 90 günü sakla
            ksort($data['days']);
            $data['days'] = array_slice($data['days'], -90, null, true);
        }
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($data));
    }
    flock($fp, LOCK_UN);
    fclose($fp);
}

if ($isNew) {
    setcookie('gv_day', $today, [
        'expires'  => time() + 86400,
        'path'     => '/',
        'samesite' => 'Lax',
    ]);
}

$todayCount = isset($data['days'][$today]) ? $data['days'][$today] : 0;
echo json_encode(['today' => $todayCount, 'total' => $data['total']]);
