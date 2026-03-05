import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function getSupabaseAdmin() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );
}

// Generate VAPID keys using Web Crypto API
async function generateVapidKeys() {
  const keyPair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign"]
  );

  const publicKeyRaw = await crypto.subtle.exportKey("raw", keyPair.publicKey);
  const privateKeyJwk = await crypto.subtle.exportKey("jwk", keyPair.privateKey);

  const publicKeyBase64 = arrayBufferToBase64Url(publicKeyRaw);

  return {
    publicKey: publicKeyBase64,
    privateKey: JSON.stringify(privateKeyJwk),
  };
}

function arrayBufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToUint8Array(base64Url: string): Uint8Array {
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob(padded);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

async function getOrCreateVapidKeys(supabase: ReturnType<typeof createClient>) {
  const { data: pubRow } = await supabase
    .from("app_settings")
    .select("value")
    .eq("key", "vapid_public_key")
    .single();

  const { data: privRow } = await supabase
    .from("app_settings")
    .select("value")
    .eq("key", "vapid_private_key")
    .single();

  if (pubRow && privRow) {
    return { publicKey: pubRow.value, privateKey: privRow.value };
  }

  const keys = await generateVapidKeys();

  await supabase.from("app_settings").upsert([
    { key: "vapid_public_key", value: keys.publicKey },
    { key: "vapid_private_key", value: keys.privateKey },
  ]);

  return keys;
}

// Web Push encryption (simplified implementation)
async function sendPushNotification(
  subscription: { endpoint: string; p256dh: string; auth: string },
  payload: string,
  vapidKeys: { publicKey: string; privateKey: string }
) {
  try {
    // Import the VAPID private key
    const privateKeyJwk = JSON.parse(vapidKeys.privateKey);
    const privateKey = await crypto.subtle.importKey(
      "jwk",
      privateKeyJwk,
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["sign"]
    );

    // Create VAPID JWT
    const audience = new URL(subscription.endpoint).origin;
    const vapidJwt = await createVapidJwt(audience, privateKey, vapidKeys.publicKey);

    // Encrypt payload
    const encrypted = await encryptPayload(
      payload,
      subscription.p256dh,
      subscription.auth
    );

    // Send to push service
    const response = await fetch(subscription.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Encoding": "aes128gcm",
        "Content-Length": encrypted.body.byteLength.toString(),
        TTL: "86400",
        Authorization: `vapid t=${vapidJwt}, k=${vapidKeys.publicKey}`,
      },
      body: encrypted.body,
    });

    if (!response.ok) {
      const text = await response.text();
      console.error(`Push failed (${response.status}): ${text}`);
      return { success: false, status: response.status };
    }

    return { success: true, status: response.status };
  } catch (error) {
    console.error("Push error:", error);
    return { success: false, error: String(error) };
  }
}

async function createVapidJwt(
  audience: string,
  privateKey: CryptoKey,
  publicKeyBase64: string
): Promise<string> {
  const header = { typ: "JWT", alg: "ES256" };
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    aud: audience,
    exp: now + 12 * 60 * 60,
    sub: "mailto:contact@rafaelmelinsky.dev",
  };

  const headerB64 = btoa(JSON.stringify(header))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const payloadB64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

  const input = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    privateKey,
    input
  );

  // Convert DER signature to raw r||s format
  const sigArray = new Uint8Array(signature);
  let r: Uint8Array, s: Uint8Array;
  
  if (sigArray.length === 64) {
    r = sigArray.slice(0, 32);
    s = sigArray.slice(32);
  } else {
    // DER format
    const rLen = sigArray[3];
    const rStart = 4;
    const rBytes = sigArray.slice(rStart, rStart + rLen);
    r = rBytes.length > 32 ? rBytes.slice(rBytes.length - 32) : rBytes;
    
    const sStart = rStart + rLen + 2;
    const sLen = sigArray[sStart - 1];
    const sBytes = sigArray.slice(sStart, sStart + sLen);
    s = sBytes.length > 32 ? sBytes.slice(sBytes.length - 32) : sBytes;
  }

  const rawSig = new Uint8Array(64);
  rawSig.set(r.length < 32 ? new Uint8Array([...new Array(32 - r.length).fill(0), ...r]) : r, 0);
  rawSig.set(s.length < 32 ? new Uint8Array([...new Array(32 - s.length).fill(0), ...s]) : s, 32);

  const sigB64 = arrayBufferToBase64Url(rawSig.buffer);
  return `${headerB64}.${payloadB64}.${sigB64}`;
}

