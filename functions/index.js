const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');

const geminiApiKey = defineSecret('GEMINI_API_KEY');
initializeApp();

async function enforceUserRateLimit(uid) {
  const db = getFirestore();
  const reference = db.doc(`luminaAiRateLimits/${uid}`);
  const now = Date.now();
  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(reference);
    const data = snapshot.data();
    const windowStart = data?.windowStart instanceof Timestamp ? data.windowStart.toMillis() : 0;
    const count = Number.isInteger(data?.count) ? data.count : 0;
    if (!snapshot.exists || now - windowStart >= 60000) {
      transaction.set(reference, { windowStart: Timestamp.fromMillis(now), count: 1 });
      return;
    }
    if (count >= 10) {
      throw new HttpsError('resource-exhausted', 'Too many AI requests. Please wait a minute and try again.');
    }
    transaction.update(reference, { count: count + 1 });
  });
}

exports.generateAI = onCall({
  region: 'asia-east1',
  timeoutSeconds: 60,
  memory: '256MiB',
  maxInstances: 5,
  secrets: [geminiApiKey]
}, async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in with Google before using AI.');
  }

  const { promptText, expectJson = false } = request.data || {};
  if (typeof promptText !== 'string' || promptText.trim().length === 0 || promptText.length > 8000) {
    throw new HttpsError('invalid-argument', 'promptText must contain 1 to 8,000 characters.');
  }
  if (typeof expectJson !== 'boolean') {
    throw new HttpsError('invalid-argument', 'expectJson must be a boolean.');
  }
  await enforceUserRateLimit(request.auth.uid);

  const apiKey = geminiApiKey.value();
  if (!apiKey) {
    throw new HttpsError('failed-precondition', 'The Gemini API key is not configured on the server.');
  }

  let response;
  try {
    response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      signal: AbortSignal.timeout(50000),
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: expectJson
          ? { responseMimeType: 'application/json', maxOutputTokens: 2048 }
          : { maxOutputTokens: 2048 }
      })
    });
  } catch (error) {
    console.error('Gemini request failed:', error.message);
    throw new HttpsError('unavailable', 'The AI service could not be reached. Please try again.');
  }

  if (!response.ok) {
    const details = await response.text();
    console.error(`Gemini API returned ${response.status}:`, details.slice(0, 1000));
    if (response.status === 429) {
      throw new HttpsError('resource-exhausted', 'The AI service is busy. Please try again shortly.');
    }
    if (response.status === 400 || response.status === 403) {
      throw new HttpsError('failed-precondition', 'The AI request or server API key was rejected.');
    }
    throw new HttpsError('internal', 'The AI service returned an error.');
  }

  const result = await response.json();
  const text = result?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim();
  if (!text) {
    throw new HttpsError('unavailable', 'The AI service returned no text. Please try again.');
  }

  return { text, model: 'gemini-3.8-flash' };
});

