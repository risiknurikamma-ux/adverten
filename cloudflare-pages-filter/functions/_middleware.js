export async function onRequest(context) {
    // 1. Ambil respon asli (halaman index.html yang berisi Histats)
    const response = await context.next();
    
    // 2. Deteksi kode negara dari header Cloudflare (Contoh: 'ID', 'US', 'SG')
    const countryCode = context.request.headers.get('cf-ipcountry') || 'US';

    // Daftar kode negara Asia & Afrika
    const asiaCountries = [
        'AF', 'AM', 'AZ', 'BD', 'BH', 'BN', 'BT', 'CN', 'CY', 'GE', 
        'ID', 'IL', 'IN', 'IQ', 'IR', 'JO', 'JP', 'KG', 'KH', 'KP', 
        'KR', 'KW', 'KZ', 'LA', 'LB', 'LK', 'MM', 'MN', 'MO', 'MV', 
        'MY', 'NP', 'OM', 'PH', 'PK', 'QA', 'SA', 'SG', 'SY', 'TH', 
        'TJ', 'TL', 'TM', 'TR', 'TW', 'UZ', 'VN', 'YE'
    ];

    const africaCountries = [
        'AO', 'BF', 'BI', 'BJ', 'BW', 'CD', 'CF', 'CG', 'CI', 'CM', 
        'CV', 'DJ', 'DZ', 'EG', 'ER', 'ET', 'GA', 'GH', 'GM', 'GN', 
        'GQ', 'GW', 'KE', 'KM', 'LR', 'LS', 'LY', 'MA', 'MG', 'ML', 
        'MR', 'MU', 'MW', 'MZ', 'NA', 'NE', 'NG', 'RW', 'SC', 'SD', 
        'SL', 'SN', 'SO', 'SS', 'ST', 'SV', 'SZ', 'TD', 'TG', 'TN', 
        'TZ', 'UG', 'ZA', 'ZM', 'ZW'
    ];

    // 3. Tentukan URL tujuan berdasarkan negara
    let targetUrl = 'https://www.youtube.com'; // Default

    if (asiaCountries.includes(countryCode)) {
        targetUrl = 'https://www.facebook.com';
    } else if (africaCountries.includes(countryCode)) {
        targetUrl = 'https://www.google.com';
    }

    // 4. Suntikkan script redirect ke dalam HTML secara real-time sebelum dikirim ke browser
    const redirectScript = `
        <script>
            setTimeout(function() {
                window.location.href = "${targetUrl}";
            }, 100);
        </script>
    </head>
    `;

    // Mengubah isi HTML asli untuk menyisipkan script redirect tepat sebelum tag </head>
    const oldBody = await response.text();
    const newBody = oldBody.replace('</head>', redirectScript);

    return new Response(newBody, response);
}