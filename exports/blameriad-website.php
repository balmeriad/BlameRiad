<?php
/**
 * Blame Riad — Official Creator Hub & Brand Booking (Single-File PHP Edition)
 * Upload this file to any PHP 7.4+ hosting (cPanel / Apache / LiteSpeed / Nginx) as index.php.
 * Booking submissions are safely appended to bookings.json in the same directory.
 */
declare(strict_types=1);
session_start();

// ---- Site Configuration ----
$site = [
    'name'             => 'Blame Riad',
    'handle'           => '@blameriad',
    'tagline'          => 'Bangladeshi Digital Creator, Vlogger & Brand Partner',
    'shortUrl'         => 'https://is.gd/blameriad',
    'facebookUrl'      => 'https://www.facebook.com/blameriad',
    'youtubeUrl'       => 'https://www.youtube.com/@blameriad',
    'instagramUrl'     => 'https://www.instagram.com/blameriad',
    'tiktokUrl'        => 'https://www.tiktok.com/@blameriad',
    'whatsapp'         => '01336556060',
    'phone'            => '01816232419',
    'email'            => 'tourblame@gmail.com',
    'bornIn'           => 'Dhaka, Bangladesh',
    'presentAddress'   => 'Dhaka, Bangladesh',
    'permanentAddress' => 'Pabna, Bangladesh',
    'shortBiography'   => 'Bangladeshi digital creator and vlogger on Facebook & YouTube curating Bengali lifestyle vlogs, automotive and motorcycle culture, mobile gaming, and brand promotional ads.',
];

$verses = [
    [
        'id'       => 'deep-solitude',
        'title'    => 'গভীর জীবনবোধ ও একাকীত্বের সুর',
        'subtitle' => 'সবচেয়ে মানানসই',
        'text'     => "আমি আসলে কেউ নই... হয়তো এক ফোঁটা শ্রাবণ, যা ঝরে পড়ার আগেই বাষ্প হয়ে যায়। চেনা শহরের অচেনা গলিতে, পুরনো ডায়েরির হলদে পাতায় ধুলোবমে জমে থাকা কিছু কাটাকুটি... পারলে কখনো পড়ে নিও!\n\nনিজের সবটুকু উজাড় করে কী লাভ, যখন জানি ছায়াটাও আলো ফুরোলে হাত ছেড়ে দেয়? আমি এই অনন্ত মহাবিশ্বের এক নিঃশব্দ দর্শক, যার পকেটে একমুঠো অবহেলা আর বুকে এক আকাশ গোপন মায়া।\n\nনিখুঁত মানুষ হয়তো আমি নই, তবে সস্তা আবেগে হারিয়ে যাওয়ার মতো বালির ঘরও আমি নই।",
    ],
    [
        'id'       => 'mysterious-poetic',
        'title'    => 'একটু রহস্যময় ও কাব্যিক',
        'subtitle' => 'Poetic Edition',
        'text'     => "কখনো ভেবেছ আমি কে? মেঘের খাঁচায় বন্দি কোনো যাযাবর হাওয়া, নাকি হেডফোনের লুপে চলতে থাকা কোনো বিষণ্ণ সুর? টেবিলের কোণে পড়ে থাকা আধপোড়া সিগারেটের ছাইয়ের মতো কিছু কথা লুকিয়ে রেখেছি... সময় হলে খুঁজে নিও!\n\nনিজেকে সস্তা করার কোনো মানে হয় না, দিনশেষে তো আমরা সবাই নিজের নিজের অন্ধকার ঘরে এক একটা দ্বীপ। বিশাল এই শূন্যতায় আমি এক টুকরো অবাধ্য জোনাকি, যার ডানায় কিছুটা জেদ আর চোখে দিগন্তজোড়া আকুলতা।\n\nআকাশের চাঁদ হয়তো আমি নই, তবে অবহেলায় কুড়িয়ে নেওয়ার মতো পথের পাথরও আমি নই।",
    ],
    [
        'id'       => 'self-respect',
        'title'    => 'আত্মসম্মান ও ব্যক্তিত্বের বহিঃপ্রকাশ',
        'subtitle' => 'সংক্ষিপ্ত ও ধারালো',
        'text'     => "আমি কে, তা জানতে হলে বুকপকেটের ছেঁড়া চিরকুটটা পড়তে হবে... যেখানে লেখা আছে, 'সবাইকে আপন ভাবতে নেই!' কী দরকার নিজেকে সঁপে দেওয়ার, যখন শেষ ট্রেনে একাই ফিরতে হবে?\n\nএই কোলাহলের মাঝে আমি এক পশলা নীরবতা, যার নিজস্ব কিছু নিয়ম আছে, কিছুটা রহস্য আছে আর আছে এক সমুদ্র পবিত্র ভালোবাসা।\n\nকারো জীবনের শ্রেষ্ঠ প্রাপ্তি হয়তো আমি নই, তবে বিনা পরিশ্রমে পেয়ে হাতছাড়া করার মতো খেলনাও আমি নই!",
    ],
];

