import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables from .env file in the root directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

/**
 * Get a required environment variable, throwing an error if it's missing or empty
 * @param {string} name - The environment variable name
 * @param {string} description - Human-readable description for error messages
 * @returns {string} The environment variable value
 * @throws {Error} If the environment variable is missing or empty
 */
function getRequiredEnv(name, description) {
    const value = process.env[name];
    if (!value || value.trim() === '') {
        throw new Error(
            `Missing required environment variable: ${name}\n` +
            `Description: ${description}\n` +
            `Please set this in your .env file. See .env.example for template.`
        );
    }
    return value.trim();
}

/**
 * Get an optional environment variable with a safe default
 * @param {string} name - The environment variable name
 * @param {string} defaultValue - Default value if not set
 * @returns {string} The environment variable value or default
 */
function getOptionalEnv(name, defaultValue = '') {
    const value = process.env[name];
    return (value && value.trim()) ? value.trim() : defaultValue;
}

/**
 * Get Reactive Resume configuration from environment variables
 * This function validates that all required credentials are present
 * @returns {Object} Configuration object with validated credentials
 * @throws {Error} If any required environment variable is missing
 */
export function getResumeConfig() {
    return {
        email: getRequiredEnv('RX_RESUME_EMAIL', 'Reactive Resume account email'),
        password: getRequiredEnv('RX_RESUME_PASSWORD', 'Reactive Resume account password'),
        baseUrl: getRequiredEnv('RX_RESUME_BASE_URL', 'Reactive Resume API base URL'),
        publicUrl: getOptionalEnv('RX_RESUME_PUBLIC_URL', getRequiredEnv('RX_RESUME_BASE_URL', 'Reactive Resume API base URL').replace('/api', ''))
    };
}

/**
 * Get XBackbone configuration from environment variables (optional)
 * @returns {Object|null} Configuration object or null if not configured
 */
export function getXBackboneConfig() {
    const url = getOptionalEnv('XBACKBONE_URL');
    const token = getOptionalEnv('XBACKBONE_TOKEN');

    if (!url || !token) {
        return null;
    }

    return { url, token };
}

/**
 * Get configuration from params or fall back to environment variables
 * This allows tools to accept auth overrides while still requiring env vars as defaults
 * @param {Object} authParams - Optional authentication parameters from tool call
 * @returns {Object} Configuration object with validated credentials
 */
export function getConfigWithOverrides(authParams = {}) {
    const envConfig = getResumeConfig();

    return {
        email: (authParams.email && authParams.email.trim()) || envConfig.email,
        password: (authParams.password && authParams.password.trim()) || envConfig.password,
        baseUrl: (authParams.base_url && authParams.base_url.trim()) || envConfig.baseUrl,
        publicUrl: (authParams.public_url && authParams.public_url.trim()) || envConfig.publicUrl
    };
}

/**
 * Validate that all required configuration is present
 * Call this at server startup to fail fast if configuration is invalid
 * @throws {Error} If any required configuration is missing
 */
export function validateConfig() {
    try {
        getResumeConfig();
        console.log('✓ Configuration validated successfully');
        return true;
    } catch (error) {
        console.error('✗ Configuration validation failed:');
        console.error(error.message);
        throw error;
    }
}
