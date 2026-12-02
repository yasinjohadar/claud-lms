// Mirrors the `configTemplates` objects in the old admin/pages/app-storage/{create,edit}.blade.php —
// one field spec per AppStorageConfig::DRIVERS key, driving both the dynamic form
// and the "collect config for test-connection" logic.

export const DRIVER_FIELDS = {
    local: [
        { key: 'path', label: 'المسار (اختياري)', type: 'text', default: 'public' },
    ],
    s3: [
        { key: 'access_key_id', label: 'Access Key ID', type: 'text', required: true },
        { key: 'secret_access_key', label: 'Secret Access Key', type: 'password', required: true },
        { key: 'bucket', label: 'Bucket', type: 'text', required: true },
        { key: 'region', label: 'Region', type: 'text', default: 'us-east-1' },
        { key: 'endpoint', label: 'Endpoint (لـ S3-compatible)', type: 'text', placeholder: 'https://s3.region.amazonaws.com' },
        { key: 'use_path_style', label: 'Use Path Style Endpoint', type: 'checkbox' },
    ],
    digitalocean: [
        { key: 'access_key_id', label: 'Access Key ID', type: 'text', required: true },
        { key: 'secret_access_key', label: 'Secret Access Key', type: 'password', required: true },
        { key: 'bucket', label: 'Bucket', type: 'text', required: true },
        { key: 'region', label: 'Region', type: 'select', default: 'nyc3', options: [
            { value: 'nyc3', label: 'NYC3' }, { value: 'nyc1', label: 'NYC1' }, { value: 'sfo3', label: 'SFO3' },
            { value: 'sgp1', label: 'SGP1' }, { value: 'sfo2', label: 'SFO2' }, { value: 'ams3', label: 'AMS3' },
        ] },
    ],
    wasabi: [
        { key: 'access_key_id', label: 'Access Key ID', type: 'text', required: true },
        { key: 'secret_access_key', label: 'Secret Access Key', type: 'password', required: true },
        { key: 'bucket', label: 'Bucket', type: 'text', required: true },
        { key: 'region', label: 'Region', type: 'select', default: 'us-east-1', options: [
            { value: 'us-east-1', label: 'US East 1' }, { value: 'us-west-1', label: 'US West 1' },
            { value: 'eu-central-1', label: 'EU Central 1' }, { value: 'ap-northeast-1', label: 'AP Northeast 1' },
        ] },
    ],
    backblaze: [
        { key: 'access_key_id', label: 'Access Key ID', type: 'text', required: true },
        { key: 'secret_access_key', label: 'Secret Access Key', type: 'password', required: true },
        { key: 'bucket', label: 'Bucket', type: 'text', required: true },
        { key: 'region', label: 'Region', type: 'text', default: 'us-west-000', placeholder: 'us-west-000' },
    ],
    cloudflare_r2: [
        { key: 'account_id', label: 'Account ID', type: 'text', required: true, placeholder: 'Account ID من Cloudflare' },
        { key: 'access_key_id', label: 'Access Key ID', type: 'text', required: true },
        { key: 'secret_access_key', label: 'Secret Access Key', type: 'password', required: true },
        { key: 'bucket', label: 'Bucket', type: 'text', required: true },
    ],
    google_drive: [
        { key: 'client_id', label: 'Client ID', type: 'text', required: true },
        { key: 'client_secret', label: 'Client Secret', type: 'password', required: true },
        { key: 'refresh_token', label: 'Refresh Token', type: 'text', required: true },
        { key: 'folder_id', label: 'Folder ID (اختياري)', type: 'text', placeholder: 'ID المجلد في Google Drive' },
    ],
    dropbox: [
        { key: 'access_token', label: 'Access Token', type: 'text', required: true },
    ],
    ftp: [
        { key: 'protocol', label: 'Protocol', type: 'select', default: 'ftp', options: [{ value: 'ftp', label: 'FTP' }, { value: 'sftp', label: 'SFTP' }] },
        { key: 'host', label: 'Host', type: 'text', required: true },
        { key: 'username', label: 'Username', type: 'text', required: true },
        { key: 'password', label: 'Password', type: 'password', required: true },
        { key: 'port', label: 'Port', type: 'number', default: 21 },
        { key: 'root', label: 'Root Path', type: 'text', default: '/' },
        { key: 'use_tls', label: 'Use TLS', type: 'checkbox' },
        { key: 'passive', label: 'Passive Mode', type: 'checkbox', default: true },
    ],
    sftp: [
        { key: 'host', label: 'Host', type: 'text', required: true },
        { key: 'username', label: 'Username', type: 'text', required: true },
        { key: 'password', label: 'Password', type: 'password', required: true },
        { key: 'port', label: 'Port', type: 'number', default: 22 },
        { key: 'root', label: 'Root Path', type: 'text', default: '/' },
    ],
    azure: [
        { key: 'account_name', label: 'Account Name', type: 'text', required: true },
        { key: 'account_key', label: 'Account Key', type: 'password', required: true },
        { key: 'container', label: 'Container', type: 'text', required: true },
    ],
    bunny: [
        { key: 'storage_zone', label: 'Storage Zone Name', type: 'text', required: true, placeholder: 'اسم Storage Zone من Bunny' },
        { key: 'api_key', label: 'API Key (FTP Password)', type: 'password', required: true, placeholder: 'API Key أو FTP Password' },
        { key: 'region', label: 'Region', type: 'select', default: 'de', options: [
            { value: 'de', label: 'DE (Germany)' }, { value: 'uk', label: 'UK (United Kingdom)' }, { value: 'ny', label: 'NY (New York)' },
            { value: 'la', label: 'LA (Los Angeles)' }, { value: 'sg', label: 'SG (Singapore)' }, { value: 'syd', label: 'SYD (Sydney)' },
            { value: 'br', label: 'BR (Brazil)' }, { value: 'jh', label: 'JH (Johannesburg)' },
        ] },
        { key: 'pull_zone', label: 'Pull Zone URL (اختياري)', type: 'text', placeholder: 'https://your-pull-zone.b-cdn.net' },
    ],
};

// Builds the initial `config` object for a driver — used on Create (all defaults)
// and on Edit (defaults merged under the decrypted, secret-stripped saved config).
export function buildInitialConfig(driver, saved = {}) {
    const fields = DRIVER_FIELDS[driver] || [];
    const config = {};
    fields.forEach((field) => {
        if (field.type === 'checkbox') {
            config[field.key] = saved[field.key] ?? field.default ?? false;
        } else if (saved[field.key] !== undefined && saved[field.key] !== null) {
            config[field.key] = saved[field.key];
        } else {
            config[field.key] = field.default ?? '';
        }
    });
    // Password-type fields always start blank (never prefilled, matching the old Blade UX).
    fields.filter((f) => f.type === 'password').forEach((f) => { config[f.key] = ''; });
    return config;
}

// Mirrors the JS "collect config fields for test-connection" logic: password
// fields are only included if the user actually typed something.
export function collectTestableConfig(driver, config) {
    const fields = DRIVER_FIELDS[driver] || [];
    const result = {};
    fields.forEach((field) => {
        if (field.type === 'password') {
            if (config[field.key]) result[field.key] = config[field.key];
        } else if (field.type === 'checkbox') {
            result[field.key] = !!config[field.key];
        } else {
            result[field.key] = config[field.key] ?? '';
        }
    });
    return result;
}