async function encryptPayload(
  payload: string,
  p256dhBase64: string,
  authBase64: string
): Promise<{ body: ArrayBuffer }> {
  // Generate ephemeral ECDH key pair
  const localKeyPair = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveBits"]
  );

  // Import subscriber's public key
  const subscriberKeyRaw = base64UrlToUint8Array(p256dhBase64);
  const subscriberKey = await crypto.subtle.importKey(
    "raw",
    subscriberKeyRaw,
    { name: "ECDH", namedCurve: "P-256" },
    false,
    []
  );

  // Derive shared secret
  const sharedSecret = await crypto.subtle.deriveBits(
    { name: "ECDH", public: subscriberKey },
    localKeyPair.privateKey,
    256
  );

  // Get auth secret
  const authSecret = base64UrlToUint8Array(authBase64);

  // Export local public key
  const localPublicKeyRaw = await crypto.subtle.exportKey("raw", localKeyPair.publicKey);
  const localPublicKeyBytes = new Uint8Array(localPublicKeyRaw);

  // HKDF for IKM
  const ikmInfo = new TextEncoder().encode("WebPush: info\0");
  const ikmContext = new Uint8Array(ikmInfo.length + subscriberKeyRaw.length + localPublicKeyBytes.length);
  ikmContext.set(ikmInfo, 0);
  ikmContext.set(subscriberKeyRaw, ikmInfo.length);
  ikmContext.set(localPublicKeyBytes, ikmInfo.length + subscriberKeyRaw.length);

  const ikmKey = await crypto.subtle.importKey("raw", authSecret, { name: "HKDF" }, false, ["deriveBits"]);
  const ikm = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(sharedSecret), info: ikmContext },
    ikmKey,
    256
  );

  // Derive content encryption key and nonce
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prkKey = await crypto.subtle.importKey("raw", ikm, { name: "HKDF" }, false, ["deriveBits"]);

  const cekInfo = new TextEncoder().encode("Content-Encoding: aes128gcm\0");
  const cekBits = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-256", salt, info: cekInfo },
    prkKey,
    128
  );

  const nonceInfo = new TextEncoder().encode("Content-Encoding: nonce\0");
  const nonceBits = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-256", salt, info: nonceInfo },
    prkKey,
    96
  );

  // Encrypt with AES-GCM
  const aesKey = await crypto.subtle.importKey("raw", cekBits, { name: "AES-GCM" }, false, ["encrypt"]);
  const payloadBytes = new TextEncoder().encode(payload);
  
  // Add padding delimiter
  const padded = new Uint8Array(payloadBytes.length + 1);
  padded.set(payloadBytes);
  padded[payloadBytes.length] = 2; // padding delimiter

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: nonceBits, tagLength: 128 },
    aesKey,
    padded
  );

  // Build aes128gcm content
  const recordSize = new Uint8Array(4);
  new DataView(recordSize.buffer).setUint32(0, padded.length + 16 + 1, false);

  const header = new Uint8Array(salt.length + 4 + 1 + localPublicKeyBytes.length);
  header.set(salt, 0);
  header.set(recordSize, 16);
  header[20] = localPublicKeyBytes.length;
  header.set(localPublicKeyBytes, 21);

  const body = new Uint8Array(header.length + encrypted.byteLength);
  body.set(header, 0);
  body.set(new Uint8Array(encrypted), header.length);

  return { body: body.buffer };
}

// --- Input validation helpers ---

