import { GoogleGenerativeAI } from "@google/generative-ai";

class APIKeyManager {
  constructor() {
    this.apiKeys = [];
    this.currentKeyIndex = 0;

    // Load all API keys from environment
    let keyIndex = 1;
    while (true) {
      const key = process.env[`GEMINI_API_KEY_${keyIndex}`];
      if (!key) break;

      this.apiKeys.push({
        key,
        index: keyIndex,
        model: null,
        failCount: 0,
        lastSuccess: Date.now(),
      });
      keyIndex++;
    }

    if (this.apiKeys.length === 0) {
      console.warn("⚠️  No Gemini API keys found in environment");
      return;
    }

    // Initialize models for all keys
    this.apiKeys.forEach((apiKey) => {
      try {
        const genAI = new GoogleGenerativeAI(apiKey.key);
        // Use gemini-2.0-flash-exp for interviews (best balance)
        apiKey.model = genAI.getGenerativeModel({
          model: "gemini-2.0-flash-exp",
        });
        console.log(
          `✅ API Key #${apiKey.index} initialized with gemini-2.0-flash-exp (${apiKey.key.substring(0, 10)}...)`,
        );
      } catch (error) {
        console.error(
          `❌ Failed to initialize API Key #${apiKey.index}:`,
          error.message,
        );
      }
    });

    console.log(
      `🔑 API Key Manager: ${this.apiKeys.length} keys loaded for interviews`,
    );
  }

  getModel() {
    if (this.apiKeys.length === 0) return null;

    // Find first healthy key
    for (let i = 0; i < this.apiKeys.length; i++) {
      const index = (this.currentKeyIndex + i) % this.apiKeys.length;
      const apiKey = this.apiKeys[index];

      // Skip keys with too many recent failures
      if (apiKey.failCount > 3) {
        const timeSinceLastFail = Date.now() - apiKey.lastSuccess;
        // Reset after 5 minutes
        if (timeSinceLastFail > 5 * 60 * 1000) {
          apiKey.failCount = 0;
        } else {
          continue;
        }
      }

      if (apiKey.model) {
        this.currentKeyIndex = index;
        return { model: apiKey.model, keyIndex: apiKey.index };
      }
    }

    return null;
  }

  reportSuccess(keyIndex) {
    const apiKey = this.apiKeys.find((k) => k.index === keyIndex);
    if (apiKey) {
      apiKey.failCount = 0;
      apiKey.lastSuccess = Date.now();
    }
  }

  reportFailure(keyIndex, error) {
    const apiKey = this.apiKeys.find((k) => k.index === keyIndex);
    if (!apiKey) return false;

    apiKey.failCount++;
    console.warn(
      `⚠️  API Key #${apiKey.index} failed (${apiKey.failCount} times): ${error.message}`,
    );

    // Check if this is a quota/rate limit error
    const isQuotaError =
      error.message?.toLowerCase().includes("quota") ||
      error.message?.toLowerCase().includes("rate limit") ||
      error.message?.toLowerCase().includes("429") ||
      error.message?.toLowerCase().includes("resource_exhausted");

    if (isQuotaError) {
      console.log(`🔄 API Key #${apiKey.index} quota exhausted, rotating...`);
      this.currentKeyIndex = (this.currentKeyIndex + 1) % this.apiKeys.length;

      const nextKey = this.apiKeys[this.currentKeyIndex];
      if (nextKey) {
        console.log(`✅ Now using API Key #${nextKey.index}`);
        return true;
      }
    }

    return false;
  }
}

// Singleton
const apiKeyManager = new APIKeyManager();

export default apiKeyManager;