// ---- CSRF Token ----
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

function e(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

// ---- Handle Booking / Contact Form ----
$formStatus = null;
$formMessage = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'booking') {
    $token = (string)($_POST['csrf_token'] ?? '');
    if (!hash_equals((string)$_SESSION['csrf_token'], $token)) {
        $formStatus = 'error';
        $formMessage = 'Security check failed. Please refresh the page and try again.';
    } else {
        $brand   = trim(mb_substr((string)($_POST['brand_name'] ?? ''), 0, 120));
        $contact = trim(mb_substr((string)($_POST['contact'] ?? ''), 0, 160));
        $package = trim(mb_substr((string)($_POST['package'] ?? 'Facebook Promotional Reel'), 0, 100));
        $brief   = trim(mb_substr((string)($_POST['brief'] ?? ''), 0, 2000));

        if ($brand === '' || $contact === '' || $brief === '') {
            $formStatus = 'error';
            $formMessage = 'Please fill in your name/brand, contact details, and message.';
        } else {
            $entry = [
                'id'        => uniqid('inq_', true),
                'brand'     => $brand,
                'contact'   => $contact,
                'package'   => $package,
                'brief'     => $brief,
                'createdAt' => gmdate('Y-m-d H:i:s') . ' UTC',
            ];
            $file = __DIR__ . '/bookings.json';
            $existing = [];
            if (is_file($file)) {
                $decoded = json_decode((string)file_get_contents($file), true);
                if (is_array($decoded)) {
                    $existing = $decoded;
                }
            }
            array_unshift($existing, $entry);
            $saved = @file_put_contents(
                $file,
                json_encode($existing, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE),
                LOCK_EX
            );
            if ($saved !== false) {
                $formStatus = 'success';
                $formMessage = 'Thank you! Your campaign inquiry has been saved. We will contact you soon.';
            } else {
                $formStatus = 'error';
                $formMessage = 'Could not save to bookings.json. Check folder write permissions or message on WhatsApp.';
            }
        }
    }
}

