const fs = require('fs');
const path = require('path');
const { cert, getApps, initializeApp } = require('firebase-admin/app');
const { getMessaging: getAdminMessaging } = require('firebase-admin/messaging');
const supabase = require('./supabase');

let messagingClient = null;
let initialized = false;

function getMessaging() {
  if (initialized) return messagingClient;
  initialized = true;

  const configuredPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (!configuredPath) {
    console.warn('[fcm] FIREBASE_SERVICE_ACCOUNT_PATH not set — push notifications disabled.');
    return null;
  }

  const resolvedPath = path.isAbsolute(configuredPath)
    ? configuredPath
    : path.resolve(process.cwd(), configuredPath);

  if (!fs.existsSync(resolvedPath)) {
    console.warn(`[fcm] Service account file not found at ${resolvedPath} — push disabled.`);
    return null;
  }

  try {
    const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
    if (getApps().length === 0) {
      initializeApp({ credential: cert(serviceAccount) });
    }
    messagingClient = getAdminMessaging();
    return messagingClient;
  } catch (err) {
    console.error('[fcm] Failed to initialize Firebase Admin:', err.message);
    return null;
  }
}

async function saveDeviceToken({ org_id, user_id, fcm_token, platform = 'android' }) {
  const { error } = await supabase
    .from('device_tokens')
    .upsert(
      { org_id, user_id, fcm_token, platform, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,fcm_token' },
    );
  if (error) throw new Error(error.message);
}

async function removeDeviceToken({ user_id, fcm_token }) {
  let query = supabase.from('device_tokens').delete().eq('user_id', user_id);
  if (fcm_token) query = query.eq('fcm_token', fcm_token);
  const { error } = await query;
  if (error) throw new Error(error.message);
}

async function sendPushToOrg(orgId, { title, body, data = {} }) {
  const messaging = getMessaging();
  if (!messaging || !orgId) return;

  const { data: rows, error } = await supabase
    .from('device_tokens')
    .select('fcm_token')
    .eq('org_id', orgId);

  if (error || !rows?.length) return;

  const tokens = rows.map(r => r.fcm_token).filter(Boolean);
  if (tokens.length === 0) return;

  const stringData = Object.fromEntries(
    Object.entries(data).map(([k, v]) => [k, String(v ?? '')]),
  );

  const response = await messaging.sendEachForMulticast({
    tokens,
    notification: { title, body },
    data: stringData,
    android: {
      priority: 'high',
      notification: {
        channelId: 'ckr_messages',
        sound: 'default',
      },
    },
  });

  // Clean up expired / invalid tokens
  const badTokens = [];
  response.responses.forEach((resp, idx) => {
    if (!resp.success) {
      const code = resp.error?.code;
      if (
        code === 'messaging/registration-token-not-registered' ||
        code === 'messaging/invalid-registration-token'
      ) {
        badTokens.push(tokens[idx]);
      }
    }
  });

  if (badTokens.length > 0) {
    await supabase.from('device_tokens').delete().in('fcm_token', badTokens);
  }
}

module.exports = { getMessaging, saveDeviceToken, removeDeviceToken, sendPushToOrg };