function validateSubscriptionInput(subscription: any): string | null {
  if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
    return "Missing required subscription fields";
  }

  // Validate endpoint is a valid HTTPS URL
  try {
    const endpointUrl = new URL(subscription.endpoint);
    if (endpointUrl.protocol !== "https:") {
      return "Endpoint must use HTTPS";
    }
  } catch {
    return "Invalid endpoint URL";
  }

  // Validate key format (base64url) and length
  const base64urlPattern = /^[A-Za-z0-9_-]+$/;
  const p256dh = subscription.keys.p256dh;
  const auth = subscription.keys.auth;

  if (!base64urlPattern.test(p256dh) || p256dh.length < 20 || p256dh.length > 200) {
    return "Invalid p256dh key format or length";
  }
  if (!base64urlPattern.test(auth) || auth.length < 10 || auth.length > 100) {
    return "Invalid auth key format or length";
  }

  // Validate endpoint length
  if (subscription.endpoint.length > 2000) {
    return "Endpoint URL too long";
  }

  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const path = url.pathname.split("/").pop();
  const supabase = getSupabaseAdmin();

  try {
    // GET /vapid-key - Return public VAPID key
    if (req.method === "GET" && path === "vapid-key") {
      const keys = await getOrCreateVapidKeys(supabase);
      return new Response(JSON.stringify({ publicKey: keys.publicKey }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // POST /subscribe - Save push subscription
    if (req.method === "POST" && path === "subscribe") {
      const { subscription } = await req.json();
      
      const validationError = validateSubscriptionInput(subscription);
      if (validationError) {
        return new Response(JSON.stringify({ error: validationError }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { error } = await supabase.from("push_subscriptions").upsert(
        {
          endpoint: subscription.endpoint,
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
        { onConflict: "endpoint" }
      );

      if (error) throw error;

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // POST /send - Send push notification to all subscribers
    if (req.method === "POST" && path === "send") {
      // Verify authentication
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const supabaseClient = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!,
        { global: { headers: { Authorization: authHeader } } }
      );
      const { data: { user } } = await supabaseClient.auth.getUser();
      if (!user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { title, message, announcementId } = await req.json();
      const vapidKeys = await getOrCreateVapidKeys(supabase);

      // Get all subscriptions
      const { data: subscriptions } = await supabase
        .from("push_subscriptions")
        .select("*");

      if (!subscriptions || subscriptions.length === 0) {
        return new Response(JSON.stringify({ sent: 0, message: "No subscribers" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const payload = JSON.stringify({ title, message, url: "/" });
      let sent = 0;
      const failed: string[] = [];

      for (const sub of subscriptions) {
        const result = await sendPushNotification(
          { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
          payload,
          vapidKeys
        );
        if (result.success) {
          sent++;
        } else {
          failed.push(sub.endpoint);
          // Remove invalid subscriptions (410 Gone)
          if (result.status === 410 || result.status === 404) {
            await supabase.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
          }
        }
      }

      // Mark announcement as sent
      if (announcementId) {
        await supabase
          .from("announcements")
          .update({ sent_push: true })
          .eq("id", announcementId);
      }

      return new Response(
        JSON.stringify({ sent, total: subscriptions.length, failed: failed.length }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // POST /unsubscribe - Remove push subscription (requires matching subscription keys)
    if (req.method === "POST" && path === "unsubscribe") {
      const { subscription } = await req.json();
      
      if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
        return new Response(JSON.stringify({ error: "Invalid subscription data" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Verify the subscription matches before deleting (proof of ownership)
      const { data: existing } = await supabase
        .from("push_subscriptions")
        .select("endpoint, p256dh, auth")
        .eq("endpoint", subscription.endpoint)
        .single();

      if (
        !existing ||
        existing.p256dh !== subscription.keys.p256dh ||
        existing.auth !== subscription.keys.auth
      ) {
        return new Response(JSON.stringify({ error: "Subscription not found or mismatch" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      await supabase.from("push_subscriptions").delete().eq("endpoint", subscription.endpoint);

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Push notification error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