$waDigits = preg_replace('/[^0-9]/', '', $site['whatsapp']);
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($site['name']) ?> — Digital Creator &amp; Vlogger | Official Hub</title>
  <meta name="description" content="<?= e($site['shortBiography']) ?>">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=DM+Sans:wght@400;500;700&family=Hind+Siliguri:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #080c15;
      --card: #0d1322;
      --card-inner: #080c16;
      --border: #1e293b;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --red: #dc2626;
      --cyan: #22d3ee;
      --emerald: #10b981;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: 'DM Sans', 'Hind Siliguri', sans-serif;
      line-height: 1.6;
    }
    .container { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
    a { color: inherit; text-decoration: none; }
    header {
      position: sticky; top: 0; z-index: 40;
      background: rgba(8, 12, 21, 0.9);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border);
    }
    .nav { display: flex; align-items: center; justify-content: space-between; height: 64px; gap: 16px; }
    .brand { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 700; font-size: 18px; letter-spacing: -0.02em; }
    .brand span { color: var(--red); }
    .nav-links { display: flex; align-items: center; gap: 20px; font-size: 13px; color: var(--muted); }
    .nav-links a:hover { color: #fff; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 10px 18px; border-radius: 10px; font-size: 13px; font-weight: 600;
      border: 1px solid transparent; cursor: pointer; transition: 0.2s;
    }
    .btn-primary { background: var(--red); color: #fff; }
    .btn-primary:hover { background: #b91c1c; }
    .btn-outline { background: var(--card); border-color: var(--border); color: var(--text); }
    .btn-outline:hover { border-color: #475569; }
    .hero { padding: 80px 0 64px; border-bottom: 1px solid var(--border); }
    .eyebrow { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--cyan); margin-bottom: 12px; }
    h1 { font-family: 'Bricolage Grotesque', sans-serif; font-size: clamp(36px, 6vw, 62px); line-height: 1.08; letter-spacing: -0.03em; margin-bottom: 16px; }
    h2 { font-family: 'Bricolage Grotesque', sans-serif; font-size: clamp(26px, 4vw, 38px); letter-spacing: -0.02em; margin-bottom: 12px; }
    .hero p { max-width: 680px; color: var(--muted); font-size: 16px; margin-bottom: 28px; }
    .actions { display: flex; flex-wrap: wrap; gap: 12px; }
    section { padding: 64px 0; border-bottom: 1px solid var(--border); }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-top: 24px; }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 20px; margin-top: 24px; }
    .card {
      background: var(--card); border: 1px solid var(--border);
      border-radius: 16px; padding: 24px;
    }
    .card-inner { background: var(--card-inner); border: 1px solid var(--border); border-radius: 12px; padding: 16px; }
    .label { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--cyan); display: block; margin-bottom: 4px; }
    .muted { color: var(--muted); font-size: 14px; }
    .verse-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
    .verse-tab {
      background: var(--card-inner); border: 1px solid var(--border); color: var(--muted);
      padding: 7px 12px; border-radius: 8px; font-size: 12px; font-family: 'Hind Siliguri', sans-serif;
      cursor: pointer;
    }
    .verse-tab.active { background: rgba(220, 38, 38, 0.2); border-color: rgba(239, 68, 68, 0.65); color: #fff; }
    .verse-box { display: none; }
    .verse-box.active { display: block; }
    blockquote {
      font-family: 'Hind Siliguri', sans-serif; font-size: 16px;
      line-height: 1.9; white-space: pre-line; color: #f8fafc; margin-top: 10px;
    }
    form { display: grid; gap: 14px; }
    input, select, textarea {
      width: 100%; background: var(--card-inner); border: 1px solid var(--border);
      border-radius: 10px; padding: 11px 14px; color: #fff; font-size: 14px; font-family: inherit;
    }
    input:focus, select:focus, textarea:focus { outline: none; border-color: var(--red); }
    .alert { padding: 12px 14px; border-radius: 10px; font-size: 13px; margin-bottom: 14px; }
    .alert-success { background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.4); color: #6ee7b7; }
    .alert-error { background: rgba(239, 68, 68, 0.14); border: 1px solid rgba(239, 68, 68, 0.4); color: #fca5a5; }
    footer { padding: 36px 0; text-align: center; color: var(--muted); font-size: 13px; }
    @media (max-width: 640px) { .nav-links { display: none; } }
  </style>
</head>
<body>
  <header>
    <div class="container nav">
      <a href="#" class="brand"><?= e($site['name']) ?><span>.</span></a>
      <nav class="nav-links">
        <a href="#about">About</a>
        <a href="#verses">Signature Verse</a>
        <a href="#channels">Channels</a>
        <a href="#booking">Brand Booking</a>
      </nav>
      <a class="btn btn-primary" href="https://wa.me/88<?= e($waDigits) ?>" target="_blank" rel="noopener">WhatsApp</a>
    </div>
  </header>

  <main>
    <div class="hero">
      <div class="container">
        <div class="eyebrow"><?= e($site['handle']) ?> · Official Creator Hub</div>
        <h1><?= e($site['name']) ?></h1>
        <p><?= e($site['shortBiography']) ?></p>
        <div class="actions">
          <a class="btn btn-primary" href="#booking">Book a Campaign</a>
          <a class="btn btn-outline" href="<?= e($site['facebookUrl']) ?>" target="_blank" rel="noopener">Facebook Page</a>
          <a class="btn btn-outline" href="<?= e($site['youtubeUrl']) ?>" target="_blank" rel="noopener">YouTube Channel</a>
        </div>
      </div>
    </div>

    <section id="about">
      <div class="container">
        <div class="eyebrow">01 · About Blame</div>
        <h2>Biography &amp; Roots</h2>
        <div class="grid-3">
          <div class="card-inner">
            <span class="label">Born In</span>
            <strong><?= e($site['bornIn']) ?></strong>
          </div>
          <div class="card-inner">
            <span class="label">Present Address</span>
            <strong><?= e($site['presentAddress']) ?></strong>
          </div>
          <div class="card-inner">
            <span class="label">Permanent Address</span>
            <strong><?= e($site['permanentAddress']) ?></strong>
          </div>
        </div>
      </div>
    </section>

    <section id="verses">
      <div class="container">
        <div class="eyebrow">02 · About Blame · Signature Verse</div>
        <h2>Signature Verse</h2>
        <div class="card" style="margin-top: 20px;">
          <div class="verse-tabs" role="tablist">
            <?php foreach ($verses as $i => $v): ?>
              <button type="button" class="verse-tab <?= $i === 0 ? 'active' : '' ?>" onclick="selectVerse('<?= e($v['id']) ?>', this)">
                <?= e($v['title']) ?>
              </button>
            <?php endforeach; ?>
          </div>
          <?php foreach ($verses as $i => $v): ?>
            <div id="verse-<?= e($v['id']) ?>" class="verse-box <?= $i === 0 ? 'active' : '' ?>">
              <span class="label"><?= e($v['subtitle']) ?></span>
              <blockquote lang="bn"><?= e($v['text']) ?></blockquote>
            </div>
          <?php endforeach; ?>
        </div>
      </div>
    </section>

    <section id="channels">
      <div class="container">
        <div class="eyebrow">03 · Official Channels</div>
        <h2>Social Media &amp; Contact</h2>
        <div class="grid-2">
          <a class="card" href="<?= e($site['facebookUrl']) ?>" target="_blank" rel="noopener">
            <span class="label">Facebook</span>
            <strong><?= e($site['handle']) ?></strong>
            <p class="muted">Primary video &amp; community hub</p>
          </a>
          <a class="card" href="<?= e($site['youtubeUrl']) ?>" target="_blank" rel="noopener">
            <span class="label">YouTube</span>
            <strong><?= e($site['handle']) ?></strong>
            <p class="muted">Long-form vlogs &amp; ride stories</p>
          </a>
          <a class="card" href="<?= e($site['instagramUrl']) ?>" target="_blank" rel="noopener">
            <span class="label">Instagram</span>
            <strong><?= e($site['handle']) ?></strong>
            <p class="muted">Editorial stills &amp; reels</p>
          </a>
          <a class="card" href="tel:+88<?= e(preg_replace('/[^0-9]/', '', $site['phone'])) ?>">
            <span class="label">Direct Call &amp; Email</span>
            <strong><?= e($site['phone']) ?></strong>
            <p class="muted"><?= e($site['email']) ?></p>
          </a>
        </div>
      </div>
    </section>

    <section id="booking">
      <div class="container">
        <div class="eyebrow">04 · Brand Collaborations</div>
        <h2>Promotional Ad Booking</h2>
        <div class="grid-2">
          <div class="card">
            <?php if ($formStatus === 'success'): ?>
              <div class="alert alert-success"><?= e($formMessage) ?></div>
            <?php elseif ($formStatus === 'error'): ?>
              <div class="alert alert-error"><?= e($formMessage) ?></div>
            <?php endif; ?>
            <form method="post" action="#booking">
              <input type="hidden" name="action" value="booking">
              <input type="hidden" name="csrf_token" value="<?= e((string)$_SESSION['csrf_token']) ?>">
              <div>
                <label class="label" for="brand_name">Brand / Your Name</label>
                <input id="brand_name" name="brand_name" required maxlength="120" placeholder="Your name or company">
              </div>
              <div>
                <label class="label" for="contact">WhatsApp / Phone / Email</label>
                <input id="contact" name="contact" required maxlength="160" placeholder="+880...">
              </div>
              <div>
                <label class="label" for="package">Package</label>
                <select id="package" name="package">
                  <option>Dedicated Facebook Promotional Reel (BDT 2,000 - 15,000)</option>
                  <option>Cross-Platform Facebook &amp; YouTube (BDT 15,000 - 35,000)</option>
                  <option>Monthly Brand Retainer / Event Launch (BDT 35,000+)</option>
                </select>
              </div>
              <div>
                <label class="label" for="brief">Campaign Brief</label>
                <textarea id="brief" name="brief" rows="4" required maxlength="2000" placeholder="Tell us about your campaign..."></textarea>
              </div>
              <button type="submit" class="btn btn-primary">Send Booking Request</button>
            </form>
          </div>
          <div class="card">
            <span class="label">Direct Contact</span>
            <h3 style="margin-bottom: 10px;">Reach Blame Riad</h3>
            <p class="muted" style="margin-bottom: 14px;">Payments accepted via Bangladeshi bank transfer, bKash, or Nagad.</p>
            <div class="card-inner" style="margin-bottom: 10px;">
              <span class="label">WhatsApp</span>
              <strong><?= e($site['whatsapp']) ?></strong>
            </div>
            <div class="card-inner" style="margin-bottom: 10px;">
              <span class="label">Direct Phone</span>
              <strong><?= e($site['phone']) ?></strong>
            </div>
            <div class="card-inner">
              <span class="label">Official Short Link</span>
              <a href="<?= e($site['shortUrl']) ?>" target="_blank" rel="noopener"><strong><?= e($site['shortUrl']) ?></strong></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container">
      &copy; <?= date('Y') ?> <?= e($site['name']) ?> (<?= e($site['handle']) ?>). All rights reserved.
    </div>
  </footer>

  <script>
    function selectVerse(id, btn) {
      document.querySelectorAll('.verse-box').forEach(function (el) { el.classList.remove('active'); });
      document.querySelectorAll('.verse-tab').forEach(function (el) { el.classList.remove('active'); });
      var target = document.getElementById('verse-' + id);
      if (target) target.classList.add('active');
      if (btn) btn.classList.add('active');
    }
  </script>
</body>
</html>
